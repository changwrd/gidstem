// frontend/src/lib/wallet.ts
import { BrowserProvider, Eip1193Provider } from "ethers";
import { NETWORKS, NetworkKey } from "./chain";

export type Injected = Eip1193Provider & {
  on?: (e: string, cb: (...a: any[]) => void) => void;
};

export function getInjected(): Injected | null {
  const w = window as any;
  // QIE Wallet in current builds exposes itself as window.ethereum; prefer explicit names first
  if (w.me?.qiewallet) return w.me.qiewallet;
  if (w.qie?.ethereum) return w.qie.ethereum;
  if (w.ethereum) return w.ethereum; // QIE Wallet or MetaMask (both work)
  return null;
}

export async function connectWallet(): Promise<{
  provider: BrowserProvider;
  address: string;
}> {
  const injected = getInjected();
  if (!injected)
    throw new Error("No wallet found. Install QIE Wallet or MetaMask.");
  const provider = new BrowserProvider(injected);
  await provider.send("eth_requestAccounts", []);
  const signer = await provider.getSigner();
  return { provider, address: await signer.getAddress() };
}

export async function ensureChain(provider: BrowserProvider, key: NetworkKey) {
  const net = NETWORKS[key];
  const hex = net.chainIdHex;
  try {
    await provider.send("wallet_switchEthereumChain", [{ chainId: hex }]);
  } catch (e: any) {
    if (e?.code === 4902 || /Unrecognized chain/i.test(e?.message ?? "")) {
      try {
        await provider.send("wallet_addEthereumChain", [
          {
            chainId: hex,
            chainName: net.name,
            nativeCurrency: { name: "QIE", symbol: "QIE", decimals: 18 },
            rpcUrls: [net.rpc],
            blockExplorerUrls: [net.explorer],
          },
        ]);
      } catch {
        throw new Error(
          `QIE Wallet couldn't switch to ${net.name}. Open QIE Wallet → Settings → enable "Test networks" mode, then reconnect.`,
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

  // 1. Request permissions — this forces the wallet to show the account picker
  try {
    await provider.send("wallet_requestPermissions", [{ eth_accounts: {} }]);
  } catch {
    // Some wallets don't support this; ignore and fall through to requestAccounts
  }

  // 2. Then request accounts (user picks/confirms)
  await provider.send("eth_requestAccounts", []);
  const signer = await provider.getSigner();
  return { provider, address: await signer.getAddress() };
}
