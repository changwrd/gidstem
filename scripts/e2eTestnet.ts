import "dotenv/config";
import { network } from "hardhat";

const UNIT = 1_000_000n; // 6 decimals

async function main() {
  const { ethers } = await network.getOrCreate();
  const [deployer] = await ethers.getSigners();

  const employeeKey = process.env.TESTNET_EMPLOYEE_PRIVATE_KEY!;
  if (!employeeKey)
    throw new Error("Missing TESTNET_EMPLOYEE_PRIVATE_KEY in .env");
  const employee = new ethers.Wallet(employeeKey, ethers.provider);
  console.log("Deployer (employer):", deployer.address);
  console.log("Employee:           ", employee.address);

  const payrollAddr = process.env.TESTNET_PAYROLL!;
  const payslipAddr = process.env.TESTNET_PAYSLIP!;
  const qusdcAddr = process.env.TESTNET_QUSDC!;
  const qieIdAddr = process.env.TESTNET_QIEID!;
  if (!payrollAddr || !payslipAddr || !qusdcAddr || !qieIdAddr) {
    throw new Error("Missing TESTNET_* values in .env");
  }

  const qusdc = await ethers.getContractAt("MockQUSDC", qusdcAddr);
  const payroll = await ethers.getContractAt("GidstemPayroll", payrollAddr);
  const payslip = await ethers.getContractAt("GidstemPayslip", payslipAddr);
  const qieId = await ethers.getContractAt("MockQieId", qieIdAddr);

  // 0. Fund employee with a little QIE for gas
  const empBal = await ethers.provider.getBalance(employee.address);
  if (empBal < ethers.parseEther("0.01")) {
    const tx = await deployer.sendTransaction({
      to: employee.address,
      value: ethers.parseEther("0.05"),
    });
    await tx.wait();
    console.log("Funded employee with 0.05 QIE for gas");
  }

  // 1. Fund employer + approve
  await (await qusdc.mint(deployer.address, 10_000n * UNIT)).wait();
  await (await qusdc.approve(payrollAddr, 10_000n * UNIT)).wait();
  console.log("Funded + approved employer");

  // 2. Create stream
  const now = (await ethers.provider.getBlock("latest"))!.timestamp;
  const rate = 1_157n;
  const month = 2_592_000;
  const salary = 3_000n * UNIT;

  const createTx = await payroll.createStream(
    employee.address,
    rate,
    now,
    now + month,
    salary,
  );
  await createTx.wait();
  console.log("Stream created:", createTx.hash);
  console.log("  explorer:", `https://testnet.qie.digital/tx/${createTx.hash}`);

  // 3. Wait for accrual
  console.log("Waiting 15s for accrual...");
  await new Promise((r) => setTimeout(r, 15_000));
  const acc = await payroll.accrued(0);
  console.log("Accrued (units):", acc.toString());
  if (acc === 0n) throw new Error("Nothing accrued yet — rerun in 30s");

  // 4. Withdraw as employee
  const before = await qusdc.balanceOf(employee.address);
  const wtx = await payroll.connect(employee).withdraw(0);
  await wtx.wait();
  const after = await qusdc.balanceOf(employee.address);
  console.log("Withdraw tx:", wtx.hash);
  console.log("  explorer:", `https://testnet.qie.digital/tx/${wtx.hash}`);
  console.log(
    "Employee received:",
    (after - before).toString(),
    "units (net of 0.5% fee)",
  );

  // 5. Give the employee a QIE name so hasQieName = true
  await (await qieId.setBalance(employee.address, 1)).wait();

  // 6. Issue payslip
  const period = 202611n;
  const salt = ethers.id("e2e-salt");
  const hash = ethers.solidityPackedKeccak256(
    ["uint256", "uint256", "bytes32"],
    [salary, period, salt],
  );
  const ptx = await payslip.issuePayslip(
    deployer.address,
    employee.address,
    period,
    hash,
  );
  await ptx.wait();
  const p = await payslip.payslips(0);
  console.log("Payslip tx:", ptx.hash);
  console.log("  explorer:", `https://testnet.qie.digital/tx/${ptx.hash}`);
  console.log("  hash matches:", p.payslipHash === hash);
  console.log("  hasQieName:", p.hasQieName);

  console.log("\n=== E2E cycle complete on QIE Testnet ===");
  console.log("Payroll:  https://testnet.qie.digital/address/" + payrollAddr);
  console.log("Payslip:  https://testnet.qie.digital/address/" + payslipAddr);
  console.log(
    "Traction: streamsCreated=" +
      (await payroll.totalStreamsCreated()).toString() +
      " withdrawals=" +
      (await payroll.totalWithdrawals()).toString() +
      " payslips=" +
      (await payslip.totalPayslipsIssued()).toString(),
  );
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
