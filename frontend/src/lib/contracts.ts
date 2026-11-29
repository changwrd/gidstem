import { BrowserProvider, Contract, JsonRpcProvider, Signer } from "ethers";
import PayrollAbi from "./abis/GidstemPayroll.json";
import PayslipAbi from "./abis/GidstemPayslip.json";
import QusdcAbi from "./abis/MockQUSDC.json";
import { NETWORKS, NetworkKey } from "./chain";

export async function getSigner(provider: BrowserProvider): Promise<Signer> {
  return await provider.getSigner();
}

/** Read-only contracts backed by a direct RPC (bypasses wallet for reads). */
export function connectRead(network: NetworkKey) {
  const cfg = NETWORKS[network];
  const readProvider = new JsonRpcProvider(cfg.rpc, cfg.chainId, {
    staticNetwork: true,
  });
  const payroll = new Contract(
    cfg.payroll,
    (PayrollAbi as any).abi,
    readProvider,
  ) as any;
  const payslip = new Contract(
    cfg.payslip,
    (PayslipAbi as any).abi,
    readProvider,
  ) as any;
  const qusdc = new Contract(
    cfg.qusdc,
    (QusdcAbi as any).abi,
    readProvider,
  ) as any;
  return { payroll, payslip, qusdc, readProvider };
}

/** Write-capable contracts (wallet-backed). Use for transactions only. */
export function connectWrite(provider: BrowserProvider, network: NetworkKey) {
  const cfg = NETWORKS[network];
  const payroll = new Contract(
    cfg.payroll,
    (PayrollAbi as any).abi,
    provider,
  ) as any;
  const payslip = new Contract(
    cfg.payslip,
    (PayslipAbi as any).abi,
    provider,
  ) as any;
  const qusdc = new Contract(cfg.qusdc, (QusdcAbi as any).abi, provider) as any;
  return { payroll, payslip, qusdc };
}

// Legacy alias so any old imports still compile
export function connectAll(provider: BrowserProvider, network: NetworkKey) {
  return connectWrite(provider, network);
}

// export function getContracts(provider: BrowserProvider, network: NetworkKey) {
//   const cfg = NETWORKS[network];
//   const payroll = new Contract(cfg.payroll, (PayrollAbi as any).abi, provider);
//   const payslip = new Contract(cfg.payslip, (PayslipAbi as any).abi, provider);
//   const qusdc = new Contract(cfg.qusdc, (QusdcAbi as any).abi, provider);
//   return { payroll, payslip, qusdc };
// }
