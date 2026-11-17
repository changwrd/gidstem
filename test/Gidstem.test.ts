import { expect } from "chai";
import { network } from "hardhat";

const QUSDC_UNIT = 1_000_000n; // 6 decimals
const MONTH = 2_592_000n; // 30 days in seconds

describe("Gidstem", function () {
  async function deploy() {
    const { ethers } = await network.getOrCreate();
    const [owner, employer, employee, treasury, other] =
      await ethers.getSigners();

    const MockQUSDC = await ethers.getContractFactory("MockQUSDC");
    const qusdc = await MockQUSDC.deploy();
    await qusdc.waitForDeployment();

    const MockQieId = await ethers.getContractFactory("MockQieId");
    const qieId = await MockQieId.deploy();
    await qieId.waitForDeployment();

    const Payroll = await ethers.getContractFactory("GidstemPayroll");
    const payroll = await Payroll.deploy(
      await qusdc.getAddress(),
      treasury.address,
      50,
    ); // 0.5%
    await payroll.waitForDeployment();

    const Payslip = await ethers.getContractFactory("GidstemPayslip");
    const payslip = await Payslip.deploy(
      await qieId.getAddress(),
      await payroll.getAddress(),
    );
    await payslip.waitForDeployment();

    // Fund employer with 1,000,000 QUSDC
    await qusdc.mint(employer.address, 1_000_000n * QUSDC_UNIT);
    await qusdc
      .connect(employer)
      .approve(await payroll.getAddress(), 1_000_000n * QUSDC_UNIT);

    return {
      ethers,
      owner,
      employer,
      employee,
      treasury,
      other,
      qusdc,
      qieId,
      payroll,
      payslip,
    };
  }

  it("creates a stream and accrues over time", async () => {
    const { ethers, employer, employee, qusdc, payroll } = await deploy();
    const rate = 1_157n; // ~3,000 QUSDC/month
    const now = (await ethers.provider.getBlock("latest"))!.timestamp;
    const funded = 3_000n * QUSDC_UNIT;

    await payroll
      .connect(employer)
      .createStream(employee.address, rate, now, now + Number(MONTH), funded);
    expect(await payroll.totalStreamsCreated()).to.equal(1n);
    expect(await payroll.totalEmployers()).to.equal(1n);
    expect(await payroll.totalEmployees()).to.equal(1n);

    // Advance 10 days
    await ethers.provider.send("evm_increaseTime", [10 * 24 * 3600]);
    await ethers.provider.send("evm_mine", []);

    const acc = await payroll.accrued(0);
    expect(acc).to.be.greaterThan(0n);

    // Withdraw: fee 0.5%, assert from on-chain deltas to avoid timestamp race
    const before = await qusdc.balanceOf(employee.address);
    const feesBefore = await payroll.totalFeesCollected();
    const volBefore = await payroll.totalVolumeWithdrawn();

    await payroll.connect(employee).withdraw(0);

    const after = await qusdc.balanceOf(employee.address);
    const feesAfter = await payroll.totalFeesCollected();
    const volAfter = await payroll.totalVolumeWithdrawn();

    const gross = volAfter - volBefore; // exact gross from the event path
    const fee = feesAfter - feesBefore; // exact fee the contract took
    expect(after - before).to.equal(gross - fee); // net == gross - fee
    expect(fee).to.equal((gross * 50n) / 10_000n); // fee matches bps math
    expect(fee).to.be.greaterThan(0n);
  });

  it("pays pending on close and refunds remainder", async () => {
    const { ethers, employer, employee, qusdc, payroll } = await deploy();
    const rate = 1_000n;
    const now = (await ethers.provider.getBlock("latest"))!.timestamp;
    const funded = 1_000_000n; // 1 QUSDC worth of units
    await payroll
      .connect(employer)
      .createStream(employee.address, rate, now, now + 1000, funded);

    await ethers.provider.send("evm_increaseTime", [100]);
    await ethers.provider.send("evm_mine", []);

    const beforeEmp = await qusdc.balanceOf(employee.address);
    const beforeEmpr = await qusdc.balanceOf(employer.address);
    await payroll.connect(employer).closeStream(0);
    const afterEmp = await qusdc.balanceOf(employee.address);
    const afterEmpr = await qusdc.balanceOf(employer.address);

    expect(afterEmp).to.be.greaterThan(beforeEmp); // employee got pending (net)
    expect(afterEmpr).to.be.greaterThan(beforeEmpr); // employer got remainder
  });

  it("issues a payslip with hasQieName snapshot", async () => {
    const { ethers, owner, employee, qieId, payslip } = await deploy();
    const period = 202611n;
    const amount = 3_000n * QUSDC_UNIT;
    const salt = ethers.id("salt-1"); // bytes32
    const packed = ethers.solidityPackedKeccak256(
      ["uint256", "uint256", "bytes32"],
      [amount, period, salt],
    );

    await qieId.setBalance(employee.address, 1);
    await payslip
      .connect(owner)
      .issuePayslip(owner.address, employee.address, period, packed);
    const p = await payslip.payslips(0);
    expect(p.hasQieName).to.equal(true);
    expect(p.payslipHash).to.equal(packed);

    // No name → false
    await payslip
      .connect(owner)
      .issuePayslip(
        owner.address,
        ethers.Wallet.createRandom().address,
        period,
        packed,
      );
    const p2 = await payslip.payslips(1);
    expect(p2.hasQieName).to.equal(false);
  });

  it("only employer can close; only employee can withdraw", async () => {
    const { ethers, employer, employee, other, payroll } = await deploy();
    const now = (await ethers.provider.getBlock("latest"))!.timestamp;
    await payroll
      .connect(employer)
      .createStream(employee.address, 1_000n, now, now + 1000, 1_000_000n);
    await expect(payroll.connect(other).closeStream(0)).to.be.revertedWith(
      "not employer",
    );
    await expect(payroll.connect(other).withdraw(0)).to.be.revertedWith(
      "not employee",
    );
  });
});
