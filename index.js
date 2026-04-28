import { GoldRushClient } from "@covalenthq/client-sdk";
import chalk from "chalk";
import dotenv from "dotenv";
dotenv.config();

// ─────────────────────────────────────────────
//  CONFIG — paste any whale wallet address here
// ─────────────────────────────────────────────
const WHALE_WALLETS = [
  "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045", // vitalik.eth (example)
  "0x47ac0Fb4F2D84898e4D9E7b4DaB3C24507a6D503", // Binance whale (example)
];

const CHAIN = "eth-mainnet"; // change to "matic-mainnet", "bsc-mainnet" etc
const CHECK_INTERVAL_MS = 30000; // check every 30 seconds

// ─────────────────────────────────────────────
const client = new GoldRushClient(process.env.GOLDRUSH_API_KEY);

// store last seen tx hash per wallet to detect new activity
const lastSeenTx = {};

// ─────────────────────────────────────────────
//  DISPLAY HELPERS
// ─────────────────────────────────────────────
function printHeader() {
  console.clear();
  console.log(chalk.yellow("═══════════════════════════════════════════════"));
  console.log(chalk.yellow("        🐳  WHALE COPY TRADER  🐳              "));
  console.log(chalk.yellow("     Powered by GoldRush API (goldrush.dev)    "));
  console.log(chalk.yellow("═══════════════════════════════════════════════"));
  console.log();
}

function printWalletHeader(address) {
  const short = `${address.slice(0, 6)}...${address.slice(-4)}`;
  console.log(chalk.cyan(`\n👛 Watching wallet: ${short}`));
  console.log(chalk.gray("─────────────────────────────────────────────"));
}

function formatUSD(value) {
  if (!value) return "$0.00";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

function formatDate(dateStr) {
  if (!dateStr) return "Unknown";
  return new Date(dateStr).toLocaleString();
}

// ─────────────────────────────────────────────
//  FETCH TOKEN BALANCES (what the whale holds)
// ─────────────────────────────────────────────
async function fetchWalletBalances(address) {
  try {
    const resp = await client.BalanceService.getTokenBalancesForWalletAddress(
      CHAIN,
      address
    );

    if (!resp.data?.items?.length) return [];

    // filter out dust (tokens worth less than $1)
    return resp.data.items
      .filter((t) => t.quote && t.quote > 1)
      .sort((a, b) => (b.quote || 0) - (a.quote || 0))
      .slice(0, 10); // top 10 holdings
  } catch (err) {
    console.log(chalk.red(`  ⚠️  Could not fetch balances: ${err.message}`));
    return [];
  }
}

// ─────────────────────────────────────────────
//  FETCH RECENT TRANSACTIONS (what they traded)
// ─────────────────────────────────────────────
async function fetchRecentTransactions(address) {
  try {
    const resp =
      await client.TransactionService.getRecentTransactionsForAddress({
        chainName: CHAIN,
        walletAddress: address,
      });

    if (!resp.data?.items?.length) return [];
    return resp.data.items.slice(0, 5); // last 5 txs
  } catch (err) {
    console.log(chalk.red(`  ⚠️  Could not fetch transactions: ${err.message}`));
    return [];
  }
}

// ─────────────────────────────────────────────
//  ANALYZE & PRINT WHALE ACTIVITY
// ─────────────────────────────────────────────
async function analyzeWhale(address) {
  printWalletHeader(address);

  // --- Portfolio ---
  console.log(chalk.white("📊 Top Holdings:"));
  const balances = await fetchWalletBalances(address);

  if (balances.length === 0) {
    console.log(chalk.gray("  No significant holdings found."));
  } else {
    balances.forEach((token, i) => {
      const name = token.contract_ticker_symbol || "UNKNOWN";
      const value = formatUSD(token.quote);
      const qty = token.balance
        ? (
            Number(token.balance) /
            Math.pow(10, token.contract_decimals || 18)
          ).toFixed(4)
        : "?";
      console.log(
        chalk.white(`  ${i + 1}. ${chalk.green(name.padEnd(10))} `) +
          chalk.yellow(`${qty.padStart(15)} `) +
          chalk.magenta(`≈ ${value}`)
      );
    });
  }

  // --- Recent Transactions ---
  console.log(chalk.white("\n⚡ Recent Transactions:"));
  const txs = await fetchRecentTransactions(address);

  if (txs.length === 0) {
    console.log(chalk.gray("  No recent transactions found."));
  } else {
    // check for NEW transactions
    const latestHash = txs[0]?.tx_hash;
    const isNew = lastSeenTx[address] && lastSeenTx[address] !== latestHash;
    if (isNew) {
      console.log(chalk.bgYellow.black("  🚨 NEW ACTIVITY DETECTED! Consider copying this trade."));
    }
    lastSeenTx[address] = latestHash;

    txs.forEach((tx) => {
      const hash = tx.tx_hash
        ? `${tx.tx_hash.slice(0, 10)}...`
        : "unknown";
      const value = formatUSD(tx.value_quote);
      const date = formatDate(tx.block_signed_at);
      const direction =
        tx.from_address?.toLowerCase() === address.toLowerCase()
          ? chalk.red("  ↑ SENT    ")
          : chalk.green("  ↓ RECEIVED");

      console.log(
        `${direction} ${chalk.gray(hash)} ${chalk.yellow(value.padStart(12))} ${chalk.gray(date)}`
      );
    });
  }

  // --- Copy Trade Signal ---
  console.log(chalk.white("\n💡 Copy Trade Signal:"));
  if (balances.length > 0) {
    const top = balances[0];
    const symbol = top.contract_ticker_symbol || "???";
    const value = formatUSD(top.quote);
    console.log(
      chalk.bgGreen.black(
        `  ✅ SIGNAL: This whale's largest position is ${symbol} (${value})`
      )
    );
    console.log(
      chalk.gray(
        `     → Consider researching ${symbol} for your own portfolio.`
      )
    );
  } else {
    console.log(chalk.gray("  Not enough data to generate a signal."));
  }
}

// ─────────────────────────────────────────────
//  MAIN LOOP
// ─────────────────────────────────────────────
async function main() {
  printHeader();
  console.log(chalk.green(`✅ GoldRush API connected`));
  console.log(chalk.green(`👁️  Watching ${WHALE_WALLETS.length} whale wallet(s)`));
  console.log(chalk.green(`🔄 Refreshing every ${CHECK_INTERVAL_MS / 1000}s\n`));

  const run = async () => {
    printHeader();
    for (const wallet of WHALE_WALLETS) {
      await analyzeWhale(wallet);
    }
    console.log(
      chalk.gray(
        `\n⏰ Last updated: ${new Date().toLocaleTimeString()} — refreshing in ${CHECK_INTERVAL_MS / 1000}s...`
      )
    );
  };

  await run();
  setInterval(run, CHECK_INTERVAL_MS);
}

main().catch((err) => {
  console.error(chalk.red("Fatal error:"), err.message);
  process.exit(1);
});
