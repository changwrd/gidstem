import { network } from "hardhat";

async function main() {
  const { ethers } = await network.connect();
  const provider = ethers.provider;
  const net = await provider.getNetwork();
  console.log("Connected chain ID:", net.chainId.toString());
  const block = await provider.getBlockNumber();
  console.log("Latest block:", block);
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
