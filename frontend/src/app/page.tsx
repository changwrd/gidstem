// frontend/src/app/page.tsx
"use client";
import { useState } from "react";
import { connectWallet, ensureChain, getInjected } from "@/lib/wallet";
import { NETWORKS } from "@/lib/chain";

export default function Home() {
  const [address, setAddress] = useState<string>("");
  const [err, setErr] = useState<string>("");

  async function onConnect() {
    setErr("");
    try {
      if (!getInjected()) throw new Error("No wallet detected");
      const { provider, address } = await connectWallet();
      await ensureChain(provider, "testnet"); // start on testnet; toggle later
      setAddress(address);
    } catch (e: any) {
      setErr(e?.message ?? String(e));
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-8">
      <div className="max-w-md w-full space-y-6">
        <h1 className="text-3xl font-bold">Gidstem</h1>
        <p className="text-gray-600">
          Streaming payroll with a portable payslip record.
        </p>
        {!address ? (
          <button
            onClick={onConnect}
            className="w-full bg-black text-white rounded-lg py-3"
          >
            Connect Wallet
          </button>
        ) : (
          <div className="space-y-2">
            <p className="text-sm text-gray-500">Connected:</p>
            <code className="block break-all text-sm bg-gray-100 p-2 rounded">
              {address}
            </code>
            <p className="text-sm text-gray-500">Networks available:</p>
            <ul className="text-sm">
              <li>Mainnet payroll: {NETWORKS.mainnet.payroll || "—"}</li>
              <li>Testnet payroll: {NETWORKS.testnet.payroll || "—"}</li>
            </ul>
          </div>
        )}
        {err && <p className="text-red-600 text-sm">{err}</p>}
      </div>
    </main>
  );
}
