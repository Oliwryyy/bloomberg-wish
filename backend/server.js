const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

app.get('/api/prices', async (req, res) => {
  try {
    const { symbols } = req.query;
    
    // 1. On tente quand même Yahoo, mais on ne crash pas si ça rate
    let results = [];
    try {
      const yfRes = await axios.get(`https://query1.finance.yahoo.com/v7/finance/quote?symbols=${symbols}`, {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        timeout: 3000
      });
      results = yfRes.data.quoteResponse.result;
    } catch (e) {
      console.log("⚠️ Yahoo bloque toujours. Utilisation du mode secours.");
    }

    // 2. On force CoinGecko pour ETH et BTC quoi qu'il arrive
    try {
      const cgRes = await axios.get('https://api.coingecko.com/api/v3/simple/price?ids=ethereum,bitcoin&vs_currencies=usd&include_24hr_change=true');
      
      const ethData = {
        symbol: 'ETH-USD',
        regularMarketPrice: cgRes.data.ethereum.usd,
        regularMarketChangePercent: cgRes.data.ethereum.usd_24h_change,
        shortName: 'Ethereum (LIVE)'
      };

      // Si Yahoo est mort, on crée une liste avec juste la crypto
      if (results.length === 0) {
        results.push(ethData);
      } else {
        // Si Yahoo répond mais donne Ethan Allen, on écrase avec le vrai ETH
        const idx = results.findIndex(q => q.symbol === 'ETH' || q.symbol === 'ETH-USD');
        if (idx !== -1) results[idx] = ethData;
      }
    } catch (e) {
      console.error("CoinGecko Error");
    }

    res.json({ quoteResponse: { result: results } });
  } catch (error) {
    res.status(500).json({ error: "Panne générale des flux" });
  }
});

app.listen(PORT, () => {
  console.log(`[OnlyFed] MOTEUR DE SECOURS ACTIF SUR LE PORT ${PORT}`);
});