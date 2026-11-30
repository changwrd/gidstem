"use client";
import { useEffect, useState, useCallback } from "react";
import { useNetwork } from "@/lib/NetworkContext";
import { NETWORKS, fromQusdc } from "@/lib/chain";
import { connectRead, connectWrite } from "@/lib/contracts";

type Stream = {
  id: number;
  employer: string;
  employee: string;
  ratePerSecond: bigint;
  startTime: number;
  endTime: number;
  funded: bigint;
  lastWithdrawn: bigint;
  closed: boolean;
  accrued: bigint;
};

type Payslip = {
  id: number;
  employer: string;
  employee: string;
  period: number;
  payslipHash: string;
  hasQieName: boolean;
  issuedAt: number;
};

export default function EmployeePage() {
  const { network, address, provider } = useNetwork();
  const cfg = NETWORKS[network];

  const [streams, setStreams] = useState<Stream[]>([]);
  const [payslips, setPayslips] = useState<Payslip[]>([]);
  const [qusdcBal, setQusdcBal] = useState("—");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const refresh = useCallback(async () => {
    if (!address) return;
    const { payroll, payslip, qusdc } = connectRead(network);
    try {
      const count = Number(await payroll.employeeStreamCount(address));
      const out: Stream[] = [];
      for (let i = 0; i < count; i++) {
        const id = await payroll.employeeStreams(address, i);
        const s = await payroll.streams(id);
        const acc = await payroll.accrued(id);
        out.push({
          id: Number(id),
          employer: s.employer,
          employee: s.employee,
          ratePerSecond: s.ratePerSecond,
          startTime: Number(s.startTime),
          endTime: Number(s.endTime),
          funded: s.funded,
          lastWithdrawn: s.lastWithdrawn,
          closed: s.closed,
          accrued: acc,
        });
      }
      setStreams(out);

      const pcount = Number(await payslip.employeePayslipCount(address));
      const pout: Payslip[] = [];
      for (let i = 0; i < pcount; i++) {
        const pid = await payslip.employeePayslips(address, i);
        const p = await payslip.payslips(pid);
        pout.push({
          id: Number(pid),
          employer: p.employer,
          employee: p.employee,
          period: Number(p.period),
          payslipHash: p.payslipHash,
          hasQieName: p.hasQieName,
          issuedAt: Number(p.issuedAt),
        });
      }
      setPayslips(pout);

      setQusdcBal(fromQusdc(await qusdc.balanceOf(address)));
    } catch (e: any) {
      setErr(e?.message ?? String(e));
    }
  }, [address, network]);

  useEffect(() => {
    refresh();
    // Tick every 2s for live accrual + balance updates

    const t = setInterval(refresh, 5000);
    return () => clearInterval(t);
  }, [refresh]);

  async function onWithdraw(streamId: number) {
    setErr("");
    setMsg("");
    setBusy(true);
    try {
      if (!provider) throw new Error("Connect your wallet first");
      const { payroll } = connectWrite(provider, network);
      const signer = await provider.getSigner();
      setMsg(`Withdrawing from stream #${streamId}…`);
      const tx = await payroll.connect(signer).withdraw(streamId, {
        gasLimit: 300_000,
        // Provide an explicit gas price so MetaMask doesn't need to estimate
        gasPrice: (await provider.getFeeData()).gasPrice ?? undefined,
      });
      await tx.wait();
      setMsg(`Withdrawn: ${tx.hash}`);
      await refresh();
    } catch (e: any) {
      setErr(e?.shortMessage ?? e?.message ?? String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Employee Portal</h1>
        <p className="text-sm text-gray-600">
          Network: <strong>{cfg.name}</strong> · Payslip contract on QIE:{" "}
          <code className="text-xs">{cfg.payslip}</code>
        </p>
      </div>

      {!address ? (
        <p className="text-gray-600">Connect your QIE Wallet to continue.</p>
      ) : (
        <>
          <div className="border rounded bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Your QUSDC</h2>
              <span className="text-sm">
                Balance: <strong>{qusdcBal}</strong>
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Accrues every second. Withdraw any time; a 0.5% fee supports
              Gidstem.
            </p>
          </div>

          <div className="border rounded bg-white p-5">
            <h2 className="font-semibold mb-3">Your streams</h2>
            {streams.length === 0 ? (
              <p className="text-sm text-gray-500">No streams yet.</p>
            ) : (
              <table className="w-full text-sm">
                <thead className="text-left text-gray-500 border-b">
                  <tr>
                    <th className="py-2">#</th>
                    <th>Employer</th>
                    <th>Rate (QUSDC/s)</th>
                    <th>Accrued (claimable)</th>
                    <th>Status</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {streams.map((s) => (
                    <tr key={s.id} className="border-b last:border-0">
                      <td className="py-2">{s.id}</td>
                      <td className="font-mono text-xs">
                        {s.employer.slice(0, 6)}…{s.employer.slice(-4)}
                      </td>
                      <td>{fromQusdc(s.ratePerSecond)}</td>
                      <td className="font-semibold text-emerald-700">
                        {fromQusdc(s.accrued)}
                      </td>
                      <td>{s.closed ? "closed" : "active"}</td>
                      <td className="text-right">
                        <button
                          onClick={() => onWithdraw(s.id)}
                          disabled={busy || s.accrued === 0n}
                          className="text-xs bg-black text-white px-3 py-1 rounded disabled:opacity-40"
                        >
                          Withdraw
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {msg && (
              <p className="text-sm text-emerald-700 break-all mt-3">{msg}</p>
            )}
            {err && (
              <p className="text-sm text-red-600 break-all mt-3">{err}</p>
            )}
          </div>

          <div className="border rounded bg-white p-5">
            <h2 className="font-semibold mb-1">Your payslips</h2>
            <p className="text-xs text-gray-500 mb-3">
              Amounts are private to you. Only the{" "}
              <code>keccak256(amount, period, salt)</code> hash is on-chain —
              anyone can verify a payslip exists without seeing what you were
              paid.
            </p>
            {payslips.length === 0 ? (
              <p className="text-sm text-gray-500">No payslips yet.</p>
            ) : (
              <table className="w-full text-sm">
                <thead className="text-left text-gray-500 border-b">
                  <tr>
                    <th className="py-2">#</th>
                    <th>Period</th>
                    <th>Hash (on-chain)</th>
                    <th>QIE name</th>
                    <th>Issued</th>
                  </tr>
                </thead>
                <tbody>
                  {payslips.map((p) => (
                    <tr key={p.id} className="border-b last:border-0">
                      <td className="py-2">{p.id}</td>
                      <td>{p.period}</td>
                      <td className="font-mono text-xs break-all">
                        {p.payslipHash.slice(0, 10)}…{p.payslipHash.slice(-8)}
                      </td>
                      <td>
                        {p.hasQieName ? (
                          <span className="text-emerald-700">yes</span>
                        ) : (
                          <span className="text-gray-500">no</span>
                        )}
                      </td>
                      <td className="text-xs text-gray-500">
                        {new Date(p.issuedAt * 1000).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  );
}
