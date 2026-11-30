import Link from "next/link";

export default function AboutPage() {
  return (
    <div className="space-y-20 max-w-4xl mx-auto">
      <section>
        <span className="chip">About</span>
        <h1 className="h1 mt-4">Why we built Gidstem</h1>
        <p className="body mt-4 max-w-2xl">
          We believe payroll should move at the speed of the internet — and that
          every worker deserves a portable, verifiable income record they own.
        </p>
        <p className="body mt-3 max-w-2xl">
          Gidstem is our answer: streaming payroll with a portable payslip
          record, built natively on QIE Mainnet.
        </p>
      </section>

      <section className="rounded-3xl bg-brand-50 border border-brand-100 p-8 md:p-12">
        <h2 className="h2">Our thesis</h2>
        <p className="body mt-4 max-w-3xl">
          Crypto has solved payments, but payroll — the largest recurring
          money-movement primitive in the world — still runs on batch, bank
          rails, and PDFs.
        </p>
        <p className="body mt-3 max-w-3xl">
          The result is slow, expensive, and non-portable. A worker in Lagos who
          earns $3,000 from a Berlin employer loses $90–$210 to remittance,
          waits weeks for settlement, and has no way to prove their income to a
          lender or embassy.
        </p>
        <p className="body mt-3 max-w-3xl">
          Gidstem fixes all three at once: <strong>streaming accrual</strong>{" "}
          (no batch delay), <strong>stablecoin rails</strong> (low fee), and a{" "}
          <strong>hash-only payslip record</strong> (portable, verifiable,
          private).
        </p>
      </section>

      <section>
        <h2 className="h2">What we've shipped</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {[
            {
              title: "Mainnet contracts",
              body: "Two verified contracts on QIE Mainnet: GidstemPayroll and GidstemPayslip.",
            },
            {
              title: "Streaming payroll",
              body: "Per-second accrual in QUSDC, instant withdrawal, employer close with refund.",
            },
            {
              title: "Hash-only payslips",
              body: "keccak256(amount, period, salt) committed on-chain. Amounts stay private.",
            },
            {
              title: "Full web app",
              body: "Employer Dashboard, Employee Portal, live Traction page — all mainnet-only.",
            },
          ].map((s) => (
            <div
              key={s.title}
              className="rounded-2xl border border-gray-200 bg-white p-6 shadow-card"
            >
              <h3 className="h3">{s.title}</h3>
              <p className="body mt-2">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="h2">Principles</h2>
        <div className="mt-6 space-y-4">
          {[
            {
              title: "Privacy by default",
              body: "We never store salary amounts on-chain. Only hashes. Employees decide who sees what.",
            },
            {
              title: "Honest integration",
              body: "We use QIE ID as a signal, not KYC. We don't overclaim what our contracts do.",
            },
            {
              title: "Verifiable traction",
              body: "Every metric we report is a public on-chain read. No dashboard-only numbers.",
            },
            {
              title: "Minimal contracts",
              body: "No upgradeability, no owner drain paths, no external calls beyond QUSDC transfers.",
            },
          ].map((p) => (
            <div
              key={p.title}
              className="rounded-2xl border border-gray-200 bg-white p-6 shadow-card"
            >
              <h3 className="h3">{p.title}</h3>
              <p className="body mt-2">{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="h2">Roadmap</h2>
        <div className="mt-6 space-y-6">
          <div>
            <div className="chip mb-3">Shipped — QIE Hackathon 3.0</div>
            <ul className="body space-y-2 list-disc pl-5">
              <li>Mainnet deployment + verified contracts</li>
              <li>Streaming payroll + hash-only payslips</li>
              <li>Employer + Employee + Traction pages</li>
              <li>QIE Wallet + QUSDC + QIE ID integration</li>
            </ul>
          </div>
          <div>
            <div className="chip mb-3">Next 90 days</div>
            <ul className="body space-y-2 list-disc pl-5">
              <li>Recruit 3–5 pilot employers on QIE Mainnet</li>
              <li>Issue payslips across 3 consecutive pay cycles</li>
              <li>Ship "Employment Passport" — shareable income record</li>
              <li>QIEDEX integration for fee settlement</li>
            </ul>
          </div>
          <div>
            <div className="chip mb-3">Beyond 90 days</div>
            <ul className="body space-y-2 list-disc pl-5">
              <li>Credit underwriting partners (income-verified lending)</li>
              <li>Multi-currency stablecoin streams (beyond QUSDC)</li>
              <li>Mobile-native app + employer API</li>
              <li>Third-party security audit</li>
            </ul>
          </div>
        </div>
      </section>

      <section>
        <h2 className="h2">Built for the QIE Hackathon</h2>
        <p className="body mt-3 max-w-2xl">
          Gidstem is a submission to QIE Hackathon 3.0, in the{" "}
          <strong>DeFi & Financial Infrastructure</strong> track. The project is
          open-source under MIT, and the contracts are verified on QIE Mainnet.
        </p>
        <p className="body mt-3 max-w-2xl">
          If you'd like to use Gidstem for your team's payroll, run a pilot, or
          contribute, reach out through the{" "}
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="text-brand-600 hover:underline"
          >
            GitHub repo
          </a>
          .
        </p>
      </section>

      <section className="text-center py-8">
        <h2 className="h2">Try it yourself</h2>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/employer"
            className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-brand-600 transition"
          >
            Employer Dashboard
          </Link>
          <Link
            href="/employee"
            className="rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-medium text-gray-800 hover:bg-gray-50 transition"
          >
            Employee Portal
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
