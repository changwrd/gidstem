"use client";
import Link from "next/link";
import { useNetwork } from "@/lib/NetworkContext";
import {
  connectWallet,
  ensureChain,
  getInjected,
  forceReconnect,
} from "@/lib/wallet";
import { BrowserProvider } from "ethers";
import { useEffect, useState } from "react";

export function Header() {
  const { address, setAddress, provider, setProvider } = useNetwork();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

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
      await ensureChain(provider, "mainnet");
      setProvider(provider);
      setAddress(address);
    } catch (e: any) {
      setErr(e?.message ?? String(e));
    } finally {
      setBusy(false);
    }
  }

  async function onReconnect() {
    setErr("");
    setBusy(true);
    try {
      const { provider, address } = await forceReconnect();
      await ensureChain(provider, "mainnet");
      setProvider(provider);
      setAddress(address);
    } catch (e: any) {
      setErr(e?.message ?? String(e));
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    const injected = getInjected();
    if (!injected?.on) return;
    const handler = (accounts: string[]) => {
      if (accounts.length > 0) setAddress(accounts[0]);
    };
    injected.on("accountsChanged", handler);
    return () => {
      (injected as any).removeListener?.("accountsChanged", handler);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-6 px-6 py-4">
        {/* Brand mark */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-500 text-white font-bold shadow-sm group-hover:bg-brand-600 transition">
            G
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-[15px] font-semibold tracking-tight">
              Gidstem
            </span>
            <span className="text-[10px] font-medium uppercase tracking-wider text-brand-600">
              Streaming Payroll
            </span>
          </span>
        </Link>

        {/* Nav */}
        <nav className="hidden md:flex items-center gap-6 text-sm text-gray-700">
          <Link href="/employer" className="hover:text-brand-600 transition">
            Employer
          </Link>
          <Link href="/employee" className="hover:text-brand-600 transition">
            Employee
          </Link>
          <Link href="/traction" className="hover:text-brand-600 transition">
            Traction
          </Link>
        </nav>

        {/* Connect / account */}
        <div className="ml-auto flex items-center gap-3">
          {!address ? (
            <button
              onClick={onConnect}
              disabled={busy}
              className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-brand-600 disabled:opacity-50 transition"
            >
              {busy ? "Connecting…" : "Connect Wallet"}
            </button>
          ) : (
            <>
              <span className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-mono">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                {address.slice(0, 6)}…{address.slice(-4)}
              </span>
              <button
                onClick={onReconnect}
                disabled={busy}
                className="text-xs font-medium text-gray-600 hover:text-brand-600 underline-offset-2 hover:underline disabled:opacity-50"
              >
                Reconnect
              </button>
            </>
          )}
        </div>
      </div>
      {err && (
        <div className="mx-auto max-w-6xl px-6 pb-2">
          <p className="text-sm text-red-600">{err}</p>
        </div>
      )}
    </header>
  );
}
