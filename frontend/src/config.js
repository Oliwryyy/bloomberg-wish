const C={
  bg:"#060a0d",panel:"#090e15",panel2:"#0c1220",panel3:"#0f1628",
  border:"#16243a",border2:"#1e3050",
  orange:"#e8a020",orangeDim:"#7a4408",orangeGlow:"#e8a02033",
  green:"#00d97e",greenDim:"#003d20",
  red:"#ff4560",redDim:"#3d0010",
  text:"#a8c0d8",textBright:"#d8eeff",
  dim:"#3a5270",dim2:"#2a3a50",
  blue:"#3a8fff",cyan:"#20d8d0",yellow:"#ffdd44",
  purple:"#a060ff",gold:"#ffbb33",
};

/* ── ASSET DEFINITIONS ── */
const ASSET_DEFS=[
  // CRYPTO
  {ticker:"BTC",   name:"BITCOIN",         base:95000, cat:"CRYPTO",cg:"bitcoin",       vol:0.012},
  {ticker:"ETH",   name:"ETHEREUM",        base:2600,  cat:"CRYPTO",cg:"ethereum",      vol:0.014},
  {ticker:"SOL",   name:"SOLANA",          base:175,   cat:"CRYPTO",cg:"solana",        vol:0.018},
  {ticker:"BNB",   name:"BINANCE COIN",    base:600,   cat:"CRYPTO",cg:"binancecoin",   vol:0.013},
  {ticker:"XRP",   name:"RIPPLE",          base:2.3,   cat:"CRYPTO",cg:"ripple",        vol:0.016},
  {ticker:"DOGE",  name:"DOGECOIN",        base:0.35,  cat:"CRYPTO",cg:"dogecoin",      vol:0.025},
  {ticker:"ADA",   name:"CARDANO",         base:0.85,  cat:"CRYPTO",cg:"cardano",       vol:0.020},
  // INDICES
  {ticker:"SPX",   name:"S&P 500",         base:5800,  cat:"INDEX", yf:"^GSPC",         vol:0.003},
  {ticker:"NDX",   name:"NASDAQ 100",      base:20500, cat:"INDEX", yf:"^NDX",          vol:0.004},
  {ticker:"DJI",   name:"DOW JONES",       base:43000, cat:"INDEX", yf:"^DJI",          vol:0.002},
  {ticker:"RUT",   name:"RUSSELL 2000",    base:2230,  cat:"INDEX", yf:"^RUT",          vol:0.005},
  {ticker:"VIX",   name:"CBOE VIX",        base:16.5,  cat:"INDEX", yf:"^VIX",          vol:0.020},
  {ticker:"DAX",   name:"DAX 40",          base:19500, cat:"INDEX", yf:"^GDAXI",        vol:0.003},
  {ticker:"N225",  name:"NIKKEI 225",      base:38000, cat:"INDEX", yf:"^N225",         vol:0.004},
  // EQUITY — TECH
  {ticker:"AAPL",  name:"APPLE INC",       base:230,   cat:"EQUITY",yf:"AAPL", sector:"TECH",    vol:0.005},
  {ticker:"MSFT",  name:"MICROSOFT",       base:430,   cat:"EQUITY",yf:"MSFT", sector:"TECH",    vol:0.004},
  {ticker:"NVDA",  name:"NVIDIA CORP",     base:135,   cat:"EQUITY",yf:"NVDA", sector:"TECH",    vol:0.010},
  {ticker:"AMZN",  name:"AMAZON.COM",      base:220,   cat:"EQUITY",yf:"AMZN", sector:"TECH",    vol:0.006},
  {ticker:"GOOGL", name:"ALPHABET",        base:190,   cat:"EQUITY",yf:"GOOGL",sector:"TECH",    vol:0.005},
  {ticker:"META",  name:"META PLATFORMS",  base:610,   cat:"EQUITY",yf:"META", sector:"TECH",    vol:0.007},
  {ticker:"TSLA",  name:"TESLA INC",       base:330,   cat:"EQUITY",yf:"TSLA", sector:"AUTO",    vol:0.012},
  {ticker:"ORCL",  name:"ORACLE CORP",     base:170,   cat:"EQUITY",yf:"ORCL", sector:"TECH",    vol:0.006},
  {ticker:"AMD",   name:"AMD",             base:130,   cat:"EQUITY",yf:"AMD",  sector:"TECH",    vol:0.010},
  {ticker:"INTC",  name:"INTEL CORP",      base:20,    cat:"EQUITY",yf:"INTC", sector:"TECH",    vol:0.009},
  {ticker:"CRM",   name:"SALESFORCE",      base:320,   cat:"EQUITY",yf:"CRM",  sector:"TECH",    vol:0.007},
  // EQUITY — FINANCE
  {ticker:"JPM",   name:"JPMORGAN CHASE",  base:245,   cat:"EQUITY",yf:"JPM",  sector:"FINANCE", vol:0.004},
  {ticker:"GS",    name:"GOLDMAN SACHS",   base:560,   cat:"EQUITY",yf:"GS",   sector:"FINANCE", vol:0.005},
  {ticker:"V",     name:"VISA INC",        base:310,   cat:"EQUITY",yf:"V",    sector:"FINANCE", vol:0.003},
  {ticker:"BRK.B", name:"BERKSHIRE B",     base:470,   cat:"EQUITY",yf:"BRK-B",sector:"FINANCE", vol:0.003},
  // EQUITY — HEALTH/ENERGY/CONSUMER
  {ticker:"LLY",   name:"ELI LILLY",       base:850,   cat:"EQUITY",yf:"LLY",  sector:"HEALTH",  vol:0.008},
  {ticker:"JNJ",   name:"JOHNSON & JOHNSON",base:155,  cat:"EQUITY",yf:"JNJ",  sector:"HEALTH",  vol:0.003},
  {ticker:"XOM",   name:"EXXON MOBIL",     base:115,   cat:"EQUITY",yf:"XOM",  sector:"ENERGY",  vol:0.005},
  {ticker:"WMT",   name:"WALMART",         base:95,    cat:"EQUITY",yf:"WMT",  sector:"CONSUMER",vol:0.003},
  // FX
  {ticker:"EURUSD",name:"EUR/USD",         base:1.05,  cat:"FX",    fxBase:"EUR",             vol:0.0008},
  {ticker:"GBPUSD",name:"GBP/USD",         base:1.27,  cat:"FX",    fxBase:"GBP",             vol:0.0009},
  {ticker:"USDJPY",name:"USD/JPY",         base:152,   cat:"FX",    fxBase:"JPY",inverted:true,vol:0.0006},
  {ticker:"USDCNY",name:"USD/CNY",         base:7.25,  cat:"FX",    fxBase:"CNY",inverted:true,vol:0.0003},
  {ticker:"USDCHF",name:"USD/CHF",         base:0.90,  cat:"FX",    fxBase:"CHF",inverted:true,vol:0.0007},
  {ticker:"USDCAD",name:"USD/CAD",         base:1.44,  cat:"FX",    fxBase:"CAD",inverted:true,vol:0.0005},
  // COMMODITIES
  {ticker:"XAUUSD",name:"GOLD SPOT",       base:2900,  cat:"CMDTY", cg:"gold",                vol:0.005},
  {ticker:"XAGUSD",name:"SILVER SPOT",     base:32,    cat:"CMDTY", cg:"silver",              vol:0.010},
  {ticker:"CL1",   name:"CRUDE OIL WTI",   base:72,    cat:"CMDTY", yf:"CL=F",                vol:0.007},
  {ticker:"NG1",   name:"NATURAL GAS",     base:3.8,   cat:"CMDTY", yf:"NG=F",                vol:0.015},
  // BONDS
  {ticker:"US10Y", name:"US 10Y YIELD",    base:4.5,   cat:"BONDS", yf:"^TNX",                vol:0.002},
  {ticker:"US2Y",  name:"US 2Y YIELD",     base:4.3,   cat:"BONDS", yf:"^IRX",                vol:0.002},
  {ticker:"US30Y", name:"US 30Y YIELD",    base:4.7,   cat:"BONDS", yf:"^TYX",                vol:0.002},
];

/* ── NEWS ── */
const INIT_NEWS=[
  {time:"08:47",cat:"GEOPOLITICS",src:"REUTERS",   txt:"NATO ALLIES CONVENE EMERGENCY SUMMIT IN BRUSSELS TO COORDINATE UKRAINE AID PACKAGE WORTH $50B"},
  {time:"08:32",cat:"MACRO",      src:"FED WATCH", txt:"POWELL: 'NO RUSH' ON RATE CUTS — MARKETS REPRICE JUNE PROBABILITY TO 48%, SEPTEMBER TO 82%"},
  {time:"08:15",cat:"MARKETS",    src:"BBG",        txt:"ASIAN MARKETS: NIKKEI -0.4%, HANG SENG +1.2% ON PBOC STIMULUS INJECTION HOPES"},
  {time:"07:55",cat:"GEOPOLITICS",src:"AP",         txt:"US NAVY DESTROYER INTERCEPTS HOUTHI ANTI-SHIP MISSILES IN RED SEA, SHIPPING ROUTES DISRUPTED"},
  {time:"07:38",cat:"ENERGY",     src:"OPEC+",      txt:"SAUDI ARAMCO CUTS OFFICIAL SELLING PRICE FOR ARAB LIGHT TO ASIA BY $1.50/BBL — MARCH LOADINGS"},
  {time:"07:20",cat:"MACRO",      src:"ECB",         txt:"ECB ECONOMIC BULLETIN: EUROZONE DISINFLATION ON TRACK, SERVICES CPI REMAINS STICKY AT 4.0%"},
  {time:"07:05",cat:"TECH",       src:"CNBC",        txt:"NVIDIA CEO HUANG: 'NEXT AI WAVE NEEDS 100X MORE COMPUTE' — BLACKWELL DEMAND EXCEEDS ALL SUPPLY"},
  {time:"06:48",cat:"GEOPOLITICS",src:"WSJ",         txt:"CHINA-TAIWAN: PLA CONDUCTS LARGEST NAVAL DRILL IN DECADE, TAIWAN SCRAMBLES F-16 JETS"},
  {time:"06:30",cat:"MACRO",      src:"BOJ",         txt:"BANK OF JAPAN LIFTS NEGATIVE RATE POLICY — FIRST RATE HIKE IN 17 YEARS, YEN SURGES 1.8%"},
  {time:"06:12",cat:"MARKETS",    src:"FT",          txt:"EUROPEAN BANKS POST RECORD €180B PROFITS IN 2025, BOARD APPROVES HISTORIC DIVIDEND PAYOUTS"},
  {time:"05:55",cat:"GEOPOLITICS",src:"POLITICO",    txt:"US CONGRESS PASSES $95B AID BILL FOR UKRAINE, ISRAEL AND TAIWAN AFTER MONTHS OF DEADLOCK"},
  {time:"05:38",cat:"ENERGY",     src:"IEA",         txt:"IEA RAISES 2026 OIL DEMAND FORECAST BY 400K BPD ON CHINA ECONOMIC RECOVERY ACCELERATION"},
  {time:"05:20",cat:"MACRO",      src:"IMF",         txt:"IMF UPGRADES GLOBAL GROWTH TO 3.2% FOR 2026, WARNS ON DEBT SUSTAINABILITY IN EMERGING MARKETS"},
  {time:"05:05",cat:"CRYPTO",     src:"COINDESK",    txt:"BITCOIN ETF NET INFLOWS HIT $520M IN SINGLE DAY AS INSTITUTIONAL ADOPTION ACCELERATES"},
  {time:"04:50",cat:"TECH",       src:"WIRED",       txt:"ANTHROPIC RAISES $4B, VALUATION REACHES $61B AS AI INVESTMENT ARMS RACE INTENSIFIES GLOBALLY"},
];

const COMMANDS_LIST=[
  {cmd:"OVERVIEW",  alias:"HOME",     desc:"Vue d'ensemble du marché (défaut)",               key:"F2"},
  {cmd:"TOP",       alias:"MOVERS",   desc:"Top gainers & losers du jour",                    key:"F3"},
  {cmd:"EQUITY",    alias:"EQTY",     desc:"Moniteur actions — 25+ valeurs en temps réel",    key:"F4"},
  {cmd:"FX",        alias:"FOREX",    desc:"Paires de devises (Frankfurter live)",             key:"F5"},
  {cmd:"CMDTY",     alias:"GOLD OIL", desc:"Commodités: or, argent, pétrole, gaz",            key:"F6"},
  {cmd:"BONDS",     alias:"RATES",    desc:"Taux obligataires US 2Y/10Y/30Y",                  key:"F7"},
  {cmd:"CRYPTO",    alias:"COIN",     desc:"Marchés crypto (CoinGecko live)",                  key:"F8"},
  {cmd:"IPO",       alias:"IPOS",     desc:"Calendrier IPO — entrées en bourse à venir",       key:"F9"},
  {cmd:"ERN",       alias:"EARNINGS", desc:"Rapport financiers & résultats trimestriels",      key:"F10"},
  {cmd:"NEWS",      alias:"NEWS",     desc:"Flux news géopolitique & macro live (RSS)",        key:"F11"},
  {cmd:"GP",        alias:"PORT",     desc:"Simulateur portfolio — capital $1,000",            key:"F12"},
  {cmd:"CHAT",      alias:"AI",       desc:"Assistant IA financier (nécessite clé API)",       key:"—"},
  {cmd:"HELP",      alias:"?",        desc:"Afficher ce tutoriel & commandes",                 key:"F1"},
  {cmd:"[TICKER]",  alias:"ex: AAPL", desc:"Fiche entreprise complète (API AI)",              key:"—"},
];
export { C, ASSET_DEFS, INIT_NEWS, COMMANDS_LIST };