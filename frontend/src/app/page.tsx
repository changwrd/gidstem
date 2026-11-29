export default function Home() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Gidstem</h1>
        <p className="text-gray-600">
          Streaming payroll with a portable payslip record — built on QIE
          Mainnet with QIE Wallet, QUSDC, and QIE ID.
        </p>
      </div>
      <div className="grid md:grid-cols-3 gap-4">
        <a
          href="/employer"
          className="border rounded p-5 bg-white hover:shadow"
        >
          <h2 className="font-semibold">Employer Dashboard</h2>
          <p className="text-sm text-gray-600">
            Fund streams, view accrual, issue payslips.
          </p>
        </a>
        <a
          href="/employee"
          className="border rounded p-5 bg-white hover:shadow"
        >
          <h2 className="font-semibold">Employee Portal</h2>
          <p className="text-sm text-gray-600">
            Withdraw accrued salary, view payslips.
          </p>
        </a>
        <a
          href="/traction"
          className="border rounded p-5 bg-white hover:shadow"
        >
          <h2 className="font-semibold">Traction</h2>
          <p className="text-sm text-gray-600">
            Public on-chain metrics for judges.
          </p>
        </a>
      </div>
    </div>
  );
}
