import "dotenv/config";
import hardhatToolboxMochaEthersPlugin from "@nomicfoundation/hardhat-toolbox-mocha-ethers";
import { defineConfig } from "hardhat/config";

const key = process.env.DEPLOYER_PRIVATE_KEY;
const accounts = key ? [key] : [];

export default defineConfig({
  plugins: [hardhatToolboxMochaEthersPlugin],
  solidity: {
    profiles: {
      default: {
        version: "0.8.34",
        settings: { evmVersion: "paris" },
      },
      production: {
        version: "0.8.34",
        settings: {
          evmVersion: "paris",
          optimizer: { enabled: true, runs: 200 },
        },
      },
    },
  },
  networks: {
    hardhatMainnet: {
      type: "edr-simulated",
      chainType: "l1",
    },
    qieMainnet: {
      type: "http",
      chainType: "l1",
      url: process.env.QIE_MAINNET_RPC ?? "https://rpc1mainnet.qie.digital",
      chainId: 1990,
      accounts,
    },
    qieTestnet: {
      type: "http",
      chainType: "l1",
      url: process.env.QIE_TESTNET_RPC ?? "https://rpc1testnet.qie.digital",
      chainId: 1983,
      accounts,
    },
  },
});
