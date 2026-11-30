"use client";
import { useCallback, useEffect, useState } from "react";
import { useNetwork } from "@/lib/NetworkContext";
import { MAINNET, fromQusdc } from "@/lib/chain";
import { connectRead, connectWrite } from "@/lib/contracts";
import { useToast } from "@/components/Toast";

type Stream = {
  id: number;
  employer: string;
  ratePerSecond: bigint;
  accrued: bigint;
  closed: boolean;
};
type Payslip = {
  id: number;
  period: number;
  payslipHash: string;
  hasQieName: boolean;
  issuedAt: number;
};

export default function EmployeePage() {
  const { address, provider } = useNetwork();
  const { push } = useToast();

  const [streams, setStreams] = useState<Stream[]>([]);
  const [payslips, setPayslips] = useState<Payslip[]>([]);
  const [qusdcBal, setQusdcBal] = useState("—");
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    if (!address) return;
    const { payroll, payslip, qusdc } = connectRead();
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
          ratePerSecond: s.ratePerSecond,
          accrued: acc,
          closed: s.closed,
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
          period: Number(p.period),
          payslipHash: p.payslipHash,
          hasQieName: p.hasQieName,
          issuedAt: Number(p.issuedAt),
        });
      }
      setPayslips(pout);

      const bal = await qusdc.balanceOf(address);
      setQusdcBal(fromQusdc(bal));
    } catch (e: any) {
      push("error", e?.shortMessage ?? e?.message ?? String(e));
    }
  }, [address, push]);

  useEffect(() => {
    refresh();
    const t = setInterval(refresh, 5000);
    return () => clearInterval(t);
  }, [refresh]);

  async function onWithdraw(streamId: number) {
    if (!provider) return push("error", "Connect your wallet first");
    setBusy(true);
    try {
      const { payroll } = connectWrite(provider);
      const signer = await provider.getSigner();
      const feeData = await provider.getFeeData();
      const tx = await payroll.connect(signer).withdraw(streamId, {
        gasLimit: 300_000,
        gasPrice: feeData.gasPrice ?? undefined,
      });
      await tx.wait();
      push("success", `Withdrawn from stream #${streamId}`);
      await refresh();
    } catch (e: any) {
      push("error", e?.shortMessage ?? e?.message ?? String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="h2">Employee Portal</h1>
        <p className="body mt-1">
          Network: <strong>{MAINNET.name}</strong> · Payslip contract:{" "}
          <code className="text-xs">{MAINNET.payslip}</code>
        </p>
      </div>

      {!address ? (
        <p className="body">Connect your wallet to continue.</p>
      ) : (
        <>
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-card">
            <div className="flex items-center justify-between">
              <h2 className="h3">Your QUSDC</h2>
              <span className="text-sm">
                Balance: <strong className="text-gray-900">{qusdcBal}</strong>
              </span>
            </div>
            <p className="text-xs muted mt-1">
              Accrues every second. Withdraw any time; a 0.5% fee supports
              Gidstem.
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-card">
            <h2 className="h3 mb-3">Your streams</h2>
            {streams.length === 0 ? (
              <p className="text-sm muted">No streams yet.</p>
            ) : (
              <table className="w-full text-sm">
                <thead className="text-left text-gray-500 border-b">
                  <tr>
                    <th className="py-2">#</th>
                    <th>Employer</th>
                    <th>Rate (QUSDC/s)</th>
                    <th>Accrued</th>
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
                      <td className="font-semibold text-brand-600">
                        {fromQusdc(s.accrued)}
                      </td>
                      <td>{s.closed ? "closed" : "active"}</td>
                      <td className="text-right">
                        <button
                          onClick={() => onWithdraw(s.id)}
                          disabled={busy || s.accrued === 0n}
                          className="rounded-lg bg-brand-500 px-3 py-1 text-xs font-medium text-white hover:bg-brand-600 disabled:opacity-40 transition"
                        >
                          Withdraw
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-card">
            <h2 className="h3 mb-1">Your payslips</h2>
            <p className="text-xs muted mb-3">
              Amounts are private to you. Only{" "}
              <code>keccak256(amount, period, salt)</code> is on-chain.
            </p>
            {payslips.length === 0 ? (
              <p className="text-sm muted">No payslips yet.</p>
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
                          <span className="muted">no</span>
                        )}
                      </td>
                      <td className="text-xs muted">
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
