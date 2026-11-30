<div align="center">

# Gidstem

**Streaming payroll with a portable, verifiable payslip record.**

Built on [QIE Mainnet](https://qie.digital) · QIE Hackathon 3.0 submission

[Live App](https://gidstem.vercel.app) · [Contracts](#mainnet-deployments) · [Demo Video](#demo)

</div>

---

## What is Gidstem?

Gidstem streams QUSDC salaries to employees **per second** and mints a **verifiable on-chain payslip** for every pay cycle.

Employees accrue salary continuously and can withdraw any time. Each pay cycle commits `keccak256(amount, period, salt)` on-chain — so anyone can verify a payslip exists, without exposing the salary amount.

It's payroll that works like a stream, not a batch — with an income record employees actually own.

---

## Why it exists

- **Batch payroll is slow.** Monthly runs, bank delays, manual reconciliation.
- **Remittance is expensive.** Cross-border salary loses 3–7% to fees.
- **Income records aren't portable.** Employees can't prove their earnings across borders or platforms.

Gidstem addresses all three: **streaming accrual** (no batch delay), **QUSDC rail** (low-fee stablecoin), and a **portable payslip record** (employee-owned, verifiable).

---

## How it works

```
Employer                          GidstemPayroll                      Employee
   │                                    │                                 │
   ├── approve(QUSDC, funded) ─────────►│                                 │
   ├── createStream(employee, rate…) ──►│  escrow QUSDC                   │
   │                                    │  accrue per second ─────────────┤
   │                                    │◄── withdraw() ──────────────────┤
   │                                    │  fee (0.5%) → treasury          │
   │                                    │  net → employee                 │
   │                                    │                                 │
   │           GidstemPayslip           │                                 │
   ├── issuePayslip(hash, period) ─────►│  store hash only ───────────────┤
   │                                    │  hasQieName snapshot            │
```

1. **Employer funds a stream** — approve QUSDC, set a rate per second, contract holds the funded amount in escrow.
2. **Employee accrues & withdraws** — salary accrues every second; withdrawal is instant; 0.5% fee supports the protocol.
3. **Payslip committed** — each cycle issues a hash commitment; employees carry a verifiable income record.

---

## QIE ecosystem integration

Gidstem is built natively on QIE infrastructure:

| Component      | Role                                                                  |
| -------------- | --------------------------------------------------------------------- |
| **QIE Wallet** | Primary signing + auth (EIP-1193)                                     |
| **QUSDC**      | Stablecoin salary rail (`0x3F43DA82eC9A4f5285F10FaF1F26EcA7319E5DA5`) |
| **QIE ID**     | Optional `.qie` identity tag (`hasQieName`) — _not KYC_               |

> **Honest framing:** QIE ID is used as a lightweight identity signal only. Holding a `.qie` name is not KYC, and Gidstem never claims otherwise.

---

## Mainnet deployments

Both contracts are verified on [mainnet.qie.digital](https://mainnet.qie.digital).

| Contract           | Address                                                                                                                        |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| **GidstemPayroll** | [`0x54488E64f7652C4F5fB29326eE4FDDa6DB8a259e`](https://mainnet.qie.digital/address/0x54488E64f7652C4F5fB29326eE4FDDa6DB8a259e) |
| **GidstemPayslip** | [`0x70617fa7Ebdac07DC978f105A97980a0244c4862`](https://mainnet.qie.digital/address/0x70617fa7Ebdac07DC978f105A97980a0244c4862) |

**First mainnet stream:** [`0x2e645a815d523b7fb4f35c3ab51eb1f98e05fd5907e2b28f31ced16392d8ddb8`](https://mainnet.qie.digital/tx/0x2e645a815d523b7fb4f35c3ab51eb1f98e05fd5907e2b28f31ced16392d8ddb8)

---

## Architecture

```
gidstem/
├── contracts/                       # Solidity contracts
│   ├── GidstemPayroll.sol           # Streaming accrual, fee, withdrawal
│   ├── GidstemPayslip.sol           # Hash-only payslip attestation
│   └── mocks/                       # Testnet-only mocks (MockQUSDC, MockQieId)
│
├── test/                            # Hardhat test suite
├── scripts/                         # Deploy + e2e scripts
│   ├── deployMainnet.ts
│   ├── deployTestnet.ts
│   └── e2eTestnet.ts
│
├── frontend/                        # Next.js 15 + React 19 + Tailwind v4
│   ├── src/app/
│   │   ├── page.tsx                 # Landing
│   │   ├── employer/page.tsx        # Employer dashboard
│   │   ├── employee/page.tsx        # Employee portal
│   │   ├── traction/page.tsx        # Public traction metrics
│   │   ├── guide/page.tsx           # How-to guide + FAQ
│   │   └── about/page.tsx           # Mission, principles, roadmap
│   ├── src/components/              # Header, Footer, Toast
│   └── src/lib/                     # chain, contracts, wallet, ABIs
│
└── hardhat.config.ts                # QIE Mainnet (1990) + Testnet (1983)
```

### Contract design

**`GidstemPayroll`** — streaming accrual + fee + traction counters

- `createStream(employee, ratePerSecond, startTime, endTime, funded)` — employer funds, contract escrows
- `accrued(streamId)` — gross accrued-but-unwithdrawn at `now`
- `withdraw(streamId)` — employee claims; fee deducted from gross, net sent to employee
- `closeStream(streamId)` — employer refunds unaccrued remainder; pending still paid to employee
- Traction counters: `totalStreamsCreated`, `totalVolumeWithdrawn`, `totalFeesCollected`, `totalEmployers`, `totalEmployees`

**`GidstemPayslip`** — hash-only attestation

- `issuePayslip(employer, employee, period, payslipHash)` — stores `keccak256(amount, period, salt)` only
- `hasQieName` — snapshot of QIE ID ownership at issuance (read via `try/catch`, never blocks)
- Traction counters: `totalPayslipsIssued`, `totalEmployeesWithPayslips`

**Privacy:** amounts never touch the chain. Only the hash. Public verification of a payslip is possible; reading the amount is not.

---

## Quickstart

### Prerequisites

- Node.js ≥ 20
- MetaMask or QIE Wallet
- A QIE Mainnet RPC (default: `https://rpc1mainnet.qie.digital`)

### 1. Contracts

```bash
npm install
npx hardhat build
npx hardhat test                     # 4 passing
```

### 2. Deploy (optional — mainnet is already deployed)

```bash
cp .env.example .env
# fill DEPLOYER_PRIVATE_KEY
npx hardhat run scripts/deployMainnet.ts --network qieMainnet
```

### 3. Frontend

```bash
cd frontend
npm install
cp .env.example .env.local
# fill NEXT_PUBLIC_MAINNET_* vars
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Testing

```bash
npx hardhat test
```

Four tests cover: accrual math, fee deduction, `closeStream` pending payout + refund, `hasQieName` snapshot true/false, and role-based access control.

**End-to-end on testnet** (development only):

```bash
npx hardhat run scripts/e2eTestnet.ts --network qieTestnet
```

---

## Demo

<a id="demo"></a>

- **Live app:** [gidstem.vercel.app](https://gidstem.vercel.app)
- **Walkthrough video:** _[link — to be added at submission]_
- **Verified contracts:** links under [Mainnet deployments](#mainnet-deployments)

Suggested flow for judges:

1. Open `/traction` — live mainnet numbers, no wallet needed
2. Open `/employer` — connect wallet, view stream, issue payslip
3. Open `/employee` — connect as employee, withdraw accrued, view payslip hash

---

## Roadmap

**Shipped (hackathon):**

- Mainnet deployment + verified contracts
- Streaming payroll + hash-only payslips
- Employer dashboard + Employee portal + Traction page
- QIE Wallet + QUSDC + QIE ID integration

**Next 90 days (milestone plan):**

- Recruit 3–5 pilot employers on QIE Mainnet
- Issue payslips across 3 consecutive pay cycles (recurring-user evidence)
- Ship "Employment Passport" view — a portable, shareable income record
- Add QIEDEX integration for fee settlement
- Launch fee-sharing model for early employers

---

## Security

- Contracts are minimal and audited-by-review: no upgradeability, no external calls beyond QUSDC transfers, no owner drain paths.
- `hasQieName` uses `try/catch` — a broken QIE ID never blocks payslip issuance.
- Payslip amounts are never stored on-chain.
- The deployer key controls only `setFeeBps` and `setTreasury`; it cannot move funds held in streams.

Found a vulnerability? Open a private security advisory on GitHub.

---

## License

[MIT](./LICENSE)
