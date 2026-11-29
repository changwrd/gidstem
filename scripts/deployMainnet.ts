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

  const net = await ethers.provider.getNetwork();
  if (net.chainId !== 1990n)
    throw new Error(`Expected QIE Mainnet (1990), got ${net.chainId}`);

  // Real QIE Mainnet addresses — verified
  const QUSDC = "0x3F43DA82eC9A4f5285F10FaF1F26EcA7319E5DA5";
  const QIE_ID = "0x9aab56e7727af53A3131985BFB16d845319b7bdc";

  const treasury = deployer.address; // change later if you have a separate treasury
  const feeBps = 50; // 0.5%

  console.log(
    "Deploying GidstemPayroll with QUSDC",
    QUSDC,
    "treasury",
    treasury,
    "feeBps",
    feeBps,
  );
  const Payroll = await ethers.getContractFactory("GidstemPayroll");
  const payroll = await Payroll.deploy(QUSDC, treasury, feeBps);
  await payroll.waitForDeployment();
  const payrollAddr = await payroll.getAddress();
  console.log("GidstemPayroll:", payrollAddr);

  console.log(
    "Deploying GidstemPayslip with QIE ID",
    QIE_ID,
    "payroll",
    payrollAddr,
  );
  const Payslip = await ethers.getContractFactory("GidstemPayslip");
  const payslip = await Payslip.deploy(QIE_ID, payrollAddr);
  await payslip.waitForDeployment();
  const payslipAddr = await payslip.getAddress();
  console.log("GidstemPayslip:", payslipAddr);

  console.log("\n--- Save these to .env ---");
  console.log(`MAINNET_PAYROLL=${payrollAddr}`);
  console.log(`MAINNET_PAYSLIP=${payslipAddr}`);
  console.log(`MAINNET_QUSDC=${QUSDC}`);
  console.log(`MAINNET_QIEID=${QIE_ID}`);
  console.log("\nExplorer:");
  console.log("  https://mainnet.qie.digital/address/" + payrollAddr);
  console.log("  https://mainnet.qie.digital/address/" + payslipAddr);
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
