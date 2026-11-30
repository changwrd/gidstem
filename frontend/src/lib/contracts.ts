import { BrowserProvider, Contract, JsonRpcProvider } from "ethers";
import PayrollAbi from "./abis/GidstemPayroll.json";
import PayslipAbi from "./abis/GidstemPayslip.json";
import QusdcAbi from "./abis/MockQUSDC.json";
import { MAINNET } from "./chain";

export function connectRead() {
  const provider = new JsonRpcProvider(MAINNET.rpc, MAINNET.chainId, {
    staticNetwork: true,
  });
  return {
    payroll: new Contract(
      MAINNET.payroll,
      (PayrollAbi as any).abi,
      provider,
    ) as any,
    payslip: new Contract(
      MAINNET.payslip,
      (PayslipAbi as any).abi,
      provider,
    ) as any,
    qusdc: new Contract(MAINNET.qusdc, (QusdcAbi as any).abi, provider) as any,
  };
}

export function connectWrite(provider: BrowserProvider) {
  return {
    payroll: new Contract(
      MAINNET.payroll,
      (PayrollAbi as any).abi,
      provider,
    ) as any,
    payslip: new Contract(
      MAINNET.payslip,
      (PayslipAbi as any).abi,
      provider,
    ) as any,
    qusdc: new Contract(MAINNET.qusdc, (QusdcAbi as any).abi, provider) as any,
  };
}
