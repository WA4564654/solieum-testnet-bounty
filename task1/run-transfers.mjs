import {
  Connection,
  Keypair,
  LAMPORTS_PER_SOL,
  PublicKey,
  SystemProgram,
  Transaction,
} from "@solana/web3.js";
import fs from "node:fs";
import path from "node:path";

const RPC_URL = "https://rpc.testnet.solieum.com/solana";
const COMMITMENT = "processed";
const EXPLORER_BASE = "https://explorer.testnet.solieum.com";

const walletPath = path.resolve(process.cwd(), ".wallet.json");
if (!fs.existsSync(walletPath)) {
  console.error("Missing .wallet.json. Run `node setup-wallet.mjs` first and fund the sender via faucet.");
  process.exit(1);
}

const walletData = JSON.parse(fs.readFileSync(walletPath, "utf8"));
const sender = Keypair.fromSecretKey(Uint8Array.from(walletData.senderSecretKey));
const recipient = new PublicKey(walletData.recipientPublicKey);

const connection = new Connection(RPC_URL, COMMITMENT);

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function waitForProcessedStatus(signature, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const res = await connection.getSignatureStatuses([signature], {
      searchTransactionHistory: true,
    });
    const status = res?.value?.[0];
    if (status) {
      return { status, elapsedMs: Date.now() - start };
    }
    await sleep(300);
  }
  return { status: null, elapsedMs: Date.now() - start };
}

async function main() {
  const report = {
    rpc: RPC_URL,
    commitment: COMMITMENT,
    timestamp: new Date().toISOString(),
    sender: sender.publicKey.toBase58(),
    recipient: recipient.toBase58(),
    transfers: [],
    failedTransactionTest: null,
    getTransactionProbe: null,
  };

  console.log(`=== Solieum Testnet Transfer Script ===`);
  console.log(`RPC:        ${RPC_URL} (commitment: ${COMMITMENT})`);
  console.log(`Sender:     ${report.sender}`);
  console.log(`Recipient:  ${report.recipient}\n`);

  const initialSenderBal = await connection.getBalance(sender.publicKey, COMMITMENT);
  const initialRecipientBal = await connection.getBalance(recipient, COMMITMENT);
  report.initialBalances = {
    senderLamports: initialSenderBal,
    senderSol: initialSenderBal / LAMPORTS_PER_SOL,
    recipientLamports: initialRecipientBal,
    recipientSol: initialRecipientBal / LAMPORTS_PER_SOL,
  };
  console.log(`Initial Sender Balance:    ${initialSenderBal / LAMPORTS_PER_SOL} SOL (${initialSenderBal} lamports)`);
  console.log(`Initial Recipient Balance: ${initialRecipientBal / LAMPORTS_PER_SOL} SOL (${initialRecipientBal} lamports)\n`);

  if (initialSenderBal === 0) {
    console.error("Sender balance is 0. Please claim test SOL at https://faucet.solieum.com/testnet/ first.");
    process.exit(1);
  }

  // 1. Send 3 test transfers and measure latency
  const amountsLamports = [1_000_000, 1_500_000, 2_000_000]; // 0.001, 0.0015, 0.002 SOL
  for (let i = 0; i < amountsLamports.length; i++) {
    const lamports = amountsLamports[i];
    const t0 = Date.now();
    const { blockhash } = await connection.getLatestBlockhash(COMMITMENT);
    const tx = new Transaction({
      feePayer: sender.publicKey,
      recentBlockhash: blockhash,
    }).add(
      SystemProgram.transfer({
        fromPubkey: sender.publicKey,
        toPubkey: recipient,
        lamports,
      })
    );
    tx.sign(sender);

    const tSend = Date.now();
    const signature = await connection.sendRawTransaction(tx.serialize(), {
      skipPreflight: false,
      preflightCommitment: COMMITMENT,
    });
    const sendMs = Date.now() - tSend;

    const { status, elapsedMs: statusMs } = await waitForProcessedStatus(signature);
    const totalMs = Date.now() - t0;

    const entry = {
      index: i + 1,
      amountLamports: lamports,
      amountSol: lamports / LAMPORTS_PER_SOL,
      signature,
      sendRawTransactionMs: sendMs,
      getSignatureStatusesMs: statusMs,
      totalMs,
      slot: status?.slot ?? null,
      confirmationStatus: status?.confirmationStatus ?? null,
      err: status?.err ?? null,
      txExplorerUrl: `${EXPLORER_BASE}/tx/${signature}`,
      blockExplorerUrl: status?.slot ? `${EXPLORER_BASE}/block/${status.slot}` : null,
    };
    report.transfers.push(entry);

    console.log(`[Transfer #${i + 1}] ${entry.amountSol} SOL`);
    console.log(`  Signature:  ${signature}`);
    console.log(`  Slot:       ${entry.slot}`);
    console.log(`  Status:     ${entry.confirmationStatus} (err: ${JSON.stringify(entry.err)})`);
    console.log(`  Latency:    send=${sendMs}ms, status=${statusMs}ms, total=${totalMs}ms`);
    console.log(`  Explorer:   ${entry.blockExplorerUrl || entry.txExplorerUrl}\n`);
  }

  // 2. Read back balances to verify state transition
  const afterTransfersSenderBal = await connection.getBalance(sender.publicKey, COMMITMENT);
  const afterTransfersRecipientBal = await connection.getBalance(recipient, COMMITMENT);
  report.afterTransfersBalances = {
    senderLamports: afterTransfersSenderBal,
    senderSol: afterTransfersSenderBal / LAMPORTS_PER_SOL,
    recipientLamports: afterTransfersRecipientBal,
    recipientSol: afterTransfersRecipientBal / LAMPORTS_PER_SOL,
    recipientDeltaLamports: afterTransfersRecipientBal - initialRecipientBal,
  };
  console.log(`Post-Transfer Sender Balance:    ${afterTransfersSenderBal / LAMPORTS_PER_SOL} SOL (${afterTransfersSenderBal} lamports)`);
  console.log(`Post-Transfer Recipient Balance: ${afterTransfersRecipientBal / LAMPORTS_PER_SOL} SOL (+${(afterTransfersRecipientBal - initialRecipientBal) / LAMPORTS_PER_SOL} SOL)\n`);

  // Probe getTransaction (documented as unsupported on Solieum testnet) for friction report evidence
  try {
    const firstSig = report.transfers[0].signature;
    const txRes = await connection.getTransaction(firstSig, { commitment: "confirmed", maxSupportedTransactionVersion: 0 });
    report.getTransactionProbe = { supported: true, result: txRes ? "returned object" : null };
  } catch (err) {
    report.getTransactionProbe = { supported: false, error: err?.message || String(err) };
    console.log(`[Probe getTransaction] As expected, error returned: ${report.getTransactionProbe.error}\n`);
  }

  // 3. Intentionally send 1 failing transaction (insufficient funds: 100 SOL) to verify rejection & zero fee deduction
  console.log(`=== Failing Transaction Test (Zero-Fee Rejection) ===`);
  const balBeforeFail = await connection.getBalance(sender.publicKey, COMMITMENT);
  const failStart = Date.now();
  try {
    const { blockhash } = await connection.getLatestBlockhash(COMMITMENT);
    const badTx = new Transaction({
      feePayer: sender.publicKey,
      recentBlockhash: blockhash,
    }).add(
      SystemProgram.transfer({
        fromPubkey: sender.publicKey,
        toPubkey: recipient,
        lamports: 100 * LAMPORTS_PER_SOL, // Way above the 0.1 SOL faucet balance
      })
    );
    badTx.sign(sender);
    const badSig = await connection.sendRawTransaction(badTx.serialize(), {
      skipPreflight: false,
      preflightCommitment: COMMITMENT,
    });
    report.failedTransactionTest = {
      rejected: false,
      unexpectedSignature: badSig,
      elapsedMs: Date.now() - failStart,
    };
    console.log("Unexpectedly accepted failing tx:", badSig);
  } catch (err) {
    const elapsedMs = Date.now() - failStart;
    await sleep(1000);
    const balAfterFail = await connection.getBalance(sender.publicKey, COMMITMENT);
    report.failedTransactionTest = {
      rejected: true,
      elapsedMs,
      errorName: err?.name,
      errorMessage: err?.message,
      logs: err?.logs || null,
      balanceBeforeLamports: balBeforeFail,
      balanceAfterLamports: balAfterFail,
      feeChargedLamports: balBeforeFail - balAfterFail,
    };
    console.log(`Rejected in ${elapsedMs}ms!`);
    console.log(`  Error: ${err?.message}`);
    if (err?.logs) {
      console.log(`  Logs:  ${JSON.stringify(err.logs)}`);
    }
    console.log(`  Sender balance before: ${balBeforeFail} lamports`);
    console.log(`  Sender balance after:  ${balAfterFail} lamports (fee charged: ${balBeforeFail - balAfterFail} lamports)\n`);
  }

  const outPath = path.resolve(process.cwd(), "run-output.json");
  fs.writeFileSync(outPath, JSON.stringify(report, null, 2));
  console.log(`Saved full run report to ${outPath}`);
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
