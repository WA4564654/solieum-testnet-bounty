# Solieum Testnet Bounty Submission

Repository for the [Solieum Testnet Bounty](https://dorahacks.io/hackathon/solieum-testnet-bounty).

> **Status Note (2026-12-31 UTC):** Solieum Testnet (`solieum-testnet-delta`, chain `6666`) and Devnet (`solieum-devnet`, chain `1111`) admission resumed after the team resolved the 2026-12-30 DA feed outage. **Task 1** and **Task 3** are 100% complete with full on-chain / IDE proof. **Task 2** (`solieum_checkin.cradle`) compiles cleanly and Phantom is funded with `10 SEU` on Devnet (`1111`), currently blocked only by Cradle Studio's hosted build worker missing `cargo build-sbf` (see Friction #2 below).

---

## Repository Structure

```text
.
├── task1/
│   ├── package.json
│   ├── setup-wallet.mjs          # Generates local gitignored testnet sender/recipient keypairs
│   ├── run-transfers.mjs         # Sends 3 transfers, measures latency, probes getTransaction, tests zero-fee failed tx
│   └── run-output.json           # Live 2026-12-31 Testnet run output (3 transfers + failed tx proof)
├── task2/
│   ├── solieum_checkin.cradle    # Minimal CradleScript contract compiled cleanly for Solieum Devnet
│   ├── compile-passed.png        # Cradle Studio compile & Deploy panel verification screenshot
│   └── hosted-build-error.png    # Cradle Studio hosted worker missing cargo build-sbf error screenshot
├── task3/
│   ├── open_mint_vulnerable.cradle  # Original USVE vulnerable sample
│   ├── open_mint_fixed.cradle       # Fixed contract (0 USVE findings)
│   └── usve-passed.png              # Cradle Studio screenshot showing security gate passed
└── README.md
```

---

## Task 1: Solieum Testnet Transfer Script (`@solana/web3.js`)

- **RPC:** `https://rpc.testnet.solieum.com/solana` (`commitment: "processed"`)
- **Scripts:** [task1/setup-wallet.mjs](task1/setup-wallet.mjs), [task1/run-transfers.mjs](task1/run-transfers.mjs)
- **Generated Test Wallets:**
  - Sender: `4E4Ke897rDjsEkkquDYVwgQZ9SnSKDZ56Yc9roUsHsoa`
  - Recipient: `EFSDhuNjUM6NTCcHARFfsPkqXYEPTwyri6ptPTYQihzH`
- **RPC Read Probes (2026-12-30 10:32 UTC):**
  - `getVersion` → `{"solana-core":"1.18.26","solieum-node":"0.1.0"}`
  - `getSlot` (`processed`) → `1302`
  - `getLatestBlockhash` (`processed`) → `EWquCaUfLkUURwqGhWBvDn5gYKo7tjkMprESfW8bkr8C` (`lastValidBlockHeight: 1452`)
- **Faucet Funding (2026-12-31 01:24 UTC):**
  - Claimed `0.1 SOL` via `https://faucet.solieum.com/testnet/`
  - Faucet tx: [`3oMdbaN...jxyv4m1`](https://explorer.testnet.solieum.com/tx/3oMdbaNdYC8oFKerMkeemzuBFgwwgr1zwi8u7G34UFQoahraNAfeYQkUawQK8ewCDv7FYNGW8UeSxn6pPjxyv4m1)
- **Live On-Chain Transfers & Solana Settlement Evidence (`2026-12-31T01:24:46Z`, full log in [task1/run-output.json](task1/run-output.json)):**

| # | Amount | Send / Status / Total Latency | Solieum Block | Solieum Tx | Solana Settlement (Devnet L1) |
| --- | --- | --- | --- | --- | --- |
| 1 | `0.001 SOL` | `371ms` / `364ms` / **`1108ms`** | [#1307](https://explorer.testnet.solieum.com/block/1307) | [`4KQHBdk...jcot2HG`](https://explorer.testnet.solieum.com/tx/4KQHBdk5bWyF9MXsj1wpLw59QiDyEEKLvcMFzGYKK2zhEcock3ooKTVzXSoiEhQnqDhz9CLBc6dvs6VSPjcot2HG) | [Solana Explorer](https://explorer.solana.com/tx/3Dc5dWPXaxqHEtxYh35UM29E4pBfvjVQaLG95NHUhEFPUpjobepoDoZasxzKGSNxMKfxf8RuFxGnxpSqeXKhT1Yu?cluster=devnet) · [Solscan](https://solscan.io/tx/3Dc5dWPXaxqHEtxYh35UM29E4pBfvjVQaLG95NHUhEFPUpjobepoDoZasxzKGSNxMKfxf8RuFxGnxpSqeXKhT1Yu?cluster=devnet) |
| 2 | `0.0015 SOL` | `380ms` / `352ms` / **`1097ms`** | [#1308](https://explorer.testnet.solieum.com/block/1308) | [`4gEWLEZ...X7RxMkZ`](https://explorer.testnet.solieum.com/tx/4gEWLEZ2zVsQEoJXDqMdEyzPcRNt6Ky33W5xqqnA5vGwmDHbxET2pyx5RsJ77PcYjLCNupG1qhboGnepbX7RxMkZ) | [Solana Explorer](https://explorer.solana.com/tx/3gpEmNwcG376vThzRmPiBCaSNfL337wkBna7MKYNwZL6zMBwNqgzHuruv3kYKhE7sCfn2FeJWMrjpa9f5iEUMqYB?cluster=devnet) · [Solscan](https://solscan.io/tx/3gpEmNwcG376vThzRmPiBCaSNfL337wkBna7MKYNwZL6zMBwNqgzHuruv3kYKhE7sCfn2FeJWMrjpa9f5iEUMqYB?cluster=devnet) |
| 3 | `0.002 SOL` | `379ms` / `352ms` / **`1134ms`** | [#1309](https://explorer.testnet.solieum.com/block/1309) | [`38rfNUA...UFaNnSq`](https://explorer.testnet.solieum.com/tx/38rfNUACp8SbKVSV3dsRb66jEb7ywL5JhGBmZFSBbRgayavmsso3CMog5ysXiHK7yjiiQ2nbdA6TMSviTUFaNnSq) | [Solana Explorer](https://explorer.solana.com/tx/W2xwEDxKgJBn4Ba4t25J8NaCoGhgzEy2YaSnywxHwYqfzCHxixi17gx4whfi7s7wumsvrftmDDhwW5wPS9ni3Um?cluster=devnet) · [Solscan](https://solscan.io/tx/W2xwEDxKgJBn4Ba4t25J8NaCoGhgzEy2YaSnywxHwYqfzCHxixi17gx4whfi7s7wumsvrftmDDhwW5wPS9ni3Um?cluster=devnet) |

- **State Readback (`getBalance` + `getSignatureStatuses`):**
  - Sender: `0.100000 SOL` → `0.095485 SOL` (`-0.0045 SOL` transferred, `-0.000015 SOL` = `5,000 lamports × 3` sequencer fees)
  - Recipient: `0 SOL` → `0.0045 SOL` (`+4,500,000 lamports`)
  - `getTransaction` probe confirmed unsupported as documented: `403 Forbidden: method not available through this endpoint: getTransaction (not a method this endpoint forwards)`
- **Zero-Fee Failed Transaction Test (`100 SOL` transfer with `0.095485 SOL` balance):**
  - Rejected in **`745ms`** with program logs:
    ```text
    Program 11111111111111111111111111111111 invoke [1]
    Transfer: insufficient lamports 95480000, need 100000000000
    Program 11111111111111111111111111111111 failed: custom program error: 0x1
    ```
  - Sender balance before vs. after: `95,485,000` → `95,485,000` lamports (**`0 lamports` fee charged**).

---

## Task 2: Minimal CradleScript Contract (`SolieumCheckIn`)

- **Source:** [task2/solieum_checkin.cradle](task2/solieum_checkin.cradle)
- **What it does:** Tracks global `totalCheckIns` and per-address `userCheckIns` via `checkIn()`, emits `CheckedIn` / `Reset` signals, protects `resetTotal()` with `ensure(sender == owner, NotOwner)`, and exposes `getTotal()` / `getUserCount(who)` read actions.
- **Cradle Studio Compile Output:**
  ```text
  $ compile solieum_checkin.cradle [solc default]
  compiled with v0.8.35+commit.47b9dedd — 0 finding(s), 11 ABI, 1777 bytes
  ```
- **Deploy & 3 Test Transactions on Solieum Devnet (Chain `1111`):**
  - Phantom wallet (`7YUA4xd6MzzdbJQDTcdrY8BdttqDYYH4jxCp1cikAVqm`) connected and funded with `10 SEU` via Devnet faucet ([`4Q4tpBd...SDP8wn3`](https://explorer.solieum.com/tx/4Q4tpBdzrrXEXRrYHSZncAov4JFNWwRBfmbAXVhQzB6R8dCkYkhfDFM9naMP5pT9rEq5z3X8MrgVgRUHBSDP8wn3)).
  - *Currently blocked by Cradle Studio's hosted build worker missing `cargo build-sbf` (see Friction #2 and [task2/hosted-build-error.png](task2/hosted-build-error.png)).*

---

## Task 3: Fixing a Vulnerable USVE Sample (`open_mint.cradle`)

- **Original sample:** [task3/open_mint_vulnerable.cradle](task3/open_mint_vulnerable.cradle)
- **Fixed contract:** [task3/open_mint_fixed.cradle](task3/open_mint_fixed.cradle)
- **Verification screenshot:** [task3/usve-passed.png](task3/usve-passed.png)

### How the original contract gets exploited
In `open_mint.cradle`, the `mint(to: address, amount: u64)` action adds `amount` to `balances[to]` and `totalSupply` without checking who called it. Even though the contract stores `owner: address protected = sender;`, `mint` never verifies `sender == owner`. Any external account can call `mint(attacker, 1_000_000_000)` repeatedly to print unlimited tokens for themselves and inflate supply to `u64::MAX`.

When compiled in Cradle Studio, USVE flags it:
```text
// ⚠ USVE SECURITY — 1 finding(s); fix before deploy (this note returns on every compile):
//   • USVE-MAPAUTH-001 [warning]: [AccessControl] writes a mapping at a caller-supplied key with no authorization — anyone may modify others' entries (mint)
$ compile open_mint.cradle [solc default]
compiled with v0.8.35+commit.47b9dedd — 3 finding(s), 6 ABI, 1355 bytes
```

### Why the fix works
After forking `open_mint.cradle` to `my-open_mint.cradle`, I added:
1. `ensure(sender == owner, NotOwner);` — blocks any caller other than the deployer (`owner`) before touching `balances` or `totalSupply`.
2. `ensure(amount > 0, InvalidInput);` — prevents no-op zero-value mints.
3. `signal Minted(to, amount, newTotalSupply);` and `read action getTotalSupply() -> u64` — preserves all original functionality (`mint` and `balanceOf`) while making mints observable on-chain.

Re-compiling in Cradle Studio clears the USVE gate completely:
```text
✓ security gate passed (0 advisory)
one source → ⟠ EVM (1759 B bytecode) · ◎ Solana (9244 B program)
$ compile my-open_mint.cradle [solc default]
compiled with v0.8.35+commit.47b9dedd — 0 finding(s), 10 ABI, 1759 bytes
```

---

## Task 4: Friction & Bug Report (Observed Live)

### 1. [Blocker / P0 — Resolved 2026-12-31] Both Testnet (6666) and Devnet (1111) transaction admission paused due to local DA feed 503
- **When:** Observed 2026-12-30 ~10:31 UTC (fault started at `06:38:08 UTC` on Testnet and `06:39:09 UTC` on Devnet). Reported to `support@solieum.com` and resolved by the team on 2026-12-31.
- **Repro steps:**
  1. Open `https://faucet.solieum.com/testnet/` (or `https://faucet.solieum.com/`).
  2. Paste any valid Solana address (e.g., `4E4Ke897rDjsEkkquDYVwgQZ9SnSKDZ56Yc9roUsHsoa`) and click `Get 0.1 SOL` / `Get 10 SEU`.
- **Actual result:**
  - Testnet (`solieum-testnet-delta`, slot frozen at `1,302`):
    ```text
    the node refused the drip: Transaction refused at admission: paused: the DA feed could not be read (2633 refused reading(s) in a row since 2026-12-30 06:38:08 UTC; the last: http://127.0.0.1:8920: AccountNotFound: pubkey=EdSCxaAEzeKycYecLBwTih7uTh2pVRAXkg8qvqDuTXJB: HTTP status server error (503 Service Unavailable) for url (
    ```
  - Devnet (`solieum-devnet`, slot frozen at `3,112`):
    ```text
    the node refused the drip: Transaction refused at admission: paused: the DA feed could not be read (2670 refused reading(s) in a row since 2026-12-30 06:39:09 UTC; the last: http://127.0.0.1:8920: AccountNotFound: pubkey=DKEJVsk4sdGAteoqtejJ4nUKwbgNtVQyuwMgt3QxzfdE: HTTP status server error (503 Service Unavailable) for url (
    ```
- **Two extra UX/security bugs in this error:**
  - The faucet exposes internal infrastructure details (`http://127.0.0.1:8920` and internal pubkeys) directly to end users.
  - The error message is hard-truncated mid-sentence at `for url (`.
  - Meanwhile, read-only RPCs (`getVersion`, `getSlot`, `getLatestBlockhash`) still return 200 OK with frozen slot numbers, and the Explorer header gives no banner or status indicator that admission is paused.

### 2. [Blocker / P0] Cradle Studio hosted build worker is missing `cargo build-sbf` (blocks in-browser Solieum Devnet deploy)
- **When:** Observed 2026-12-31 ~01:28 UTC on `https://cradle.solvelang.com/` (screenshot: [task2/hosted-build-error.png](task2/hosted-build-error.png)).
- **Repro steps:**
  1. Compile any CradleScript file (e.g., `solieum_checkin.cradle`) targeting `◆ Solieum Devnet (1111)`.
  2. Connect Phantom wallet (funded with `10 SEU` on Solieum Devnet).
  3. Click `🚀 Build & put on Solieum` (or `🔨 Build (cargo build-sbf)`).
- **Actual result:**
  ```text
  ✗ build failed: build service: this worker has no Solana build toolchain (cargo build-sbf). Build the Docker image (see Dockerfile) which installs it. — or choose an already built .so above
  ```
- **Impact:** The bounty Task 2 workflow specifically asks developers to write, build, and deploy a `.cradle` contract directly in the web IDE (`cradle.solvelang.com`) using Phantom. Without `cargo build-sbf` installed on the hosted build worker, browser-only users cannot deploy unless they install the full Solana/Agave Rust toolchain locally and manually upload a compiled `.so`.

### 3. [Medium] `open_mint.cradle` comments reference `require(caller == owner, ...)` instead of actual CradleScript syntax `ensure(sender == owner, ...)`
- **Where:** `open_mint.cradle` lines 4 and 21 in `https://cradle.solvelang.com/`.
- **Details:** The inline comment says:
  `// VULNERABLE: no require(caller == owner, NotOwner) — anyone can mint to anyone.`
  However, CradleScript uses `ensure(sender == owner, NotOwner);` (as seen in `counter.cradle`). A developer following the sample comment literally hits a syntax mismatch.

### 4. [Low / UI Bug] Cradle Studio Compiler sidebar shows stale filename after "Fork to edit"
- **Repro steps:**
  1. Open a read-only sample (`open_mint.cradle`) and compile it.
  2. Click `⑂ Fork to edit` (creates and switches editor tab to `my-open_mint.cradle`).
  3. Open the left `Compiler` panel and click `▶ Compile`.
- **Actual result:** The terminal correctly compiles `my-open_mint.cradle`, but the Compiler panel header and button still say `Active file: open_mint.cradle` and `▶ Compile open_mint.cradle (→ Solana)`.

### 5. [Low / Docs] `@solana/web3.js` default npm version is now v3.x
- **Repro:** Running `npm install @solana/web3.js` installs `^3.2.1`, which breaks classic v1 examples (`Keypair.generate().publicKey.toBase58()` throws `TypeError: Cannot read properties of undefined`).
- **Fix / Suggestion:** Pin `@solana/web3.js@1` in the bounty docs/quickstart so newcomers don't hit an immediate v1-vs-v3 mismatch.

### 6. [Minor / UI] Devnet Explorer still labels Testnet 6666 as `(planned)`
- On `https://explorer.solieum.com/` (Chain ID card), it displays `testnet reserved: 6666 (planned)` even though `solieum-testnet-delta` (chain `6666`) is already live at `https://explorer.testnet.solieum.com/`.
