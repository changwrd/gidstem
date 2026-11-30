import Link from "next/link";
import { MAINNET } from "@/lib/chain";

export default function GuidePage() {
  return (
    <div className="space-y-16 max-w-4xl mx-auto">
      <section>
        <span className="chip">Guide</span>
        <h1 className="h1 mt-4">How to use Gidstem</h1>
        <p className="body mt-3 max-w-2xl">
          Everything you need to run payroll or receive salary on QIE Mainnet —
          from connecting a wallet to verifying your first on-chain payslip.
        </p>
      </section>

      {/* Quickstart */}
      <section>
        <h2 className="h2">Quickstart</h2>
        <p className="body mt-2">
          Gidstem has two sides: the Employer Dashboard and the Employee Portal.
          Both work on QIE Mainnet with any EIP-1193 wallet (QIE Wallet or
          MetaMask).
        </p>
        <ol className="mt-6 space-y-4 list-decimal pl-6 body">
          <li>
            <strong>Connect a wallet.</strong> Click "Connect Wallet" in the
            header. Approve the wallet prompt. If prompted, add QIE Mainnet
            (chain 1990).
          </li>
          <li>
            <strong>Fund or withdraw QUSDC.</strong> Employers need QUSDC to
            fund streams; employees receive QUSDC on withdrawal. QUSDC is the
            stablecoin salary rail on QIE.
          </li>
          <li>
            <strong>Open the right page.</strong> Employers use{" "}
            <Link href="/employer" className="text-brand-600 hover:underline">
              /employer
            </Link>
            ; employees use{" "}
            <Link href="/employee" className="text-brand-600 hover:underline">
              /employee
            </Link>
            .
          </li>
        </ol>
      </section>

      {/* Employer guide */}
      <section>
        <h2 className="h2">For employers</h2>
        <div className="mt-6 space-y-8">
          <div>
            <h3 className="h3">1. Create a stream</h3>
            <p className="body mt-2">
              On the Employer Dashboard, fill the form:
            </p>
            <ul className="body mt-2 list-disc pl-5 space-y-1">
              <li>
                <strong>Employee address</strong> — the wallet that will receive
                salary.
              </li>
              <li>
                <strong>Salary (QUSDC / month)</strong> — monthly salary in
                QUSDC terms.
              </li>
              <li>
                <strong>Duration (days)</strong> — how long the stream runs.
              </li>
            </ul>
            <p className="body mt-2">
              Gidstem computes a per-second rate from salary and duration, and
              funds the contract with the total amount. You approve QUSDC, then
              the stream is created. Two wallet prompts, ~10 seconds.
            </p>
            <p className="body mt-2">
              <strong>Minimum meaningful rate:</strong> QUSDC has 6 decimals, so
              the per-second rate must be ≥ 1 unit. If salary ÷ seconds rounds
              to 0, the app asks you to increase salary or shorten duration.
            </p>
          </div>

          <div>
            <h3 className="h3">2. Watch accrual</h3>
            <p className="body mt-2">
              After creation, the stream appears in the Active Streams table
              with its rate, funded amount, and status. Accrual happens
              per-second on chain — the employee's portal shows it ticking live.
            </p>
          </div>

          <div>
            <h3 className="h3">3. Issue a payslip</h3>
            <p className="body mt-2">
              Each pay cycle, use the "Issue Payslip" form:
            </p>
            <ul className="body mt-2 list-disc pl-5 space-y-1">
              <li>
                <strong>Stream #</strong> — the stream this payslip is for.
              </li>
              <li>
                <strong>Period (YYYYMM)</strong> — e.g. <code>202611</code>.
              </li>
              <li>
                <strong>Amount (QUSDC)</strong> — the salary amount for that
                period.
              </li>
            </ul>
            <p className="body mt-2">
              Gidstem computes <code>keccak256(amount, period, salt)</code>{" "}
              client-side, sends the hash to the contract, and stores a
              commitment. The amount never leaves your browser — it is not
              stored on-chain or on any server.
            </p>
          </div>

          <div>
            <h3 className="h3">4. Close a stream</h3>
            <p className="body mt-2">
              When a stream ends, click "Close" in the table. The contract pays
              the employee their pending accrued amount (net of fee), then
              refunds the unaccrued remainder to you.
            </p>
          </div>
        </div>
      </section>

      {/* Employee guide */}
      <section>
        <h2 className="h2">For employees</h2>
        <div className="mt-6 space-y-8">
          <div>
            <h3 className="h3">1. Connect as the employee</h3>
            <p className="body mt-2">
              Open{" "}
              <Link href="/employee" className="text-brand-600 hover:underline">
                /employee
              </Link>{" "}
              and connect the wallet address that your employer set as the
              employee on the stream.
            </p>
          </div>

          <div>
            <h3 className="h3">2. See your accrual</h3>
            <p className="body mt-2">
              Your streams table shows the rate per second and the current
              accrued balance. It updates every 5 seconds — this is your salary,
              accruing continuously.
            </p>
          </div>

          <div>
            <h3 className="h3">3. Withdraw</h3>
            <p className="body mt-2">
              Click "Withdraw" to claim your accrued QUSDC. A 0.5% fee is taken
              from the gross amount and sent to Gidstem's treasury; the rest
              goes to your wallet. The transaction confirms in ~5 seconds.
            </p>
          </div>

          <div>
            <h3 className="h3">4. View your payslips</h3>
            <p className="body mt-2">
              Every payslip your employer issued appears in the "Your payslips"
              table with:
            </p>
            <ul className="body mt-2 list-disc pl-5 space-y-1">
              <li>
                <strong>Period</strong> — the pay cycle (YYYYMM).
              </li>
              <li>
                <strong>Hash</strong> — the on-chain commitment.
              </li>
              <li>
                <strong>QIE name</strong> — whether you held a .qie name at
                issuance time.
              </li>
              <li>
                <strong>Issued</strong> — the on-chain timestamp.
              </li>
            </ul>
            <p className="body mt-2">
              The <em>amount</em> is intentionally not shown in the public view.
              It's yours to share on your terms — for credit, visas, or future
              employment.
            </p>
          </div>
        </div>
      </section>

      {/* Contracts */}
      <section>
        <h2 className="h2">Contracts</h2>
        <p className="body mt-2">
          Gidstem runs on two verified QIE Mainnet contracts. Both are
          open-source and auditable.
        </p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 text-sm">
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
        <p className="body mt-4">
          Read functions (<code>accrued</code>, <code>payslips</code>,{" "}
          <code>totalStreamsCreated</code>, etc.) are public and can be called
          from any RPC.
        </p>
      </section>

      {/* QIE integration */}
      <section>
        <h2 className="h2">QIE integration</h2>
        <p className="body mt-2">
          Gidstem integrates three QIE ecosystem components:
        </p>
        <ul className="body mt-3 space-y-3">
          <li>
            <strong>QIE Wallet</strong> — the primary signing environment. Also
            compatible with MetaMask; both inject through{" "}
            <code>window.ethereum</code>.
          </li>
          <li>
            <strong>QUSDC</strong> —{" "}
            <a
              href={`${MAINNET.explorer}/token/${MAINNET.qusdc}`}
              target="_blank"
              rel="noreferrer"
              className="text-brand-600 hover:underline"
            >
              {MAINNET.qusdc}
            </a>{" "}
            — the stablecoin salary rail. 6 decimals. Salaries are denominated
            and paid in QUSDC.
          </li>
          <li>
            <strong>QIE ID</strong> — a <code>.qie</code> name held by the
            employee at issuance time adds a <code>hasQieName</code> flag to the
            payslip. <em>Not KYC.</em> A lightweight identity signal only.
          </li>
        </ul>
      </section>

      {/* FAQ */}
      <section>
        <h2 className="h2">Frequently asked questions</h2>
        <div className="mt-6 space-y-4">
          {[
            {
              q: "Is my salary amount public?",
              a: "No. Only keccak256(amount, period, salt) is stored on-chain. The preimage (amount, salt) is stored off-chain and is visible only to the employee.",
            },
            {
              q: "What is the 0.5% fee for?",
              a: "Fee revenue funds Gidstem's development and is a milestone metric for the hackathon. It is deducted from the gross amount at withdrawal time.",
            },
            {
              q: "Can I cancel a stream?",
              a: "Yes. Employers can closeStream at any time. The employee is paid their pending accrued amount (net of fee), and the unaccrued remainder is refunded to the employer.",
            },
            {
              q: "What if the QIE ID contract is down?",
              a: "GidstemPayslip calls QIE ID via try/catch. If QIE ID fails, hasQieName defaults to false and the payslip is still issued. No payslip is ever blocked.",
            },
            {
              q: "Which wallet should I use?",
              a: "QIE Wallet is the primary environment. MetaMask also works — both are EIP-1193 providers. The app auto-detects.",
            },
            {
              q: "Is Gidstem audited?",
              a: "The contracts are minimal and open-source. There's no upgradeability, no owner drain path, and no external calls beyond QUSDC transfers. A third-party audit is on the roadmap before scale.",
            },
          ].map((f) => (
            <div
              key={f.q}
              className="rounded-2xl border border-gray-200 bg-white p-5 shadow-card"
            >
              <h3 className="h3">{f.q}</h3>
              <p className="body mt-2">{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="text-center py-8">
        <h2 className="h2">Ready to try it?</h2>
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
        </div>
      </section>
    </div>
  );
}
