import Link from "next/link";

export default function Home() {
  return (
    <div className="space-y-28">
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

      {/* Problem */}
      <section className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="h2">Payroll hasn't kept up with the internet.</h2>
          <p className="body mt-3 max-w-2xl mx-auto">
            Three problems every payroll team and every cross-border worker
            knows too well.
          </p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {[
            {
              title: "Batch delays",
              body: "Salaries are paid monthly, in batches, through intermediaries. A worker who starts on the 1st may wait 30 days for their first payment.",
            },
            {
              title: "Expensive remittance",
              body: "Cross-border salary loses 3–7% to fees and FX spreads. On a $3,000 salary, that's $90–$210 per month, per employee.",
            },
            {
              title: "Non-portable records",
              body: "Employees can't prove their income across borders, platforms, or employers. Credit and visas stay out of reach for the underbanked.",
            },
          ].map((p) => (
            <div
              key={p.title}
              className="rounded-2xl border border-gray-200 bg-white p-6 shadow-card"
            >
              <div className="h-1 w-10 rounded-full bg-brand-500 mb-4" />
              <h3 className="h3">{p.title}</h3>
              <p className="body mt-2">{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Solution / features */}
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

      {/* Who it's for */}
      <section className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="h2">
            Built for teams and workers who move value globally.
          </h2>
          <p className="body mt-3 max-w-2xl mx-auto">
            Gidstem is designed for three audiences who feel the pain of legacy
            payroll most acutely.
          </p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {[
            {
              title: "Remote-first teams",
              body: "Pay contractors and employees in stablecoins, with per-second accrual and an on-chain record every pay cycle.",
            },
            {
              title: "Cross-border workers",
              body: "Receive salary in QUSDC without 3–7% remittance fees. Build a verifiable income record across employers.",
            },
            {
              title: "DAO treasuries",
              body: "Stream contributor payments from a treasury address, with fee transparency and milestone-grade traction metrics.",
            },
          ].map((a) => (
            <div
              key={a.title}
              className="rounded-2xl border border-gray-200 bg-white p-6 shadow-card"
            >
              <h3 className="h3">{a.title}</h3>
              <p className="body mt-2">{a.body}</p>
            </div>
          ))}
        </div>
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

      {/* Privacy */}
      <section className="max-w-4xl mx-auto rounded-3xl border border-gray-200 bg-white p-8 md:p-12 shadow-card">
        <div className="grid md:grid-cols-2 gap-8 items-start">
          <div>
            <h2 className="h2">Salary amounts stay private.</h2>
            <p className="body mt-3">
              Gidstem never stores salary amounts on-chain. Each payslip commits
              only{" "}
              <code className="text-xs">keccak256(amount, period, salt)</code> —
              a one-way hash. Anyone can verify that a payslip exists; only the
              employee can prove what they were paid.
            </p>
            <p className="body mt-3">
              This is the core privacy guarantee, and it's on-chain verifiable,
              not a promise.
            </p>
          </div>
          <div className="rounded-2xl bg-gray-50 border border-gray-200 p-5 font-mono text-xs leading-relaxed text-gray-700 break-all">
            payslipHash = keccak256(
            <br />
            &nbsp;&nbsp;amount,
            <br />
            &nbsp;&nbsp;period,
            <br />
            &nbsp;&nbsp;salt
            <br />
            )<br />
            <br />
            <span className="text-brand-600">
              // stored on-chain: hash only
            </span>
            <br />
            <span className="text-gray-500">
              // amount stays with the employee
            </span>
          </div>
        </div>
      </section>

      {/* Roadmap preview */}
      <section className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="h2">What we've shipped, and what's next.</h2>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-gray-200 bg-white p-6">
            <div className="chip mb-3">Shipped</div>
            <ul className="body space-y-2 list-disc pl-5">
              <li>Mainnet deployment + verified contracts</li>
              <li>Streaming payroll + hash-only payslips</li>
              <li>Employer dashboard + Employee portal + Traction page</li>
              <li>QIE Wallet + QUSDC + QIE ID integration</li>
            </ul>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-6">
            <div className="chip mb-3">Next 90 days</div>
            <ul className="body space-y-2 list-disc pl-5">
              <li>Recruit 3–5 pilot employers on QIE Mainnet</li>
              <li>Issue payslips across 3 pay cycles</li>
              <li>Ship "Employment Passport" shareable income view</li>
              <li>QIEDEX integration for fee settlement</li>
            </ul>
          </div>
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
          <Link
            href="/guide"
            className="rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-medium text-gray-800 hover:bg-gray-50 transition"
          >
            Read the Guide
          </Link>
        </div>
      </section>
    </div>
  );
}
