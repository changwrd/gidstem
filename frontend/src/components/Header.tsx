"use client";
import Link from "next/link";
import { useNetwork } from "@/lib/NetworkContext";
import {
  connectWallet,
  ensureChain,
  forceReconnect,
  getInjected,
} from "@/lib/wallet";
import { NETWORKS, NetworkKey } from "@/lib/chain";
import { BrowserProvider } from "ethers";
import { useEffect, useState } from "react";

export function Header() {
  const { network, setNetwork, address, setAddress, provider, setProvider } =
    useNetwork();

  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    const injected = getInjected();
    if (!injected?.on) return;
    const handler = (accounts: string[]) => {
      if (accounts.length > 0) setAddress(accounts[0]);
    };
    injected.on("accountsChanged", handler);
    return () => {
      // Some wallets support removeListener; if not, this is a no-op
      (injected as any).removeListener?.("accountsChanged", handler);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function onConnect() {
    setErr("");
    setBusy(true);
    try {
      const injected = getInjected();
      if (!injected)
        throw new Error(
          "QIE Wallet not found. Install the QIE Wallet extension.",
        );
      const { provider, address } = await connectWallet();
      await ensureChain(provider, network);
      setProvider(provider);
      setAddress(address);
    } catch (e: any) {
      setErr(e?.message ?? String(e));
    } finally {
      setBusy(false);
    }
  }

  async function onSwitch(n: NetworkKey) {
    setErr("");
    setNetwork(n);
    if (provider) {
      try {
        await ensureChain(provider, n);
      } catch (e: any) {
        setErr(e?.message ?? String(e));
      }
    }
  }

  return (
    <header className="border-b bg-white">
      <div className="max-w-5xl mx-auto p-4 flex items-center gap-4 flex-wrap">
        <Link href="/" className="font-bold text-lg leading-tight">
          Gidstem
          <span className="block text-[10px] font-normal text-gray-500 tracking-wide">
            on QIE Mainnet
          </span>
        </Link>
        <nav className="flex gap-3 text-sm">
          <Link href="/employer" className="hover:underline">
            Employer
          </Link>
          <Link href="/employee" className="hover:underline">
            Employee
          </Link>
          <Link href="/traction" className="hover:underline">
            Traction
          </Link>
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <select
            value={network}
            onChange={(e) => onSwitch(e.target.value as NetworkKey)}
            className="border rounded px-2 py-1 text-sm"
          >
            <option value="testnet">QIE Testnet (1983)</option>
            <option value="mainnet">QIE Mainnet (1990)</option>
          </select>
          {!address ? (
            <button
              onClick={onConnect}
              disabled={busy}
              className="bg-black text-white px-3 py-1.5 rounded text-sm disabled:opacity-50"
            >
              {busy ? "Connecting…" : "Connect QIE Wallet"}
            </button>
          ) : (
            <code className="text-xs bg-gray-100 px-2 py-1 rounded">
              {address.slice(0, 6)}…{address.slice(-4)}
            </code>
          )}

          {address && (
            <button
              onClick={async () => {
                try {
                  setErr("");
                  setBusy(true);
                  const { provider, address } = await forceReconnect();
                  await ensureChain(provider, network);
                  setProvider(provider);
                  setAddress(address);
                } catch (e: any) {
                  setErr(e?.message ?? String(e));
                } finally {
                  setBusy(false);
                }
              }}
              className="text-xs underline text-gray-600"
            >
              Reconnect
            </button>
          )}
        </div>
      </div>
      {err && (
        <p className="text-red-600 text-sm max-w-5xl mx-auto px-4 pb-2">
          {err}
        </p>
      )}
    </header>
  );
}
