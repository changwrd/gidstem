import { BrowserProvider, Contract, Signer } from "ethers";
import PayrollAbi from "./abis/GidstemPayroll.json";
import PayslipAbi from "./abis/GidstemPayslip.json";
import QusdcAbi from "./abis/MockQUSDC.json"; // same ABI works for real QUSDC
import { NETWORKS, NetworkKey } from "./chain";

export async function getSigner(provider: BrowserProvider): Promise<Signer> {
  return await provider.getSigner();
}

export function getContracts(provider: BrowserProvider, network: NetworkKey) {
  const cfg = NETWORKS[network];
  const payroll = new Contract(cfg.payroll, (PayrollAbi as any).abi, provider);
  const payslip = new Contract(cfg.payslip, (PayslipAbi as any).abi, provider);
  const qusdc = new Contract(cfg.qusdc, (QusdcAbi as any).abi, provider);
  return { payroll, payslip, qusdc };
}

export function connectAll(provider: BrowserProvider, network: NetworkKey) {
  const cfg = NETWORKS[network];
  const payroll = new Contract(cfg.payroll, (PayrollAbi as any).abi, provider);
  const payslip = new Contract(cfg.payslip, (PayslipAbi as any).abi, provider);
  const qusdc = new Contract(cfg.qusdc, (QusdcAbi as any).abi, provider);
  return { payroll, payslip, qusdc };
}
