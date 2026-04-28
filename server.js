import express from 'express';
import fetch from 'node-fetch';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
dotenv.config();

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = 3001;

app.use(express.static(__dirname));

app.get('/api/balances/:chain/:address', async (req, res) => {
  try {
    const { chain, address } = req.params;
    const url = `https://api.covalenthq.com/v1/${chain}/address/${address}/balances_v2/?no-spam=true`;
    const response = await fetch(url, {
      headers: { 'Authorization': `Bearer ${process.env.GOLDRUSH_API_KEY}` }
    });
    const data = await response.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: true, error_message: err.message });
  }
});

app.get('/api/transactions/:chain/:address', async (req, res) => {
  try {
    const { chain, address } = req.params;
    if (chain === 'solana-mainnet') {
      return res.json({ data: { items: [] }, error: false });
    }
    const url = `https://api.covalenthq.com/v1/${chain}/address/${address}/transactions_v3/?page-size=5`;
    const response = await fetch(url, {
      headers: { 'Authorization': `Bearer ${process.env.GOLDRUSH_API_KEY}` }
    });
    const data = await response.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: true, error_message: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`\n🐳 WhaleTrack running at http://localhost:${PORT}`);
  console.log(`   Open that link in your browser!\n`);
});
