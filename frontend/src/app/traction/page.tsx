"use client";
import { useEffect, useState } from "react";
import { MAINNET, fromQusdc } from "@/lib/chain";
import { connectRead } from "@/lib/contracts";
import { useToast } from "@/components/Toast";

type Metrics = {
  employers: number;
  employees: number;
  streams: number;
  withdrawnGross: bigint;
  withdrawals: number;
  feesCollected: bigint;
  payslips: number;
  employeesWithPayslips: number;
};

const ZERO: Metrics = {
  employers: 0,
  employees: 0,
  streams: 0,
  withdrawnGross: 0n,
  withdrawals: 0,
  feesCollected: 0n,
  payslips: 0,
  employeesWithPayslips: 0,
};

export default function TractionPage() {
  const { push } = useToast();
  const [m, setM] = useState<Metrics>(ZERO);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  async function load() {
    try {
      const { payroll, payslip } = connectRead();
      const [
        employers,
        employees,
        streams,
        withdrawnGross,
        withdrawals,
        feesCollected,
        payslips,
        employeesWithPayslips,
      ] = await Promise.all([
        payroll.totalEmployers(),
        payroll.totalEmployees(),
        payroll.totalStreamsCreated(),
        payroll.totalVolumeWithdrawn(),
        payroll.totalWithdrawals(),
        payroll.totalFeesCollected(),
        payslip.totalPayslipsIssued(),
        payslip.totalEmployeesWithPayslips(),
      ]);
      setM({
        employers: Number(employers),
        employees: Number(employees),
        streams: Number(streams),
        withdrawnGross,
        withdrawals: Number(withdrawals),
        feesCollected,
        payslips: Number(payslips),
        employeesWithPayslips: Number(employeesWithPayslips),
      });
      setLastUpdate(new Date());
    } catch (e: any) {
      push("error", e?.shortMessage ?? e?.message ?? String(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    const t = setInterval(load, 15000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cards = [
    {
      label: "Employers onboarded",
      value: m.employers,
      hint: "Distinct addresses that funded a stream",
    },
    {
      label: "Employees paid",
      value: m.employees,
      hint: "Distinct addresses that received a stream",
    },
    {
      label: "Streams created",
      value: m.streams,
      hint: "All streams, active + closed",
    },
    {
      label: "QUSDC withdrawn",
      value: fromQusdc(m.withdrawnGross),
      hint: "Gross amount streamed & claimed",
      mono: true,
    },
    {
      label: "Withdrawals",
      value: m.withdrawals,
      hint: "Employee withdrawal transactions",
    },
    {
      label: "Payslips issued",
      value: m.payslips,
      hint: "On-chain hash commitments",
    },
    {
      label: "Employees with payslips",
      value: m.employeesWithPayslips,
      hint: "Distinct employees with a verified record",
    },
    {
      label: "Fees collected (revenue)",
      value: fromQusdc(m.feesCollected),
      hint: "0.5% withdrawal fee to treasury",
      mono: true,
    },
  ];

  return (
    <div className="space-y-12">
      <section>
        <span className="chip">Live on QIE Mainnet</span>
        <h1 className="h1 mt-4">Traction</h1>
        <p className="body mt-3 max-w-2xl">
          Real, on-chain numbers from Gidstem's mainnet contracts. No wallets
          required — these values are public and refresh every 15 seconds.
        </p>
        <p className="text-xs muted mt-2">
          {lastUpdate
            ? `Updated ${lastUpdate.toLocaleTimeString()}`
            : "Loading…"}
        </p>
      </section>

      <section>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((c) => (
            <div
              key={c.label}
              className="rounded-2xl border border-gray-200 bg-white p-5 shadow-card"
            >
              <div className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                {c.label}
              </div>
              <div
                className={`mt-2 text-2xl font-bold text-gray-900 ${
                  c.mono ? "font-mono text-xl" : ""
                }`}
              >
                {loading ? "…" : c.value}
              </div>
              <div className="mt-1 text-xs muted">{c.hint}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl bg-brand-50 border border-brand-100 p-6 md:p-8">
        <h2 className="h2">What these numbers mean</h2>
        <p className="body mt-2 max-w-2xl">
          The hackathon's 50% milestone payout is gated on the same metrics
          shown above. Gidstem's contracts emit them directly so judges can
          verify traction on-chain, without trusting a dashboard.
        </p>
        <ul className="mt-5 grid gap-3 md:grid-cols-2 text-sm">
          <li>
            <strong className="text-gray-900">Wallet growth</strong>
            <span className="muted"> — employers + employees onboarded</span>
          </li>
          <li>
            <strong className="text-gray-900">Transaction volume</strong>
            <span className="muted"> — gross QUSDC withdrawn</span>
          </li>
          <li>
            <strong className="text-gray-900">Recurring users</strong>
            <span className="muted"> — employees with &gt;1 payslip</span>
          </li>
          <li>
            <strong className="text-gray-900">Merchants / employers</strong>
            <span className="muted"> — distinct employer count</span>
          </li>
          <li>
            <strong className="text-gray-900">Active monthly usage</strong>
            <span className="muted"> — payslips issued per period</span>
          </li>
          <li>
            <strong className="text-gray-900">Revenue</strong>
            <span className="muted"> — fees collected to treasury</span>
          </li>
        </ul>
      </section>

      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-card">
        <h2 className="h3">Verify on-chain</h2>
        <p className="text-sm muted mt-1">
          Every number above is a public read on QIE Mainnet.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 text-sm">
          <a
            href={`${MAINNET.explorer}/address/${MAINNET.payroll}`}
            target="_blank"
            rel="noreferrer"
            className="group rounded-xl border border-gray-200 p-4 hover:border-brand-300 hover:shadow-card-hover transition"
          >
            <div className="text-xs uppercase tracking-wider text-gray-500">
              GidstemPayroll
            </div>
            <code className="mt-1 block text-xs font-mono text-gray-700 break-all">
              {MAINNET.payroll}
            </code>
            <div className="mt-2 text-xs text-brand-600 group-hover:underline">
              Open on explorer →
            </div>
          </a>
          <a
            href={`${MAINNET.explorer}/address/${MAINNET.payslip}`}
            target="_blank"
            rel="noreferrer"
            className="group rounded-xl border border-gray-200 p-4 hover:border-brand-300 hover:shadow-card-hover transition"
          >
            <div className="text-xs uppercase tracking-wider text-gray-500">
              GidstemPayslip
            </div>
            <code className="mt-1 block text-xs font-mono text-gray-700 break-all">
              {MAINNET.payslip}
            </code>
            <div className="mt-2 text-xs text-brand-600 group-hover:underline">
              Open on explorer →
            </div>
          </a>
        </div>
      </section>
    </div>
  );
}
