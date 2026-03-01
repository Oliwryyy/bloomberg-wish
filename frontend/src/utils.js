/* eslint-disable */
const API_BASE = "http://localhost:5000/api";

// CETTE FONCTION EST VITALE, NE LA SUPPRIME PLUS
async function fetchWithTimeout(url, ms = 8000) {
  const ctrl = new AbortController();
  const id = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { signal: ctrl.signal });
  } finally {
    clearTimeout(id);
  }
}

async function fetchRealPrices(assets) {
  const result = {};
  try {
    const symbols = assets.map(a => a.yf).join(",");
    const r = await fetch(`http://localhost:5000/api/prices?symbols=${symbols}`);
    const d = await r.json();
    
    const quotes = d?.quoteResponse?.result || [];
    quotes.forEach(q => {
      // On cherche l'actif qui correspond au symbole Yahoo (yf)
      const asset = assets.find(a => a.yf === q.symbol);
      if (asset) {
        result[asset.ticker] = { 
          price: q.regularMarketPrice, 
          change24h: q.regularMarketChangePercent || 0, 
          live: true 
        };
      }
    });
  } catch (e) { 
    console.warn("Watchlist Sync Error:", e.message); 
  }
  return result;
}

async function fetchIPOCalendar() {
  try {
    const r = await fetch(`${API_BASE}/calendar/ipo`);
    return []; 
  } catch (e) { return []; }
}

async function fetchEarningsCalendar() {
  try {
    const r = await fetch(`${API_BASE}/calendar/earnings`);
    return [];
  } catch (e) { return []; }
}

function fmtPrice(v, cat) {
  if (v == null || isNaN(v)) return "—";
  if (cat === "FX") return v.toFixed(4);
  if (v >= 1000) return v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return v.toFixed(2);
}

export { fetchWithTimeout, fetchRealPrices, fetchIPOCalendar, fetchEarningsCalendar, fmtPrice };