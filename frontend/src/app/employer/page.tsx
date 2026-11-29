"use client";
import { useEffect, useState } from "react";
import { useNetwork } from "@/lib/NetworkContext";
import { NETWORKS, toQusdc, fromQusdc } from "@/lib/chain";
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
};

export default function EmployerPage() {
  const { network, address, provider } = useNetwork();
  const cfg = NETWORKS[network];

  const [employee, setEmployee] = useState(
    "0x4568043fD8298b5137599e684879807B294E04E2",
  );
  const [salary, setSalary] = useState("3000");
  const [durationDays, setDurationDays] = useState("30");
  const [streams, setStreams] = useState<Stream[]>([]);
  const [qusdcBal, setQusdcBal] = useState<string>("—");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string>("");
  const [err, setErr] = useState<string>("");

  const [payslipStreamId, setPayslipStreamId] = useState("");
  const [payslipPeriod, setPayslipPeriod] = useState(
    new Date().toISOString().slice(0, 7).replace("-", ""), // "202611"
  );
  const [payslipAmount, setPayslipAmount] = useState("3000");
  const [payslipMsg, setPayslipMsg] = useState("");
  const [payslipErr, setPayslipErr] = useState("");

  // TEMP DIAGNOSTIC — remove after debugging
  if (typeof window !== "undefined") {
    (window as any).__gidstemDiag = async () => {
      if (!provider) return "no provider";
      const net = await provider.getNetwork();
      const code = await provider.getCode(cfg.payroll);
      const accounts = await provider.send("eth_accounts", []);
      return {
        chainId: net.chainId.toString(),
        bytecodeLength: code.length,
        payrollAddress: cfg.payroll,
        account: accounts[0],
      };
    };
  }

  async function refresh() {
    if (!provider) return;
    const { payroll: payrollC, qusdc: qusdcC } = connectRead(network);

    const count: bigint = await payrollC.employerStreamCount(address);
    const n = Number(count);
    const out: Stream[] = [];
    for (let i = 0; i < n; i++) {
      const id: bigint = await payrollC.employerStreams(address, i);
      const s = await payrollC.streams(id);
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
      });
    }
    setStreams(out);

    const bal: bigint = await qusdcC.balanceOf(address);
    setQusdcBal(fromQusdc(bal));
  }

  // TEMP DIAGNOSTIC — remove after debugging
  if (typeof window !== "undefined") {
    (window as any).__gidstemDiag = async () => {
      if (!provider) return "no provider";
      const net = await provider.getNetwork();
      const code = await provider.getCode(cfg.payroll);
      const accounts = await provider.send("eth_accounts", []);
      return {
        chainId: net.chainId.toString(),
        bytecodeLength: code.length,
        payrollAddress: cfg.payroll,
        account: accounts[0],
      };
    };
  }

  useEffect(() => {
    if (provider && address) {
      refresh().catch((e) => setErr(String(e?.message ?? e)));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [provider, address, network]);

  async function onCreate() {
    setErr("");
    setMsg("");
    setBusy(true);
    try {
      if (!provider) throw new Error("Connect your QIE Wallet first");
      const { payroll: payrollC, qusdc: qusdcC } = connectWrite(
        provider!,
        network,
      );
      const signer = await provider!.getSigner();

      const monthly = toQusdc(salary);
      const seconds = BigInt(Number(durationDays) * 86400);
      const rate = monthly / seconds;
      if (rate === 0n) {
        throw new Error("Rate rounds to 0 — increase salary or duration");
      }
      const funded = rate * seconds;

      setMsg("Approving QUSDC…");
      const approveTx = await qusdcC
        .connect(signer)
        .approve(cfg.payroll, funded, { gasLimit: 200_000 });
      await approveTx.wait();

      const now = Math.floor(Date.now() / 1000);
      setMsg("Creating stream on QIE…");
      const tx = await payrollC
        .connect(signer)
        .createStream(employee, rate, now, now + Number(seconds), funded, {
          gasLimit: 600_000,
        });
      await tx.wait();

      setMsg(`Stream created: ${tx.hash}`);
      await refresh();
    } catch (e: any) {
      setErr(e?.shortMessage ?? e?.message ?? String(e));
    } finally {
      setBusy(false);
    }
  }

  async function onClose(streamId: number) {
    setErr("");
    setMsg("");
    setBusy(true);
    try {
      if (!provider) throw new Error("Connect your wallet first");
      const { payroll: payrollC } = connectWrite(provider, network);
      const signer = await provider.getSigner();
      setMsg(`Closing stream #${streamId}…`);
      const tx = await payrollC
        .connect(signer)
        .closeStream(streamId, { gasLimit: 500_000 });
      await tx.wait();
      setMsg(`Stream #${streamId} closed: ${tx.hash}`);
      await refresh();
    } catch (e: any) {
      setErr(e?.shortMessage ?? e?.message ?? String(e));
    } finally {
      setBusy(false);
    }
  }

  async function onIssuePayslip() {
    setPayslipErr("");
    setPayslipMsg("");
    setBusy(true);
    try {
      if (!provider) throw new Error("Connect your wallet first");
      const { payslip: payslipC } = connectWrite(provider, network);
      const signer = await provider.getSigner();

      // Find the stream so we can get the employee
      const streamId = Number(payslipStreamId);
      const stream = await connectRead(network).payroll.streams(streamId);
      const employeeAddr = stream.employee as string;

      // Compute the hash client-side: keccak256(amount, period, salt)
      const { ethers } = await import("ethers");
      const amountUnits = toQusdc(payslipAmount);
      const period = BigInt(payslipPeriod);
      const salt = ethers.id(`payslip-${streamId}-${payslipPeriod}`);
      const hash = ethers.solidityPackedKeccak256(
        ["uint256", "uint256", "bytes32"],
        [amountUnits, period, salt],
      );

      setPayslipMsg("Issuing payslip on QIE…");
      const tx = await payslipC
        .connect(signer)
        .issuePayslip(address, employeeAddr, period, hash, {
          gasLimit: 400_000,
        });
      await tx.wait();
      setPayslipMsg(`Payslip issued: ${tx.hash}`);
      await refresh();
    } catch (e: any) {
      setPayslipErr(e?.shortMessage ?? e?.message ?? String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Employer Dashboard</h1>
        <p className="text-sm text-gray-600">
          Network: <strong>{cfg.name}</strong> · Payroll on QIE:{" "}
          <code className="text-xs">{cfg.payroll || "not configured"}</code>
          {network === "mainnet" && (
            <span className="ml-2 inline-block text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded">
              MAINNET · QUSDC
            </span>
          )}
        </p>
      </div>

      {!address ? (
        <p className="text-gray-600">Connect your QIE Wallet to continue.</p>
      ) : (
        <>
          <div className="border rounded bg-white p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Create a stream</h2>
              <span className="text-xs text-gray-600">
                QUSDC balance: <strong>{qusdcBal}</strong>
              </span>
            </div>
            <div className="grid md:grid-cols-3 gap-3">
              <label className="text-sm">
                Employee address
                <input
                  value={employee}
                  onChange={(e) => setEmployee(e.target.value)}
                  className="mt-1 w-full border rounded px-2 py-1 font-mono text-xs"
                />
              </label>
              <label className="text-sm">
                Salary (QUSDC / month)
                <input
                  value={salary}
                  onChange={(e) => setSalary(e.target.value)}
                  className="mt-1 w-full border rounded px-2 py-1"
                />
              </label>
              <label className="text-sm">
                Duration (days)
                <input
                  value={durationDays}
                  onChange={(e) => setDurationDays(e.target.value)}
                  className="mt-1 w-full border rounded px-2 py-1"
                />
              </label>
            </div>
            <button
              onClick={onCreate}
              disabled={busy}
              className="bg-black text-white px-4 py-2 rounded disabled:opacity-50"
            >
              {busy ? "Working…" : "Approve QUSDC & Create Stream"}
            </button>
            {msg && <p className="text-sm text-emerald-700 break-all">{msg}</p>}
            {err && <p className="text-sm text-red-600 break-all">{err}</p>}
          </div>

          <div className="border rounded bg-white p-5">
            <h2 className="font-semibold mb-3">Active streams</h2>
            {streams.length === 0 ? (
              <p className="text-sm text-gray-500">No streams yet.</p>
            ) : (
              <table className="w-full text-sm">
                <tr>
                  <th className="py-2">#</th>
                  <th>Employee</th>
                  <th>Rate (QUSDC/s)</th>
                  <th>Funded</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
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
                            className="text-xs text-red-600 hover:underline disabled:opacity-50"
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
          <div className="border rounded bg-white p-5 space-y-4 mt-6">
            <h2 className="font-semibold">Issue a payslip</h2>
            <p className="text-xs text-gray-600">
              Amount is never stored on-chain — only{" "}
              <code>keccak256(amount, period, salt)</code> is committed.
            </p>
            <div className="grid md:grid-cols-3 gap-3">
              <label className="text-sm">
                Stream #
                <input
                  value={payslipStreamId}
                  onChange={(e) => setPayslipStreamId(e.target.value)}
                  placeholder="1"
                  className="mt-1 w-full border rounded px-2 py-1"
                />
              </label>
              <label className="text-sm">
                Period (YYYYMM)
                <input
                  value={payslipPeriod}
                  onChange={(e) => setPayslipPeriod(e.target.value)}
                  className="mt-1 w-full border rounded px-2 py-1"
                />
              </label>
              <label className="text-sm">
                Amount (QUSDC)
                <input
                  value={payslipAmount}
                  onChange={(e) => setPayslipAmount(e.target.value)}
                  className="mt-1 w-full border rounded px-2 py-1"
                />
              </label>
            </div>
            <button
              onClick={onIssuePayslip}
              disabled={busy || !payslipStreamId}
              className="bg-black text-white px-4 py-2 rounded disabled:opacity-50"
            >
              {busy ? "Working…" : "Issue Payslip"}
            </button>
            {payslipMsg && (
              <p className="text-sm text-emerald-700 break-all">{payslipMsg}</p>
            )}
            {payslipErr && (
              <p className="text-sm text-red-600 break-all">{payslipErr}</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
