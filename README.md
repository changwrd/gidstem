<div align="center">

# Gidstem

**Streaming payroll with a portable, verifiable payslip record.**

Built on [QIE Mainnet](https://qie.digital) · QIE Hackathon 3.0 submission

[Live App](https://gidstem.vercel.app) · [Contracts](#mainnet-deployments) · [Demo Video](https://youtu.be/hQ1HpUujuus?si=3oyBWFU-82b5rWBd)
![QIE Mainnet](https://img.shields.io/badge/QIE-Mainnet%201990-ff2d87)
![QIE Wallet](https://img.shields.io/badge/QIE%20Wallet-integrated-ff2d87)
![QUSDC](https://img.shields.io/badge/QUSDC-stablecoin%20rail-10b981)
![QIE ID](https://img.shields.io/badge/QIE%20ID-optional%20tag-7c3aed)
![Next.js 15](https://img.shields.io/badge/Next.js-15-000000?logo=nextdotjs)
![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178c6?logo=typescript&logoColor=white)
![Tailwind v4](https://img.shields.io/badge/Tailwind-v4-38BDF8?logo=tailwindcss&logoColor=white)
![Solidity 0.8.34](https://img.shields.io/badge/Solidity-0.8.34-363636?logo=solidity&logoColor=white)
![Hardhat 3](https://img.shields.io/badge/Hardhat-3-fff100?logo=ethereum&logoColor=black)
![License: MIT](https://img.shields.io/badge/license-MIT-2f3fd0)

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

## Architecture

```mermaid
flowchart LR
    Employer["Employer<br/>(QIE Wallet)"] -- "approve(QUSDC)" --> Payroll["GidstemPayroll<br/>(verified on mainnet)"]
    Employer -- "createStream(employee, rate)" --> Payroll
    Payroll -- "escrow QUSDC" --> QUSDC["QUSDC<br/>stablecoin rail"]

    Employee["Employee<br/>(QIE Wallet)"] -- "withdraw()" --> Payroll
    Payroll -- "net (99.5%)" --> Employee
    Payroll -- "fee (0.5%)" --> Treasury["Treasury"]

    Payroll -- "accrues per second" --> Accrual["Live accrual<br/>(on-chain)"]

    Payroll -- "issuePayslip(hash)" --> Payslip["GidstemPayslip<br/>(verified on mainnet)"]
    Payslip -- "keccak256(amount, period, salt)" --> Hash["Hash-only record<br/>(amount private)"]
    Payslip -. "optional hasQieName" .-> QIEID["QIE ID<br/>(.qie name tag)"]

    classDef verified fill:#fff1f5,stroke:#f43f5e,stroke-width:2px,color:#881337
    classDef external fill:#f3f4f6,stroke:#9ca3af,color:#374151
    classDef hash fill:#ecfdf5,stroke:#10b981,stroke-width:2px,color:#065f46
    class Payroll,Payslip verified
    class Employer,Employee,QUSDC,Treasury,QIEID external
    class Hash,Accrual hash
```

## User journey

```mermaid
graph TD
    A[Connect Wallet<br/>QIE Mainnet] --> B{Has QUSDC?}
    B -- No --> C[Get QUSDC<br/>via QIEDEX]
    B -- Yes --> D{Role?}
    C --> D
    D -- Employer --> E[Employer Dashboard]
    D -- Employee --> F[Employee Portal]

    E --> G[Fill stream form<br/>employee, salary, duration]
    G --> H[Approve QUSDC]
    H --> I[createStream on mainnet]
    I --> J[Stream accrues per-second]
    J --> K[Issue payslip<br/>hash committed on-chain]

    F --> L[View streams<br/>+ live accrual]
    L --> M[Click Withdraw]
    M --> N[withdraw() on mainnet]
    N --> O[Net QUSDC lands<br/>in wallet]
    O --> P[View payslip record<br/>hash public, amount private]

    J -. "employer closes stream" .-> Q[closeStream<br/>refund + pending payout]
    K --> R[Public /traction<br/>metrics update]
    P --> R

    R --> S[Done]

    classDef mainnet fill:#fff1f5,stroke:#f43f5e,stroke-width:2px,color:#881337
    classDef wallet fill:#f3f4f6,stroke:#9ca3af,color:#374151
    class I,N,K,Q mainnet
    class A,C,D wallet
```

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

## Demo video
[![Watch the demo](https://img.youtube.com/vi/hQ1HpUujuus/hqdefault.jpg)](https://youtu.be/hQ1HpUujuus)  

_(Streaming payroll with a portable, verifiable payslip record on QIE Mainnet.)_
