import Link from "next/link";

export default function Home() {
  return (
    <div className="space-y-24">
      {/* Hero */}
      <section className="text-center max-w-3xl mx-auto pt-8">
        <span className="chip">Live on QIE Mainnet</span>
        <h1 className="h1 mt-6">
          Streaming payroll,
          <br />
          with a <span className="text-brand-500">portable payslip</span>{" "}
          record.
        </h1>
        <p className="body mt-5 max-w-xl mx-auto">
          Gidstem streams QUSDC salaries to your team every second — and mints a
          verifiable on-chain payslip for every pay cycle. Employees own their
          income record without exposing salary amounts.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/employer"
            className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-brand-600 transition"
          >
            Launch Employer Dashboard
          </Link>
          <Link
            href="/employee"
            className="rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-medium text-gray-800 hover:border-gray-300 hover:bg-gray-50 transition"
          >
            Open Employee Portal
          </Link>
        </div>
        <p className="mt-4 text-xs text-gray-500">
          Mainnet contracts verified on{" "}
          <a
            href="https://mainnet.qie.digital"
            target="_blank"
            rel="noreferrer"
            className="text-brand-600 hover:underline"
          >
            mainnet.qie.digital
          </a>
        </p>
      </section>

      {/* Feature grid */}
      <section>
        <div className="text-center mb-10">
          <h2 className="h2">Payroll that works like a stream, not a batch.</h2>
          <p className="body mt-3 max-w-xl mx-auto">
            Three primitives — streaming accrual, hash-only payslips, and
            QIE-native identity — combined into one product.
          </p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {[
            {
              title: "Per-second accrual",
              body: "Employers fund a stream in QUSDC. Employees accrue salary every second and withdraw any time — no monthly wait, no batch runs.",
            },
            {
              title: "Portable payslip record",
              body: "Each pay cycle commits keccak256(amount, period, salt) on-chain. Anyone can verify a payslip exists; only the employee sees the amount.",
            },
            {
              title: "QIE-native identity",
              body: "Optional QIE ID tag (hasQieName) links a payslip to a .qie name — a lightweight identity signal, never KYC, never overclaimed.",
            },
          ].map((f) => (
            <div
              key={f.title}
              className="rounded-2xl border border-gray-200 bg-white p-6 shadow-card hover:shadow-card-hover transition"
            >
              <div className="h-1 w-10 rounded-full bg-brand-500 mb-4" />
              <h3 className="h3">{f.title}</h3>
              <p className="body mt-2">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="rounded-3xl bg-brand-50 border border-brand-100 p-8 md:p-12">
        <div className="max-w-2xl">
          <h2 className="h2">How it works</h2>
          <p className="body mt-3">
            Three steps, one on-chain record, zero salary exposure.
          </p>
        </div>
        <ol className="mt-8 grid gap-6 md:grid-cols-3">
          {[
            {
              step: "01",
              title: "Employer funds a stream",
              body: "Approve QUSDC and set a rate per second. The contract holds the funded amount in escrow.",
            },
            {
              step: "02",
              title: "Employee accrues & withdraws",
              body: "Salary accrues every second. Employees withdraw any time; a 0.5% fee supports Gidstem.",
            },
            {
              step: "03",
              title: "Payslip hash committed",
              body: "Each pay cycle issues a hash commitment. Employees carry a verifiable income record they own.",
            },
          ].map((s) => (
            <li key={s.step} className="relative">
              <div className="text-xs font-semibold text-brand-600 tracking-widest">
                STEP {s.step}
              </div>
              <h3 className="h3 mt-2">{s.title}</h3>
              <p className="body mt-2">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Ecosystem */}
      <section className="text-center">
        <h2 className="h2">Built with the QIE stack</h2>
        <p className="body mt-3 max-w-xl mx-auto">
          Gidstem integrates three QIE ecosystem components natively.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            { name: "QIE Wallet", desc: "Signing + auth via EIP-1193" },
            { name: "QUSDC", desc: "Stablecoin salary rail" },
            { name: "QIE ID", desc: "Optional .qie identity tag" },
          ].map((e) => (
            <div
              key={e.name}
              className="rounded-2xl border border-gray-200 p-5"
            >
              <div className="text-sm font-semibold text-brand-600">
                {e.name}
              </div>
              <div className="text-sm text-gray-600 mt-1">{e.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="text-center">
        <h2 className="h2">Ready to stream your payroll?</h2>
        <p className="body mt-3 max-w-md mx-auto">
          Connect a wallet, fund a stream, and watch salary accrue every second.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/employer"
            className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-brand-600 transition"
          >
            Start as Employer
          </Link>
          <Link
            href="/employee"
            className="rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-medium text-gray-800 hover:bg-gray-50 transition"
          >
            I'm an Employee
          </Link>
        </div>
      </section>
    </div>
  );
}
