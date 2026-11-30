import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-gray-200 bg-white">
      <div className="mx-auto max-w-6xl px-6 py-12 grid gap-10 md:grid-cols-4">
        {/* Brand */}
        <div className="md:col-span-1">
          <Link href="/" className="flex items-center gap-2.5">
            <img
              src="/brand/logo.png"
              alt="Gidstem logo"
              width={32}
              height={32}
              className="h-8 w-8 rounded-lg shadow-sm group-hover:opacity-90 transition"
            />
            <span className="text-[15px] font-semibold tracking-tight">
              Gidstem
            </span>
          </Link>
          <p className="mt-3 text-sm text-gray-600 max-w-xs">
            Streaming payroll with a portable, verifiable payslip record — built
            on QIE Mainnet.
          </p>
        </div>

        {/* Product */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            Product
          </h3>
          <ul className="mt-3 space-y-2 text-sm text-gray-700">
            <li>
              <Link
                href="/employer"
                className="hover:text-brand-600 transition"
              >
                Employer Dashboard
              </Link>
            </li>
            <li>
              <Link
                href="/employee"
                className="hover:text-brand-600 transition"
              >
                Employee Portal
              </Link>
            </li>
            <li>
              <Link
                href="/traction"
                className="hover:text-brand-600 transition"
              >
                Traction
              </Link>
            </li>
          </ul>
          <ul className="mt-3 space-y-2 text-sm text-gray-700">
            <li>
              <Link
                href="/employer"
                className="hover:text-brand-600 transition"
              >
                Employer Dashboard
              </Link>
            </li>
            <li>
              <Link
                href="/employee"
                className="hover:text-brand-600 transition"
              >
                Employee Portal
              </Link>
            </li>
            <li>
              <Link
                href="/traction"
                className="hover:text-brand-600 transition"
              >
                Traction
              </Link>
            </li>
            <li>
              <Link href="/guide" className="hover:text-brand-600 transition">
                Guide
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-brand-600 transition">
                About
              </Link>
            </li>
          </ul>
        </div>

        {/* Resources */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            Resources
          </h3>
          <ul className="mt-3 space-y-2 text-sm text-gray-700">
            <li>
              <a
                href="https://docs.qie.digital"
                target="_blank"
                rel="noreferrer"
                className="hover:text-brand-600 transition"
              >
                QIE Docs
              </a>
            </li>
            <li>
              <a
                href="https://mainnet.qie.digital"
                target="_blank"
                rel="noreferrer"
                className="hover:text-brand-600 transition"
              >
                QIE Explorer
              </a>
            </li>
            <li>
              <a
                href="https://qie.digital"
                target="_blank"
                rel="noreferrer"
                className="hover:text-brand-600 transition"
              >
                QIE Website
              </a>
            </li>
          </ul>
          <ul className="mt-3 space-y-2 text-sm text-gray-700">
            <li>
              <Link href="/guide" className="hover:text-brand-600 transition">
                Guide
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-brand-600 transition">
                About
              </Link>
            </li>
            <li>
              <a
                href="https://docs.qie.digital"
                target="_blank"
                rel="noreferrer"
                className="hover:text-brand-600 transition"
              >
                QIE Docs
              </a>
            </li>
            <li>
              <a
                href="https://mainnet.qie.digital"
                target="_blank"
                rel="noreferrer"
                className="hover:text-brand-600 transition"
              >
                QIE Explorer
              </a>
            </li>
            <li>
              <a
                href="https://qie.digital"
                target="_blank"
                rel="noreferrer"
                className="hover:text-brand-600 transition"
              >
                QIE Website
              </a>
            </li>
          </ul>
        </div>

        {/* Contracts */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            Mainnet Contracts
          </h3>
          <ul className="mt-3 space-y-2 text-xs font-mono text-gray-700">
            <li className="truncate">
              <a
                href="https://mainnet.qie.digital/address/0x54488E64f7652C4F5fB29326eE4FDDa6DB8a259e"
                target="_blank"
                rel="noreferrer"
                className="hover:text-brand-600 transition"
                title="GidstemPayroll"
              >
                Payroll: 0x5448…9e
              </a>
            </li>
            <li className="truncate">
              <a
                href="https://mainnet.qie.digital/address/0x70617fa7Ebdac07DC978f105A97980a0244c4862"
                target="_blank"
                rel="noreferrer"
                className="hover:text-brand-600 transition"
                title="GidstemPayslip"
              >
                Payslip: 0x7061…62
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-gray-200">
        <div className="mx-auto max-w-6xl px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-2 text-xs text-gray-500">
          <p>© 2026 Gidstem. MIT licensed.</p>
          <p>
            Built on{" "}
            <a
              href="https://qie.digital"
              target="_blank"
              rel="noreferrer"
              className="text-brand-600 hover:underline"
            >
              QIE Mainnet
            </a>
            .
          </p>
        </div>
      </div>
    </footer>
  );
}
