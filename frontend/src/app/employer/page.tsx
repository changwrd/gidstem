"use client";
import { useEffect, useState } from "react";
import { useNetwork } from "@/lib/NetworkContext";
import { MAINNET, toQusdc, fromQusdc } from "@/lib/chain";
import { connectRead, connectWrite } from "@/lib/contracts";
import { useToast } from "@/components/Toast";

type Stream = {
  id: number;
  employee: string;
  ratePerSecond: bigint;
  funded: bigint;
  closed: boolean;
};

export default function EmployerPage() {
  const { address, provider } = useNetwork();
  const { push } = useToast();

  const [employee, setEmployee] = useState(
    "0x4568043fD8298b5137599e684879807B294E04E2",
  );
  const [salary, setSalary] = useState("0.7");
  const [durationDays, setDurationDays] = useState("1");
  const [streams, setStreams] = useState<Stream[]>([]);
  const [qusdcBal, setQusdcBal] = useState("—");
  const [busy, setBusy] = useState(false);

  const [payslipStreamId, setPayslipStreamId] = useState("");
  const [payslipPeriod, setPayslipPeriod] = useState("202611");
  const [payslipAmount, setPayslipAmount] = useState("0.7");

  async function refresh() {
    if (!provider) return;
    const { payroll, qusdc } = connectRead();
    try {
      const count = Number(await payroll.employerStreamCount(address));
      const out: Stream[] = [];
      for (let i = 0; i < count; i++) {
        const id = await payroll.employerStreams(address, i);
        const s = await payroll.streams(id);
        out.push({
          id: Number(id),
          employee: s.employee,
          ratePerSecond: s.ratePerSecond,
          funded: s.funded,
          closed: s.closed,
        });
      }
      setStreams(out);
      const bal = await qusdc.balanceOf(address);
      setQusdcBal(fromQusdc(bal));
    } catch (e: any) {
      push("error", e?.shortMessage ?? e?.message ?? String(e));
    }
  }

  useEffect(() => {
    if (provider && address) refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [provider, address]);

  async function onCreate() {
    if (!provider) return push("error", "Connect your wallet first");
    setBusy(true);
    try {
      const { payroll, qusdc } = connectWrite(provider);
      const signer = await provider.getSigner();

      const monthly = toQusdc(salary);
      const seconds = BigInt(Number(durationDays) * 86400);
      const rate = monthly / seconds;
      if (rate === 0n)
        throw new Error("Rate rounds to 0 — increase salary or duration");
      const funded = rate * seconds;

      const approveTx = await qusdc
        .connect(signer)
        .approve(MAINNET.payroll, funded, { gasLimit: 200_000 });
      await approveTx.wait();

      const now = Math.floor(Date.now() / 1000);
      const tx = await payroll
        .connect(signer)
        .createStream(employee, rate, now, now + Number(seconds), funded, {
          gasLimit: 600_000,
        });
      await tx.wait();
      push("success", `Stream created: ${tx.hash.slice(0, 10)}…`);
      await refresh();
    } catch (e: any) {
      push("error", e?.shortMessage ?? e?.message ?? String(e));
    } finally {
      setBusy(false);
    }
  }

  async function onClose(streamId: number) {
    if (!provider) return push("error", "Connect your wallet first");
    setBusy(true);
    try {
      const { payroll } = connectWrite(provider);
      const signer = await provider.getSigner();
      const tx = await payroll
        .connect(signer)
        .closeStream(streamId, { gasLimit: 500_000 });
      await tx.wait();
      push("success", `Stream #${streamId} closed: ${tx.hash.slice(0, 10)}…`);
      await refresh();
    } catch (e: any) {
      push("error", e?.shortMessage ?? e?.message ?? String(e));
    } finally {
      setBusy(false);
    }
  }

  async function onIssuePayslip() {
    if (!provider) return push("error", "Connect your wallet first");
    if (!payslipStreamId) return push("error", "Enter a stream #");
    setBusy(true);
    try {
      const { payslip } = connectWrite(provider);
      const signer = await provider.getSigner();

      const streamId = Number(payslipStreamId);
      const stream = await connectRead().payroll.streams(streamId);
      const employeeAddr = stream.employee as string;

      const { ethers } = await import("ethers");
      const amountUnits = toQusdc(payslipAmount);
      const period = BigInt(payslipPeriod);
      const salt = ethers.id(`payslip-${streamId}-${payslipPeriod}`);
      const hash = ethers.solidityPackedKeccak256(
        ["uint256", "uint256", "bytes32"],
        [amountUnits, period, salt],
      );

      const tx = await payslip
        .connect(signer)
        .issuePayslip(address, employeeAddr, period, hash, {
          gasLimit: 400_000,
        });
      await tx.wait();
      push("success", `Payslip issued: ${tx.hash.slice(0, 10)}…`);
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
        <h1 className="h2">Employer Dashboard</h1>
        <p className="body mt-1">
          Network: <strong>{MAINNET.name}</strong> · Payroll:{" "}
          <code className="text-xs">{MAINNET.payroll || "not configured"}</code>
        </p>
      </div>

      {!address ? (
        <p className="body">Connect your wallet to continue.</p>
      ) : (
        <>
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="h3">Create a stream</h2>
              <span className="text-xs muted">
                QUSDC balance:{" "}
                <strong className="text-gray-900">{qusdcBal}</strong>
              </span>
            </div>
            <div className="grid md:grid-cols-3 gap-3">
              <label className="text-sm">
                Employee address
                <input
                  value={employee}
                  onChange={(e) => setEmployee(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 font-mono text-xs focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
                />
              </label>
              <label className="text-sm">
                Salary (QUSDC / month)
                <input
                  value={salary}
                  onChange={(e) => setSalary(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
                />
              </label>
              <label className="text-sm">
                Duration (days)
                <input
                  value={durationDays}
                  onChange={(e) => setDurationDays(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
                />
              </label>
            </div>
            <button
              onClick={onCreate}
              disabled={busy}
              className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-brand-600 disabled:opacity-50 transition"
            >
              {busy ? "Working…" : "Approve QUSDC & Create Stream"}
            </button>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-card">
            <h2 className="h3 mb-3">Active streams</h2>
            {streams.length === 0 ? (
              <p className="text-sm muted">No streams yet.</p>
            ) : (
              <table className="w-full text-sm">
                <thead className="text-left text-gray-500 border-b">
                  <tr>
                    <th className="py-2">#</th>
                    <th>Employee</th>
                    <th>Rate (QUSDC/s)</th>
                    <th>Funded</th>
                    <th>Status</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {streams.map((s) => (
                    <tr key={s.id} className="border-b last:border-0">
                      <td className="py-2">{s.id}</td>
                      <td className="font-mono text-xs">
                        {s.employee.slice(0, 6)}…{s.employee.slice(-4)}
                      </td>
                      <td>{fromQusdc(s.ratePerSecond)}</td>
                      <td>{fromQusdc(s.funded)}</td>
                      <td>{s.closed ? "closed" : "active"}</td>
                      <td className="text-right">
                        {!s.closed && (
                          <button
                            onClick={() => onClose(s.id)}
                            disabled={busy}
                            className="text-xs font-medium text-red-600 hover:underline disabled:opacity-50"
                          >
                            Close
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-card space-y-4">
            <h2 className="h3">Issue a payslip</h2>
            <p className="text-xs muted">
              Amount is never stored on-chain — only{" "}
              <code>keccak256(amount, period, salt)</code> is committed.
            </p>
            <div className="grid md:grid-cols-3 gap-3">
              <label className="text-sm">
                Stream #
                <input
                  value={payslipStreamId}
                  onChange={(e) => setPayslipStreamId(e.target.value)}
                  placeholder="0"
                  className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
                />
              </label>
              <label className="text-sm">
                Period (YYYYMM)
                <input
                  value={payslipPeriod}
                  onChange={(e) => setPayslipPeriod(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
                />
              </label>
              <label className="text-sm">
                Amount (QUSDC)
                <input
                  value={payslipAmount}
                  onChange={(e) => setPayslipAmount(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
                />
              </label>
            </div>
            <button
              onClick={onIssuePayslip}
              disabled={busy || !payslipStreamId}
              className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-brand-600 disabled:opacity-50 transition"
            >
              {busy ? "Working…" : "Issue Payslip"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
