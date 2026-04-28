<<<<<<< HEAD
# 🐳 Whale Copy Trader
> Powered by GoldRush API — watch whale wallets and copy their trades

## Setup (5 minutes)

### Step 1 — Install dependencies
Open your terminal (Git Bash) inside this folder and run:
```
npm install
```

### Step 2 — Add your API key
Open the `.env` file and replace `your_api_key_here` with your real GoldRush API key:
```
GOLDRUSH_API_KEY=cqt_rQ...your_key_here
```
Get a free key at: https://goldrush.dev

### Step 3 — Add whale wallets to watch
Open `index.js` and find this section at the top:
```js
const WHALE_WALLETS = [
  "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045", // replace with any wallet
];
```
Replace the addresses with wallets you want to track.
Find whale wallets on: https://etherscan.io (look for large holders of any token)

### Step 4 — Run it
```
npm start
```

## What it does
- Shows top 10 token holdings of each whale wallet
- Shows their last 5 transactions
- Alerts you when NEW activity is detected
- Gives you a copy trade signal based on their largest position
- Refreshes automatically every 30 seconds

## Changing the blockchain
In `index.js` change this line:
```js
const CHAIN = "eth-mainnet"; // Ethereum
```
To any of these:
- `"matic-mainnet"` — Polygon
- `"bsc-mainnet"` — BNB Chain  
- `"base-mainnet"` — Base
- `"solana-mainnet"` — Solana

## ⚠️ Disclaimer
This is for educational purposes only. Always do your own research before trading.
=======
# whale-tracker
>>>>>>> 3c6ccc7c1fc7d3b66d03e22dc96b171cd1cfbef4
