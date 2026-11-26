import "dotenv/config";
import { network } from "hardhat";

async function main() {
  const { ethers } = await network.getOrCreate();
  const [deployer] = await ethers.getSigners();
  console.log("Deployer:", deployer.address);
  console.log(
    "Balance:",
    ethers.formatEther(await ethers.provider.getBalance(deployer.address)),
    "QIE",
  );

  const MockQUSDC = await ethers.getContractFactory("MockQUSDC");
  const qusdc = await MockQUSDC.deploy();
  await qusdc.waitForDeployment();
  console.log("MockQUSDC:", await qusdc.getAddress());

  const MockQieId = await ethers.getContractFactory("MockQieId");
  const qieId = await MockQieId.deploy();
  await qieId.waitForDeployment();
  console.log("MockQieId:", await qieId.getAddress());

  const treasury = deployer.address;
  const Payroll = await ethers.getContractFactory("GidstemPayroll");
  const payroll = await Payroll.deploy(await qusdc.getAddress(), treasury, 50);
  await payroll.waitForDeployment();
  console.log("GidstemPayroll:", await payroll.getAddress());

  const Payslip = await ethers.getContractFactory("GidstemPayslip");
  const payslip = await Payslip.deploy(
    await qieId.getAddress(),
    await payroll.getAddress(),
  );
  await payslip.waitForDeployment();
  console.log("GidstemPayslip:", await payslip.getAddress());

  console.log("\n--- Save these to .env ---");
  console.log(`TESTNET_QUSDC=${await qusdc.getAddress()}`);
  console.log(`TESTNET_QIEID=${await qieId.getAddress()}`);
  console.log(`TESTNET_PAYROLL=${await payroll.getAddress()}`);
  console.log(`TESTNET_PAYSLIP=${await payslip.getAddress()}`);
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
