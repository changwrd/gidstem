import "dotenv/config";
import { network } from "hardhat";

async function main() {
  const { ethers } = await network.connect();
  const addr = new ethers.Wallet(process.env.DEPLOYER_PRIVATE_KEY!).address;
  const bal = await ethers.provider.getBalance(addr);
  console.log("Deployer:", addr);
  console.log("Balance (QIE):", ethers.formatEther(bal));
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
