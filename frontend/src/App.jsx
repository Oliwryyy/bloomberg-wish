/* eslint-disable */
import { useState, useEffect, useRef, useCallback } from 'react'; 
import './index.css';
import { C, ASSET_DEFS, INIT_NEWS, COMMANDS_LIST } from './config';
import { fetchRealPrices, fetchIPOCalendar, fetchEarningsCalendar, fmtPrice } from './utils';
console.log("App.jsx se lance...");
import { 
  TutorialModal, PortfolioPanel, ChatPanel, NewsPanel, 
  CompanyPanel, WatchTable, OverviewPanel, IPOPanel, 
  EarningsPanel, TopMovers, HelpPanelInline, Spark 
} from './components/Panels';






/* ═══════════════════════════════════════════════
   MAIN APP
══════════════════════════════════════════════ */
function App(){
  const [assets,setAssets]=useState(ASSET_DEFS.map(a=>({...a,price:a.base,change:0,live:false})));
  const [chartData,setChartData]=useState({});
  const [flashMap,setFlashMap]=useState({});
  const [command,setCommand]=useState("");
  const [view,setView]=useState("OVERVIEW");
  const [company,setCompany]=useState(null);
  const [liveNews,setLiveNews]=useState(INIT_NEWS);
  const [showTuto,setShowTuto]=useState(true);
  const [apiKey,setApiKey]=useState(localStorage.getItem("of_apikey")||"");
  const [showKeyInput,setShowKeyInput]=useState(false);
  const [keyTmp,setKeyTmp]=useState("");
  const [priceStatus,setPriceStatus]=useState("Initialisation...");
  const [now,setNow]=useState(new Date());
  const tickerRef=useRef(null);
  const offsetRef=useRef(0);
  const animRef=useRef(null);
  const newsTickerRef=useRef(null);
  const newsOffsetRef=useRef(0);
  const newsAnimRef=useRef(null);

  // Clock
  useEffect(()=>{const id=setInterval(()=>setNow(new Date()),1000);return()=>clearInterval(id);},[]);

  // Init sparklines
  useEffect(()=>{
    const cd={};
    ASSET_DEFS.forEach(a=>{
      let p=a.base*(0.95+Math.random()*.05);
      const arr=[];for(let i=0;i<80;i++){p=p*(1+(Math.random()-.5)*a.vol);arr.push(p);}
      cd[a.ticker]=arr;
    });
    setChartData(cd);
  },[]);

  // Fetch real prices
  const fetchPrices=useCallback(async()=>{
    setPriceStatus("Récupération des prix live...");
    const realPrices=await fetchRealPrices(ASSET_DEFS);
    const count=Object.keys(realPrices).length;
    setPriceStatus(`${count} prix live — ${ASSET_DEFS.length-count} simulés`);
    setAssets(prev=>prev.map(a=>{
      const rp=realPrices[a.ticker];
      if(rp){
        const base=a.base;
        const newChg=((rp.price-base)/base)*100;
        return{...a,price:rp.price,change:rp.change24h||newChg,live:true};
      }
      return a;
    }));
  },[]);

  useEffect(()=>{fetchPrices();const id=setInterval(fetchPrices,30000);return()=>clearInterval(id);},[fetchPrices]);

  // Simulate small tick for non-live assets
  useEffect(()=>{
    const id=setInterval(()=>{
      const fm={};
      setAssets(prev=>{
        const next=prev.map(a=>{
          if(a.live)return a;// don't simulate live assets
          const d=(Math.random()-.49)*a.vol;
          const np=Math.max(a.price*(1+d),0.0001);
          fm[a.ticker]=d>0?"up":"down";
          return{...a,price:np,change:((np-a.base)/a.base)*100};
        });
        // Also flash live assets occasionally
        prev.filter(a=>a.live).forEach(a=>{if(Math.random()<.2)fm[a.ticker]=a.change>=0?"up":"down";});
        setFlashMap({...fm});
        setTimeout(()=>setFlashMap({}),500);
        setChartData(cd=>{
          const n={...cd};
          next.forEach(a=>{n[a.ticker]=[...(n[a.ticker]||[]),a.price].slice(-80);});
          return n;
        });
        return next;
      });
    },1200);
    return()=>clearInterval(id);
  },[]);


  // Ticker tape scroll
  useEffect(()=>{
    const step=()=>{
      offsetRef.current-=0.55;
      if(tickerRef.current){
        const tw=tickerRef.current.scrollWidth/2;
        if(Math.abs(offsetRef.current)>=tw)offsetRef.current=0;
        tickerRef.current.style.transform=`translateX(${offsetRef.current}px)`;
      }
      animRef.current=requestAnimationFrame(step);
    };
    animRef.current=requestAnimationFrame(step);
    return()=>cancelAnimationFrame(animRef.current);
  },[]);

  // News ticker scroll
  useEffect(()=>{
    const step=()=>{
      newsOffsetRef.current-=0.4;
      if(newsTickerRef.current){
        const tw=newsTickerRef.current.scrollWidth/2;
        if(Math.abs(newsOffsetRef.current)>=tw)newsOffsetRef.current=0;
        newsTickerRef.current.style.transform=`translateX(${newsOffsetRef.current}px)`;
      }
      newsAnimRef.current=requestAnimationFrame(step);
    };
    newsAnimRef.current=requestAnimationFrame(step);
    return()=>cancelAnimationFrame(newsAnimRef.current);
  },[]);

  function executeCmd(cmdStr){
    const cmd=(cmdStr||command).trim().toUpperCase();
    if(!cmd){return;}
    const simpleNav={GP:"PORTFOLIO",PORTFOLIO:"PORTFOLIO",PORT:"PORTFOLIO",
      CHAT:"CHAT",AI:"CHAT",NEWS:"NEWS",HELP:"HELP","?":"HELP",
      OVERVIEW:"OVERVIEW",HOME:"OVERVIEW",TOP:"TOP",MOVERS:"TOP",
      FX:"FX",FOREX:"FX",CRYPTO:"CRYPTO",COIN:"CRYPTO",
      CMDTY:"CMDTY",COMMODITIES:"CMDTY",GOLD:"CMDTY",OIL:"CMDTY",
      BONDS:"BONDS",RATES:"BONDS",EQUITY:"EQUITY",EQTY:"EQUITY",
      IPO:"IPO",IPOS:"IPO",ERN:"EARNINGS",EARNINGS:"EARNINGS",EARNING:"EARNINGS"};
    if(simpleNav[cmd]){setView(simpleNav[cmd]);setCommand("");return;}
    // Try ticker
    const a=assets.find(x=>x.ticker===cmd);
    if(a||/^[A-Z]{1,6}$/.test(cmd)){setCompany(cmd);setView("COMPANY");setCommand("");return;}
    setCommand("");
  }

  function saveApiKey(){
    localStorage.setItem("of_apikey",keyTmp);
    setApiKey(keyTmp);setShowKeyInput(false);setKeyTmp("");
  }

  const topGainers=[...assets].sort((a,b)=>b.change-a.change).slice(0,4);
  const topLosers=[...assets].sort((a,b)=>a.change-b.change).slice(0,4);

  const viewLabel={OVERVIEW:"MARKET OVERVIEW",PORTFOLIO:"PORTFOLIO SIMULATOR",CHAT:"AI FINANCIAL ASSISTANT",
    NEWS:"LIVE NEWS FEED",HELP:"GUIDE & COMMANDES",TOP:"TOP MOVERS",FX:"FOREX MONITOR",
    CRYPTO:"CRYPTO MONITOR",CMDTY:"COMMODITIES",BONDS:"FIXED INCOME",EQUITY:"EQUITY MONITOR",
    IPO:"IPO CALENDAR — ENTRÉES EN BOURSE",EARNINGS:"EARNINGS & RAPPORTS FINANCIERS",
    COMPANY:`${company} — COMPANY PROFILE`};

  function renderMain(){
    switch(view){
      case"PORTFOLIO":return<PortfolioPanel assets={assets}/>;
      case"CHAT":return<ChatPanel apiKey={apiKey}/>;
      case"NEWS":return<NewsPanel setLiveNews={setLiveNews}/>;
      case"HELP":return<HelpPanelInline onClose={()=>setView("OVERVIEW")}/>;
      case"TOP":return<TopMovers assets={assets} onGo={t=>{setCompany(t);setView("COMPANY");}}/>;
      case"FX":return<WatchTable assets={assets} chartData={chartData} flashMap={flashMap} catFilter="FX" onGo={t=>{setCompany(t);setView("COMPANY");}}/>;
      case"CRYPTO":return<WatchTable assets={assets} chartData={chartData} flashMap={flashMap} catFilter="CRYPTO" onGo={t=>{setCompany(t);setView("COMPANY");}}/>;
      case"CMDTY":return<WatchTable assets={assets} chartData={chartData} flashMap={flashMap} catFilter="CMDTY" onGo={t=>{setCompany(t);setView("COMPANY");}}/>;
      case"BONDS":return<WatchTable assets={assets} chartData={chartData} flashMap={flashMap} catFilter="BONDS" onGo={t=>{setCompany(t);setView("COMPANY");}}/>;
      case"EQUITY":return<WatchTable assets={assets} chartData={chartData} flashMap={flashMap} catFilter="EQUITY" onGo={t=>{setCompany(t);setView("COMPANY");}}/>;
      case"IPO":return<IPOPanel/>;
      case"EARNINGS":return<EarningsPanel/>;
      case"COMPANY":return<CompanyPanel ticker={company} assets={assets} apiKey={apiKey}/>;
      default:return<OverviewPanel assets={assets} chartData={chartData} flashMap={flashMap} onGo={t=>{setCompany(t);setView("COMPANY");}}/>;
    }
  }

  const IS={background:C.panel3,border:`1px solid ${C.border2}`,color:C.textBright,fontFamily:"'Courier New',monospace",fontSize:11,padding:"4px 8px",outline:"none"};
  const liveCount=assets.filter(a=>a.live).length;

  return(
    <div style={{background:C.bg,color:C.text,fontFamily:"'Courier New',monospace",height:"100vh",display:"flex",flexDirection:"column",overflow:"hidden",fontSize:11}}>

      {/* ── TOP BAR ── */}
      <div style={{background:"#030509",borderBottom:`2px solid ${C.orange}`,display:"flex",alignItems:"center",padding:"4px 10px",gap:10,flexShrink:0,minHeight:38}}>
        <div style={{display:"flex",alignItems:"baseline",gap:6,flexShrink:0}}>
          <span style={{color:C.orange,fontSize:17,fontWeight:"bold",letterSpacing:"0.15em",textShadow:`0 0 15px ${C.orange}55`}}>OnlyFed</span>
          <span style={{color:C.orangeDim,fontSize:8,letterSpacing:"0.2em"}}>TERMINAL</span>
        </div>
        <div style={{width:1,height:16,background:C.border,flexShrink:0}}/>
        {/* Quick nav */}
        <div style={{display:"flex",gap:2,flexShrink:0}}>
          {[["OVERVIEW","OV"],["TOP","▲▼"],["NEWS","NW"],["GP","💼"],["CHAT","AI"]].map(([v,label])=>(
            <button key={v} onClick={()=>setView(v)} style={{
              background:view===v?"#1a2a0a":"transparent",border:`1px solid ${view===v?C.orange:C.border}`,
              color:view===v?C.orange:C.dim,fontFamily:"'Courier New',monospace",fontSize:9,padding:"2px 7px",cursor:"pointer"
            }}>{label}</button>
          ))}
        </div>
        <div style={{width:1,height:16,background:C.border,flexShrink:0}}/>
        {/* Command input */}
        <div style={{display:"flex",gap:3,flex:1,alignItems:"center",minWidth:0}}>
          <span style={{color:C.orange,fontSize:12,flexShrink:0}}>⟩</span>
          <input value={command} onChange={e=>setCommand(e.target.value.toUpperCase())}
            onKeyDown={e=>{if(e.key==="Enter")executeCmd();}}
            style={{...IS,flex:1,minWidth:0,borderColor:C.orangeDim}}
            placeholder="COMMANDE: AAPL <GO>  ETH <GO>  GP <GO>  NEWS <GO>  HELP <GO>"/>
          <button onClick={()=>executeCmd()} style={{background:"#1a0a00",border:`1px solid ${C.orange}`,color:C.orange,fontFamily:"'Courier New',monospace",fontSize:10,padding:"3px 12px",cursor:"pointer",letterSpacing:"0.1em",flexShrink:0}}>GO</button>
        </div>
        <div style={{width:1,height:16,background:C.border,flexShrink:0}}/>
        {/* Live status */}
        <div style={{color:C.dim,fontSize:9,flexShrink:0,display:"flex",alignItems:"center",gap:4}}>
          <span style={{color:liveCount>0?C.green:C.red,animation:"pulse 2s infinite"}}>●</span>
          <span>{liveCount} LIVE</span>
          <span style={{cursor:"pointer",color:C.dim,textDecoration:"underline"}} onClick={fetchPrices}>↺</span>
        </div>
        <div style={{width:1,height:16,background:C.border,flexShrink:0}}/>
        {/* API Key */}
        <div style={{flexShrink:0}}>
          {!showKeyInput?(
            <button onClick={()=>{setKeyTmp(apiKey);setShowKeyInput(true);}} style={{background:apiKey?"#0a1820":"#1a0a00",border:`1px solid ${apiKey?C.blue:C.red}`,color:apiKey?C.blue:C.red,fontFamily:"'Courier New',monospace",fontSize:9,padding:"2px 8px",cursor:"pointer"}}>
              ⚙ API KEY {apiKey?"●✓":"○"}
            </button>
          ):(
            <div style={{display:"flex",gap:3}}>
              <input value={keyTmp} onChange={e=>setKeyTmp(e.target.value)} placeholder="sk-ant-..." style={{...IS,width:180,fontSize:10}} type="password"/>
              <button onClick={saveApiKey} style={{background:"#0a2010",border:`1px solid ${C.green}`,color:C.green,fontFamily:"'Courier New',monospace",fontSize:9,padding:"2px 8px",cursor:"pointer"}}>✓</button>
              <button onClick={()=>setShowKeyInput(false)} style={{background:"transparent",border:`1px solid ${C.border}`,color:C.dim,fontFamily:"'Courier New',monospace",fontSize:9,padding:"2px 6px",cursor:"pointer"}}>✕</button>
            </div>
          )}
        </div>
        {/* Clock */}
        <span style={{color:C.orange,fontSize:10,letterSpacing:"0.05em",flexShrink:0,display:"flex",flexDirection:"column",alignItems:"flex-end"}}>
          <span>{now.toLocaleTimeString("fr-FR",{hour12:false})}</span>
          <span style={{color:C.dim,fontSize:8}}>{now.toLocaleDateString("fr-FR")}</span>
        </span>
      </div>

      {/* ── TICKER TAPE ── */}
      <div style={{background:"#020508",borderBottom:`1px solid ${C.border}`,height:22,overflow:"hidden",flexShrink:0}}>
        <div ref={tickerRef} style={{display:"flex",alignItems:"center",height:"100%",whiteSpace:"nowrap",willChange:"transform"}}>
          {[...assets,...assets].map((a,i)=>{
            const up=a.change>=0;
            return(
              <span key={i} style={{display:"inline-flex",alignItems:"center",gap:5,padding:"0 14px",borderRight:`1px solid ${C.border}44`,height:"100%",flexShrink:0}}>
                <span style={{color:a.live?C.orange:C.dim,fontSize:10,fontWeight:"bold"}}>{a.ticker}</span>
                <span style={{color:up?C.green:C.red,fontSize:10}}>{fmtPrice(a.price,a.cat)}</span>
                <span style={{color:up?C.green:C.red,fontSize:9}}>{up?"▲":"▼"}{Math.abs(a.change).toFixed(2)}%</span>
              </span>
            );
          })}
        </div>
      </div>

      {/* ── BODY ── */}
      <div style={{flex:1,display:"flex",gap:"2px",padding:"2px",overflow:"hidden",minHeight:0}}>

        {/* LEFT SIDEBAR — Watchlist */}
        <div style={{width:240,flexShrink:0,display:"flex",flexDirection:"column",background:C.panel,border:`1px solid ${C.border}`,overflow:"hidden"}}>
          <div style={{padding:"4px 8px",background:"#080d14",borderBottom:`1px solid ${C.border}`,display:"flex",justifyContent:"space-between",flexShrink:0}}>
            <span style={{color:C.orange,fontSize:9,letterSpacing:"0.1em"}}>WATCHLIST</span>
            <span style={{color:C.dim,fontSize:8}}>{assets.length} INSTRS</span>
          </div>
          <div style={{overflow:"auto",flex:1}}>
            <table style={{width:"100%",borderCollapse:"collapse",fontSize:10}}>
              <thead><tr style={{background:"#070c14",position:"sticky",top:0,zIndex:1}}>
                <th style={{padding:"3px 6px",color:C.dim,textAlign:"left",borderBottom:`1px solid ${C.border}`,fontWeight:"normal",fontSize:8}}>TICKER</th>
                <th style={{padding:"3px 6px",color:C.dim,textAlign:"right",borderBottom:`1px solid ${C.border}`,fontWeight:"normal",fontSize:8}}>PRIX</th>
                <th style={{padding:"3px 6px",color:C.dim,textAlign:"right",borderBottom:`1px solid ${C.border}`,fontWeight:"normal",fontSize:8}}>%</th>
              </tr></thead>
              <tbody>{assets.map(a=>{
                const up=a.change>=0;
                const flashCls=flashMap[a.ticker]==="up"?"flash-up":flashMap[a.ticker]==="down"?"flash-dn":"";
                return(
                  <tr key={a.ticker} className={flashCls} onClick={()=>{setCompany(a.ticker);setView("COMPANY");}}
                    style={{borderBottom:`1px solid ${C.border}22`,cursor:"pointer"}}
                    onMouseEnter={e=>e.currentTarget.style.background="#0e1826"}
                    onMouseLeave={e=>e.currentTarget.style.background=""}>
                    <td style={{padding:"4px 6px"}}>
                      <span style={{color:C.orange,fontWeight:"bold"}}>{a.ticker}</span>
                      {a.live&&<span style={{color:C.green,fontSize:7,marginLeft:3}}>●</span>}
                    </td>
                    <td style={{padding:"4px 6px",textAlign:"right",color:up?C.green:C.red,fontSize:10}}>{fmtPrice(a.price,a.cat)}</td>
                    <td style={{padding:"4px 6px",textAlign:"right",color:up?C.green:C.red,fontSize:9}}>{up?"+":""}{a.change.toFixed(2)}%</td>
                  </tr>
                );
              })}</tbody>
            </table>
          </div>
        </div>

        {/* CENTER — Main panel */}
        <div style={{flex:1,display:"flex",flexDirection:"column",background:C.panel,border:`1px solid ${C.border}`,overflow:"hidden",minWidth:0}}>
          <div style={{padding:"4px 10px",background:"#080d14",borderBottom:`1px solid ${C.border}`,display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0,flexWrap:"wrap",gap:4}}>
            <span style={{color:C.orange,fontSize:9,letterSpacing:"0.12em"}}>{viewLabel[view]||view}</span>
            <div style={{display:"flex",gap:2,flexWrap:"wrap"}}>
              {["OVERVIEW","TOP","EQUITY","FX","CMDTY","BONDS","CRYPTO","IPO","EARNINGS"].map(v=>(
                <button key={v} onClick={()=>setView(v)} style={{
                  background:view===v?"#131f2d":"transparent",border:`1px solid ${view===v?C.blue:C.border}`,
                  color:view===v?C.blue:C.dim,fontFamily:"'Courier New',monospace",fontSize:8,padding:"1px 6px",cursor:"pointer"
                }}>{v}</button>
              ))}
            </div>
          </div>
          <div style={{flex:1,overflow:"hidden",minHeight:0}}>{renderMain()}</div>
        </div>

        {/* RIGHT SIDEBAR */}
        <div style={{width:180,flexShrink:0,display:"flex",flexDirection:"column",gap:"2px",overflow:"hidden"}}>
          {/* Gainers */}
          <div style={{background:C.panel,border:`1px solid ${C.border}`,flexShrink:0}}>
            <div style={{padding:"3px 8px",borderBottom:`1px solid ${C.border}`,color:C.green,fontSize:8,letterSpacing:"0.1em"}}>▲ GAINERS</div>
            {topGainers.map(a=>(
              <div key={a.ticker} onClick={()=>{setCompany(a.ticker);setView("COMPANY");}} style={{padding:"3px 8px",borderBottom:`1px solid ${C.border}22`,display:"flex",justifyContent:"space-between",cursor:"pointer"}}
                onMouseEnter={e=>e.currentTarget.style.background="#0e1826"} onMouseLeave={e=>e.currentTarget.style.background=""}>
                <span style={{color:C.orange,fontSize:10,fontWeight:"bold"}}>{a.ticker}</span>
                <span style={{color:C.green,fontSize:10}}>+{a.change.toFixed(2)}%</span>
              </div>
            ))}
          </div>
          {/* Losers */}
          <div style={{background:C.panel,border:`1px solid ${C.border}`,flexShrink:0}}>
            <div style={{padding:"3px 8px",borderBottom:`1px solid ${C.border}`,color:C.red,fontSize:8,letterSpacing:"0.1em"}}>▼ LOSERS</div>
            {topLosers.map(a=>(
              <div key={a.ticker} onClick={()=>{setCompany(a.ticker);setView("COMPANY");}} style={{padding:"3px 8px",borderBottom:`1px solid ${C.border}22`,display:"flex",justifyContent:"space-between",cursor:"pointer"}}
                onMouseEnter={e=>e.currentTarget.style.background="#0e1826"} onMouseLeave={e=>e.currentTarget.style.background=""}>
                <span style={{color:C.orange,fontSize:10,fontWeight:"bold"}}>{a.ticker}</span>
                <span style={{color:C.red,fontSize:10}}>{a.change.toFixed(2)}%</span>
              </div>
            ))}
          </div>
          {/* Macro indicators */}
          <div style={{background:C.panel,border:`1px solid ${C.border}`,flex:1,overflow:"hidden",display:"flex",flexDirection:"column"}}>
            <div style={{padding:"3px 8px",borderBottom:`1px solid ${C.border}`,color:C.orange,fontSize:8,letterSpacing:"0.1em",flexShrink:0}}>MACRO US</div>
            <div style={{overflow:"auto",flex:1}}>
              {[["FED FUNDS","5.25-5.50%"],["CPI YoY","3.4%"],["CORE CPI","3.9%"],["PIB Q4","3.3%"],["CHÔMAGE","3.7%"],["NFP","256K"],["CONFIANCE","104.1"],["ISM MFG","49.1"]].map(([k,v])=>(
                <div key={k} style={{display:"flex",justifyContent:"space-between",padding:"3px 8px",borderBottom:`1px solid ${C.border}22`}}>
                  <span style={{color:C.dim,fontSize:8}}>{k}</span>
                  <span style={{color:C.textBright,fontSize:9,fontWeight:"bold"}}>{v}</span>
                </div>
              ))}
            </div>
          </div>
          {/* Price data status */}
          <div style={{background:C.panel,border:`1px solid ${C.border}`,padding:"5px 8px",flexShrink:0}}>
            <div style={{color:C.dim,fontSize:8,marginBottom:3}}>STATUT DONNÉES</div>
            <div style={{color:liveCount>10?C.green:liveCount>5?C.yellow:C.red,fontSize:9}}>{priceStatus}</div>
            <div style={{color:C.dim,fontSize:8,marginTop:2}}>MAJ: {now.toLocaleTimeString("fr-FR",{hour12:false})}</div>
          </div>
        </div>
      </div>

      {/* ── NEWS TICKER BAR (scrolling) ── */}
      <div style={{background:"#020508",borderTop:`1px solid ${C.border}`,height:22,overflow:"hidden",flexShrink:0,display:"flex",alignItems:"center"}}>
        <div style={{background:"#0a0000",borderRight:`1px solid ${C.red}`,padding:"0 8px",height:"100%",display:"flex",alignItems:"center",flexShrink:0,zIndex:1}}>
          <span style={{color:C.red,fontWeight:"bold",fontSize:8,letterSpacing:"0.15em"}}>NEWS</span>
        </div>
        <div style={{flex:1,overflow:"hidden",height:"100%",position:"relative"}}>
          <div ref={newsTickerRef} style={{display:"flex",alignItems:"center",height:"100%",whiteSpace:"nowrap",willChange:"transform"}}>
            {[...liveNews,...liveNews].map((n,i)=>{
              const catColor={GEOPOLITICS:C.red,MACRO:C.orange,MARKETS:C.green,ENERGY:C.yellow,TECH:C.purple,CRYPTO:C.blue};
              const col=catColor[n.cat]||C.dim;
              return(
                <span key={i} onClick={()=>n.link&&window.open(n.link,"_blank")}
                  style={{display:"inline-flex",alignItems:"center",gap:6,padding:"0 18px",borderRight:`1px solid ${C.border}44`,height:"100%",flexShrink:0,cursor:n.link?"pointer":"default"}}>
                  {n.time&&<span style={{color:C.dim,fontSize:8}}>{n.time}</span>}
                  <span style={{background:col+"22",border:`1px solid ${col}44`,color:col,fontSize:7,padding:"0 4px",letterSpacing:"0.06em"}}>{n.cat}</span>
                  <span style={{color:C.dim,fontSize:8}}>[{n.src}]</span>
                  <span style={{color:C.text,fontSize:10}}>{n.txt.length>120?n.txt.substring(0,120)+"...":n.txt}</span>
                </span>
              );
            })}
          </div>
        </div>
        <div style={{background:"#020508",borderLeft:`1px solid ${C.border}`,padding:"0 8px",height:"100%",display:"flex",alignItems:"center",flexShrink:0}}>
          <span style={{color:liveNews.some(n=>n.ts>0)?C.green:C.dim,fontSize:8}}>{liveNews.some(n=>n.ts>0)?"●LIVE":"●"}</span>
        </div>
      </div>

      {/* ── FUNCTION KEY BAR ── */}
      <div style={{background:"#020508",borderTop:`1px solid ${C.border}44`,display:"flex",padding:"2px 4px",gap:2,flexShrink:0,overflow:"hidden",flexWrap:"nowrap"}}>
        {[["F1","HELP"],["F2","OVERVIEW"],["F3","TOP"],["F4","EQUITY"],["F5","FX"],["F6","CMDTY"],["F7","BONDS"],["F8","CRYPTO"],["F9","IPO"],["F10","EARNINGS"],["F11","NEWS"],["F12","GP"]].map(([f,cmd])=>(
          <button key={f} onClick={()=>executeCmd(cmd)} style={{
            background:"#0c1420",border:`1px solid ${C.border}`,color:C.dim,
            fontFamily:"'Courier New',monospace",fontSize:8,padding:"2px 5px",cursor:"pointer",
            display:"flex",gap:3,alignItems:"center",flexShrink:0
          }}>
            <span style={{color:C.orange,fontSize:8}}>{f}</span>
            <span>{cmd}</span>
          </button>
        ))}
        <span style={{color:C.dim,fontSize:8,marginLeft:"auto",display:"flex",alignItems:"center",paddingRight:6,flexShrink:0}}>
          OnlyFed Terminal v2.1 · {liveCount} prix LIVE · © {new Date().getFullYear()}
        </span>
      </div>

      {/* ── TUTORIAL MODAL ── */}
      {showTuto&&<TutorialModal onClose={()=>setShowTuto(false)}/>}
    </div>
  );
}
export default App;