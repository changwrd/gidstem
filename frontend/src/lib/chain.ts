// frontend/src/lib/chain.ts
export type NetworkKey = "mainnet" | "testnet";

export const NETWORKS = {
  mainnet: {
    key: "mainnet" as const,
    chainId: 1990,
    chainIdHex: "0x7c6",
    name: "QIE Mainnet",
    rpc: "https://rpc1mainnet.qie.digital",
    explorer: "https://mainnet.qie.digital",
    payroll: process.env.NEXT_PUBLIC_MAINNET_PAYROLL ?? "",
    payslip: process.env.NEXT_PUBLIC_MAINNET_PAYSLIP ?? "",
    qusdc:
      process.env.NEXT_PUBLIC_MAINNET_QUSDC ??
      "0x3F43DA82eC9A4f5285F10FaF1F26EcA7319E5DA5",
    qieId:
      process.env.NEXT_PUBLIC_MAINNET_QIEID ??
      "0x9aab56e7727af53A3131985BFB16d845319b7bdc",
  },
  testnet: {
    key: "testnet" as const,
    chainId: 1983,
    chainIdHex: "0x7bf",
    name: "QIE Testnet",
    rpc: "https://rpc1testnet.qie.digital",
    explorer: "https://testnet.qie.digital",
    payroll: process.env.NEXT_PUBLIC_TESTNET_PAYROLL ?? "",
    payslip: process.env.NEXT_PUBLIC_TESTNET_PAYSLIP ?? "",
    qusdc: process.env.NEXT_PUBLIC_TESTNET_QUSDC ?? "",
    qieId: process.env.NEXT_PUBLIC_TESTNET_QIEID ?? "",
  },
} as const;

export const QUSDC_DECIMALS = 6;
export const QUSDC_UNIT = 1_000_000n;

export function toQusdc(human: string): bigint {
  const [w, f = ""] = human.split(".");
  return BigInt(w) * QUSDC_UNIT + BigInt((f + "000000").slice(0, 6));
}

export function fromQusdc(units: bigint): string {
  const whole = units / QUSDC_UNIT;
  const frac = (units % QUSDC_UNIT).toString().padStart(6, "0");
  return `${whole}.${frac}`;
}
