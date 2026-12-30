# Solieum Testnet Bounty Submission

Repository for the [Solieum Testnet Bounty](https://dorahacks.io/hackathon/solieum-testnet-bounty).

> **Status Note (2026-12-30 UTC):** Both Solieum Testnet (`solieum-testnet-delta`, chain `6666`, stuck at slot `1,302`) and Solieum Devnet (`solieum-devnet`, chain `1111`, stuck at slot `3,112`) are currently rejecting all transactions at admission due to a DA feed outage (`503 Service Unavailable` on `http://127.0.0.1:8920` since `2026-12-30 06:38 UTC`). Task 3 is 100% complete and verified in Cradle Studio; Task 1 script and Task 2 contract are written and compiled cleanly, ready to broadcast on-chain as soon as admission resumes.

---

## Repository Structure

```text
.
├── task1/
│   ├── package.json
│   ├── setup-wallet.mjs          # Generates local gitignored testnet sender/recipient keypairs
│   └── run-transfers.mjs         # Sends 3 transfers, measures latency, probes getTransaction, tests zero-fee failed tx
├── task2/
│   ├── solieum_checkin.cradle    # Minimal CradleScript contract compiled cleanly for Solieum Devnet
│   └── compile-passed.png        # Cradle Studio compile & Deploy panel verification screenshot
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
- **On-chain Transfer & Settlement Evidence:**
  - *Pending Solieum Testnet admission unpause (see Friction #1 below). Once faucet drip succeeds, `node run-transfers.mjs` will populate `run-output.json` with 3 transfer latencies, Explorer block links, Solana Settlement links, and the zero-fee failed tx proof.*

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
  - *Pending Solieum Devnet admission unpause to claim test SEU from `https://faucet.solieum.com/` and broadcast deployment + 3 calls via Phantom.*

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

### 1. [Blocker / P0] Both Testnet (6666) and Devnet (1111) transaction admission paused due to local DA feed 503
- **When:** Observed 2026-12-30 ~10:31 UTC (fault started at `06:38:08 UTC` on Testnet and `06:39:09 UTC` on Devnet).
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

### 2. [Medium] `open_mint.cradle` comments reference `require(caller == owner, ...)` instead of actual CradleScript syntax `ensure(sender == owner, ...)`
- **Where:** `open_mint.cradle` lines 4 and 21 in `https://cradle.solvelang.com/`.
- **Details:** The inline comment says:
  `// VULNERABLE: no require(caller == owner, NotOwner) — anyone can mint to anyone.`
  However, CradleScript uses `ensure(sender == owner, NotOwner);` (as seen in `counter.cradle`). A developer following the sample comment literally hits a syntax mismatch.

### 3. [Low / UI Bug] Cradle Studio Compiler sidebar shows stale filename after "Fork to edit"
- **Repro steps:**
  1. Open a read-only sample (`open_mint.cradle`) and compile it.
  2. Click `⑂ Fork to edit` (creates and switches editor tab to `my-open_mint.cradle`).
  3. Open the left `Compiler` panel and click `▶ Compile`.
- **Actual result:** The terminal correctly compiles `my-open_mint.cradle`, but the Compiler panel header and button still say `Active file: open_mint.cradle` and `▶ Compile open_mint.cradle (→ Solana)`.

### 4. [Low / Docs] `@solana/web3.js` default npm version is now v3.x
- **Repro:** Running `npm install @solana/web3.js` installs `^3.2.1`, which breaks classic v1 examples (`Keypair.generate().publicKey.toBase58()` throws `TypeError: Cannot read properties of undefined`).
- **Fix / Suggestion:** Pin `@solana/web3.js@1` in the bounty docs/quickstart so newcomers don't hit an immediate v1-vs-v3 mismatch.

### 5. [Minor / UI] Devnet Explorer still labels Testnet 6666 as `(planned)`
- On `https://explorer.solieum.com/` (Chain ID card), it displays `testnet reserved: 6666 (planned)` even though `solieum-testnet-delta` (chain `6666`) is already live at `https://explorer.testnet.solieum.com/`.
