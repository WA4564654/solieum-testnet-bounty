import { Keypair } from "@solana/web3.js";
import fs from "node:fs";
import path from "node:path";

const walletPath = path.resolve(process.cwd(), ".wallet.json");

if (fs.existsSync(walletPath)) {
  const existing = JSON.parse(fs.readFileSync(walletPath, "utf8"));
  console.log("Loaded existing testnet wallets:");
  console.log("Sender:   ", existing.senderPublicKey);
  console.log("Recipient:", existing.recipientPublicKey);
} else {
  const sender = Keypair.generate();
  const recipient = Keypair.generate();
  const data = {
    senderPublicKey: sender.publicKey.toBase58(),
    senderSecretKey: Array.from(sender.secretKey),
    recipientPublicKey: recipient.publicKey.toBase58(),
    recipientSecretKey: Array.from(recipient.secretKey),
  };
  fs.writeFileSync(walletPath, JSON.stringify(data, null, 2));
  console.log("Generated new testnet wallets (saved to .wallet.json, gitignored):");
  console.log("Sender:   ", data.senderPublicKey);
  console.log("Recipient:", data.recipientPublicKey);
}
