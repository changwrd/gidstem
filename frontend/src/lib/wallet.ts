import { BrowserProvider } from "ethers";
import type { Eip1193Provider } from "ethers";
import { MAINNET } from "./chain";

export type Injected = Eip1193Provider & {
  on?: (e: string, cb: (...a: any[]) => void) => void;
};

export function getInjected(): Injected | null {
  const w = window as any;
  if (w.me?.qiewallet) return w.me.qiewallet;
  if (w.qie?.ethereum) return w.qie.ethereum;
  if (w.ethereum) return w.ethereum;
  return null;
}

export async function connectWallet(): Promise<{
  provider: BrowserProvider;
  address: string;
}> {
  const injected = getInjected();
  if (!injected)
    throw new Error("QIE Wallet not found. Install the QIE Wallet extension.");
  const provider = new BrowserProvider(injected);
  await provider.send("eth_requestAccounts", []);
  const signer = await provider.getSigner();
  return { provider, address: await signer.getAddress() };
}

export async function ensureChain(provider: BrowserProvider) {
  const hex = MAINNET.chainIdHex;
  try {
    await provider.send("wallet_switchEthereumChain", [{ chainId: hex }]);
  } catch (e: any) {
    if (e?.code === 4902 || /Unrecognized chain/i.test(e?.message ?? "")) {
      try {
        await provider.send("wallet_addEthereumChain", [
          {
            chainId: hex,
            chainName: MAINNET.name,
            nativeCurrency: { name: "QIE", symbol: "QIE", decimals: 18 },
            rpcUrls: [MAINNET.rpc],
            blockExplorerUrls: [MAINNET.explorer],
          },
        ]);
      } catch {
        throw new Error(
          `Wallet couldn't switch to ${MAINNET.name}. Add QIE Mainnet manually (chain 1990) and retry.`,
        );
      }
    } else {
      throw e;
    }
  }
}

export async function forceReconnect(): Promise<{
  provider: BrowserProvider;
  address: string;
}> {
  const injected = getInjected();
  if (!injected) throw new Error("QIE Wallet not found");
  const provider = new BrowserProvider(injected);
  try {
    await provider.send("wallet_requestPermissions", [{ eth_accounts: {} }]);
  } catch {
    /* some wallets don't support; fall through */
  }
  await provider.send("eth_requestAccounts", []);
  const signer = await provider.getSigner();
  return { provider, address: await signer.getAddress() };
}
