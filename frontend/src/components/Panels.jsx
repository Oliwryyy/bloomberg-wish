/* eslint-disable */
import React, { useState, useEffect, useRef, useMemo } from 'react'; 
import { C, ASSET_DEFS, INIT_NEWS, COMMANDS_LIST } from '../config';
import { fetchRealPrices, fetchIPOCalendar, fetchEarningsCalendar, fmtPrice, fetchWithTimeout } from '../utils';
/* ── SPARKLINE ── */
export function Spark({data=[],color="#00d97e",w=80,h=26}){
  if(data.length<2)return <svg width={w} height={h}/>;
  const min=Math.min(...data),max=Math.max(...data),rng=max-min||1;
  const pts=data.map((v,i)=>`${(i/(data.length-1))*w},${h-((v-min)/rng)*(h-2)+1}`).join(" ");
  const ly=h-((data[data.length-1]-min)/rng)*(h-2)+1;
  return(
    <svg width={w} height={h} style={{display:"block",overflow:"visible"}}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.3" strokeLinejoin="round"/>
      <circle cx={w} cy={ly} r="2.5" fill={color}/>
    </svg>
  );
}

/* ── MINI AREA CHART ── */
export function AreaSpark({data=[],color="#3a8fff",w=200,h=60}){
  if(data.length<2)return <svg width={w} height={h}/>;
  const min=Math.min(...data)*0.999,max=Math.max(...data)*1.001,rng=max-min||1;
  const pts=data.map((v,i)=>`${(i/(data.length-1))*w},${h-((v-min)/rng)*(h-4)+2}`).join(" ");
  const firstX=0,firstY=h-((data[0]-min)/rng)*(h-4)+2;
  const lastX=w,lastY=h-((data[data.length-1]-min)/rng)*(h-4)+2;
  const areaPoints=`${pts} ${lastX},${h} ${firstX},${h}`;
  return(
    <svg width={w} height={h} style={{display:"block"}}>
      <defs>
        <linearGradient id={`ag${color.replace("#","")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3"/>
          <stop offset="100%" stopColor={color} stopOpacity="0"/>
        </linearGradient>
      </defs>
      <polygon points={areaPoints} fill={`url(#ag${color.replace("#","")})`}/>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round"/>
    </svg>
  );
}

/* ═══════════════════════════════════════════════
   TUTORIAL MODAL
══════════════════════════════════════════════ */
export function TutorialModal({onClose}){
  const catColor={GEOPOLITICS:C.red,MACRO:C.orange,MARKETS:C.green,ENERGY:C.yellow,TECH:C.purple,CRYPTO:C.blue};
  return(
    <div style={{position:"fixed",inset:0,background:"#000000dd",zIndex:9999,display:"flex",alignItems:"center",justifyContent:"center"}} onClick={onClose}>
      <div style={{background:C.panel2,border:`2px solid ${C.orange}`,maxWidth:760,width:"90%",maxHeight:"85vh",overflow:"auto",animation:"slideIn .2s ease"}} onClick={e=>e.stopPropagation()}>
        <div style={{background:"#0a0c10",borderBottom:`2px solid ${C.orange}`,padding:"12px 18px",display:"flex",justifyContent:"space-between",alignItems:"center",position:"sticky",top:0,zIndex:1}}>
          <div>
            <div style={{color:C.orange,fontSize:16,fontWeight:"bold",letterSpacing:"0.2em"}}>OnlyFed TERMINAL</div>
            <div style={{color:C.dim,fontSize:10,marginTop:2}}>GUIDE D'UTILISATION & COMMANDES</div>
          </div>
          <button onClick={onClose} style={{background:"#1a0a00",border:`1px solid ${C.orange}`,color:C.orange,fontFamily:"'Courier New',monospace",fontSize:11,padding:"4px 12px",cursor:"pointer",letterSpacing:"0.1em"}}>✕ FERMER</button>
        </div>
        <div style={{padding:"16px 18px"}}>

          {/* Intro */}
          <div style={{background:"#0a1520",border:`1px solid ${C.border2}`,padding:"10px 14px",marginBottom:14}}>
            <div style={{color:C.cyan,fontSize:11,letterSpacing:"0.1em",marginBottom:6}}>▸ BIENVENUE SUR OnlyFed TERMINAL</div>
            <div style={{color:C.text,fontSize:11,lineHeight:1.8}}>
              Terminal financier professionnel avec prix en temps réel (Crypto via CoinGecko, Forex via Frankfurter). 
              Tapez une commande dans la barre en haut puis appuyez sur <span style={{color:C.orange}}>ENTRÉE</span> ou cliquez sur <span style={{color:C.orange}}>GO</span>. 
              Utilisez les touches <span style={{color:C.orange}}>F1–F10</span> en bas pour accès rapide.
            </div>
          </div>

          {/* Commands table */}
          <div style={{color:C.orange,fontSize:10,letterSpacing:"0.15em",marginBottom:8}}>▸ COMMANDES DISPONIBLES</div>
          <table style={{width:"100%",borderCollapse:"collapse",fontSize:11,marginBottom:14}}>
            <thead>
              <tr style={{background:"#080d14"}}>
                {["TOUCHE","COMMANDE","ALIAS / EXEMPLE","DESCRIPTION"].map(h=>(
                  <th key={h} style={{padding:"5px 10px",color:C.dim,textAlign:"left",borderBottom:`1px solid ${C.border2}`,fontWeight:"normal",fontSize:10}}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMMANDS_LIST.map((c,i)=>(
                <tr key={i} style={{borderBottom:`1px solid ${C.border}33`,background:i%2===0?"transparent":"#0a0f1822"}}>
                  <td style={{padding:"6px 10px",color:C.yellow,fontSize:10}}>{c.key}</td>
                  <td style={{padding:"6px 10px",color:C.orange,fontWeight:"bold"}}>{c.cmd}</td>
                  <td style={{padding:"6px 10px",color:C.dim}}>{c.alias}</td>
                  <td style={{padding:"6px 10px",color:C.text}}>{c.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Ticker examples */}
          <div style={{color:C.orange,fontSize:10,letterSpacing:"0.15em",marginBottom:8}}>▸ EXEMPLES DE TICKERS DISPONIBLES</div>
          <div style={{display:"flex",flexWrap:"wrap",gap:6,marginBottom:14}}>
            {["BTC","ETH","SOL","AAPL","MSFT","NVDA","TSLA","META","SPX","NDX","EURUSD","GBPUSD","XAUUSD","CL1","US10Y"].map(t=>(
              <span key={t} style={{background:"#0a1520",border:`1px solid ${C.border2}`,padding:"3px 10px",color:C.blue,fontSize:10,letterSpacing:"0.08em"}}>{t} &lt;GO&gt;</span>
            ))}
          </div>

          {/* Price sources */}
          <div style={{color:C.orange,fontSize:10,letterSpacing:"0.15em",marginBottom:8}}>▸ SOURCES DE DONNÉES LIVE</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:14}}>
            {[
              {src:"CoinGecko API",covers:"BTC, ETH, SOL, BNB, GOLD",status:true},
              {src:"Frankfurter API",covers:"EUR, GBP, JPY, CNY vs USD",status:true},
              {src:"Yahoo Finance",covers:"Actions, Indices, Pétrole",status:"partiel"},
            ].map(item=>(
              <div key={item.src} style={{background:"#0a1520",border:`1px solid ${C.border2}`,padding:"8px 10px"}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                  <span style={{color:C.textBright,fontSize:10,fontWeight:"bold"}}>{item.src}</span>
                  <span style={{color:item.status===true?C.green:C.yellow,fontSize:9,border:`1px solid ${item.status===true?C.green:C.yellow}`,padding:"0 4px"}}>
                    {item.status===true?"LIVE":"PARTIEL"}
                  </span>
                </div>
                <div style={{color:C.dim,fontSize:9}}>{item.covers}</div>
              </div>
            ))}
          </div>

          {/* Portfolio tips */}
          <div style={{color:C.orange,fontSize:10,letterSpacing:"0.15em",marginBottom:8}}>▸ PORTFOLIO SIMULATOR (GP)</div>
          <div style={{background:"#0a1520",border:`1px solid ${C.border2}`,padding:"10px 14px",marginBottom:14}}>
            <div style={{color:C.text,fontSize:11,lineHeight:1.8}}>
              • Capital de départ : <span style={{color:C.yellow}}>$1,000</span> (simulé)<br/>
              • Achetez/vendez n'importe quel instrument avec commande <span style={{color:C.orange}}>BUY</span> / <span style={{color:C.red}}>SELL</span><br/>
              • Suivi P&L en temps réel basé sur les prix live<br/>
              • Log complet de toutes les transactions exécutées
            </div>
          </div>

          {/* API key */}
          <div style={{color:C.orange,fontSize:10,letterSpacing:"0.15em",marginBottom:8}}>▸ FONCTIONS IA (CHAT + COMPANY PROFILE)</div>
          <div style={{background:"#0a0820",border:`1px solid ${C.purple}44`,padding:"10px 14px"}}>
            <div style={{color:C.text,fontSize:11,lineHeight:1.8}}>
              Les commandes <span style={{color:C.orange}}>CHAT</span> et <span style={{color:C.orange}}>[TICKER] &lt;GO&gt;</span> nécessitent une clé API Anthropic.<br/>
              Entrez votre clé dans le champ <span style={{color:C.purple}}>⚙ API KEY</span> en haut à droite du terminal.<br/>
              Obtenez une clé gratuite sur : <span style={{color:C.blue}}>console.anthropic.com</span>
            </div>
          </div>

          <div style={{marginTop:14,textAlign:"center"}}>
            <button onClick={onClose} style={{background:"#1a1000",border:`1px solid ${C.orange}`,color:C.orange,fontFamily:"'Courier New',monospace",fontSize:11,padding:"8px 32px",cursor:"pointer",letterSpacing:"0.15em"}}>
              DÉMARRER LE TERMINAL →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   PORTFOLIO PANEL
══════════════════════════════════════════════ */
const INIT_CAPITAL=1000;
export function PortfolioPanel({assets}){
  const [cash,setCash]=useState(INIT_CAPITAL);
  const [positions,setPositions]=useState({});
  const [ti,setTi]=useState({ticker:"ETH",qty:"0.1",side:"BUY"});
  const [log,setLog]=useState([]);
  const [msg,setMsg]=useState({txt:"",ok:true});

  const equity=useMemo(()=>{
    let e=cash;
    Object.entries(positions).forEach(([tk,p])=>{const a=assets.find(x=>x.ticker===tk);if(a)e+=p.qty*a.price;});
    return e;
  },[cash,positions,assets]);
  const pnl=equity-INIT_CAPITAL;
  const pnlPct=(pnl/INIT_CAPITAL)*100;

  function exec(){
    const qty=parseFloat(ti.qty);
    const a=assets.find(x=>x.ticker===ti.ticker.toUpperCase());
    if(!a){setMsg({txt:"TICKER INTROUVABLE",ok:false});return;}
    if(!qty||qty<=0){setMsg({txt:"QUANTITÉ INVALIDE",ok:false});return;}
    const cost=qty*a.price;
    if(ti.side==="BUY"){
      if(cost>cash){setMsg({txt:`FONDS INSUFFISANTS — BESOIN $${cost.toFixed(2)}`,ok:false});return;}
      setCash(c=>c-cost);
      setPositions(p=>{const ex=p[a.ticker]||{qty:0,avgCost:0};const nq=ex.qty+qty;return{...p,[a.ticker]:{qty:nq,avgCost:(ex.qty*ex.avgCost+cost)/nq}};});
      setLog(l=>[{time:new Date().toLocaleTimeString("fr-FR",{hour12:false}),side:"BUY",ticker:a.ticker,qty,price:a.price,total:cost},...l.slice(0,29)]);
      setMsg({txt:`✓ ACHETÉ ${qty} ${a.ticker} @ ${fmtPrice(a.price,a.cat)}`,ok:true});
    }else{
      const pos=positions[a.ticker];
      if(!pos||pos.qty<qty){setMsg({txt:"POSITION INSUFFISANTE",ok:false});return;}
      const proceeds=qty*a.price;
      setCash(c=>c+proceeds);
      setPositions(p=>{const nq=p[a.ticker].qty-qty;if(nq<=0){const{[a.ticker]:_,...r}=p;return r;}return{...p,[a.ticker]:{...p[a.ticker],qty:nq}};});
      setLog(l=>[{time:new Date().toLocaleTimeString("fr-FR",{hour12:false}),side:"SELL",ticker:a.ticker,qty,price:a.price,total:proceeds},...l.slice(0,29)]);
      setMsg({txt:`✓ VENDU ${qty} ${a.ticker} @ ${fmtPrice(a.price,a.cat)}`,ok:true});
    }
    setTimeout(()=>setMsg({txt:"",ok:true}),4000);
  }

  const IS={background:C.panel3,border:`1px solid ${C.border2}`,color:C.textBright,fontFamily:"'Courier New',monospace",fontSize:11,padding:"5px 8px",outline:"none",width:"100%"};

  return(
    <div style={{display:"flex",flexDirection:"column",height:"100%",gap:"2px",padding:"4px"}}>
      {/* Summary */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:"4px",flexShrink:0}}>
        {[
          {l:"VALEUR TOTALE",v:`$${equity.toFixed(2)}`,c:C.textBright},
          {l:"CASH DISPONIBLE",v:`$${cash.toFixed(2)}`,c:C.yellow},
          {l:"P&L TOTAL",v:`${pnl>=0?"+":""}$${pnl.toFixed(2)}`,c:pnl>=0?C.green:C.red},
          {l:"RENDEMENT",v:`${pnlPct>=0?"+":""}${pnlPct.toFixed(2)}%`,c:pnlPct>=0?C.green:C.red},
        ].map(item=>(
          <div key={item.l} style={{background:C.panel3,border:`1px solid ${C.border2}`,padding:"8px 12px"}}>
            <div style={{color:C.dim,fontSize:9,letterSpacing:"0.1em",marginBottom:3}}>{item.l}</div>
            <div style={{color:item.c,fontSize:15,fontWeight:"bold"}}>{item.v}</div>
          </div>
        ))}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 300px",gap:"4px",flex:1,minHeight:0}}>
        {/* Positions */}
        <div style={{background:C.panel3,border:`1px solid ${C.border2}`,display:"flex",flexDirection:"column",overflow:"hidden"}}>
          <div style={{padding:"5px 10px",borderBottom:`1px solid ${C.border}`,color:C.orange,fontSize:9,letterSpacing:"0.12em",flexShrink:0}}>POSITIONS OUVERTES</div>
          <div style={{overflow:"auto",flex:1}}>
            {!Object.keys(positions).length
              ?<div style={{color:C.dim,textAlign:"center",padding:"30px",fontSize:11}}>AUCUNE POSITION<br/><span style={{fontSize:10}}>UTILISEZ LE FORMULAIRE →</span></div>
              :<table style={{width:"100%",borderCollapse:"collapse",fontSize:10}}>
                <thead><tr style={{background:"#080d14",position:"sticky",top:0}}>
                  {["TICKER","QTY","PRIX MKT","VALEUR","P&L","REND."].map(h=>(
                    <th key={h} style={{padding:"4px 8px",color:C.dim,textAlign:"right",borderBottom:`1px solid ${C.border}`,fontWeight:"normal"}}>{h}</th>
                  ))}
                </tr></thead>
                <tbody>{Object.entries(positions).map(([tk,p])=>{
                  const a=assets.find(x=>x.ticker===tk);if(!a)return null;
                  const mv=p.qty*a.price,cost=p.qty*p.avgCost,pl=mv-cost,plp=(pl/cost)*100;
                  return(
                    <tr key={tk} style={{borderBottom:`1px solid ${C.border}22`}}>
                      <td style={{padding:"5px 8px",color:C.orange,fontWeight:"bold"}}>{tk}</td>
                      <td style={{padding:"5px 8px",textAlign:"right",color:C.text}}>{p.qty.toFixed(4)}</td>
                      <td style={{padding:"5px 8px",textAlign:"right",color:C.textBright}}>{fmtPrice(a.price,a.cat)}</td>
                      <td style={{padding:"5px 8px",textAlign:"right",color:C.yellow}}>${mv.toFixed(2)}</td>
                      <td style={{padding:"5px 8px",textAlign:"right",color:pl>=0?C.green:C.red}}>{pl>=0?"+":""}${pl.toFixed(2)}</td>
                      <td style={{padding:"5px 8px",textAlign:"right",color:plp>=0?C.green:C.red,fontWeight:"bold"}}>{plp>=0?"+":""}{plp.toFixed(2)}%</td>
                    </tr>
                  );
                })}</tbody>
              </table>
            }
          </div>
        </div>
        {/* Order entry + log */}
        <div style={{display:"flex",flexDirection:"column",gap:"4px",overflow:"hidden"}}>
          <div style={{background:C.panel3,border:`1px solid ${C.border2}`,padding:"10px",flexShrink:0}}>
            <div style={{color:C.orange,fontSize:9,letterSpacing:"0.12em",marginBottom:8}}>SAISIE D'ORDRE</div>
            <div style={{marginBottom:6}}>
              <div style={{color:C.dim,fontSize:9,marginBottom:3}}>TICKER</div>
              <input value={ti.ticker} onChange={e=>setTi(p=>({...p,ticker:e.target.value.toUpperCase()}))} style={IS} placeholder="ETH"/>
            </div>
            <div style={{marginBottom:6}}>
              <div style={{color:C.dim,fontSize:9,marginBottom:3}}>QUANTITÉ</div>
              <input value={ti.qty} onChange={e=>setTi(p=>({...p,qty:e.target.value}))} style={IS} placeholder="1"/>
            </div>
            {(()=>{const a=assets.find(x=>x.ticker===ti.ticker);const q=parseFloat(ti.qty)||0;if(!a)return null;return(
              <div style={{color:C.dim,fontSize:9,marginBottom:6}}>{a.name} · {fmtPrice(a.price,a.cat)} {a.live&&<span style={{color:C.green}}>●LIVE</span>} {q>0&&<>· <span style={{color:C.yellow}}>TOTAL ${(q*a.price).toFixed(2)}</span></>}</div>
            );})()}
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"6px",marginBottom:6}}>
              {["BUY","SELL"].map(s=>(
                <button key={s} onClick={()=>setTi(p=>({...p,side:s}))} style={{
                  background:ti.side===s?(s==="BUY"?C.greenDim:C.redDim):"transparent",
                  border:`1px solid ${ti.side===s?(s==="BUY"?C.green:C.red):C.border2}`,
                  color:ti.side===s?(s==="BUY"?C.green:C.red):C.dim,
                  fontFamily:"'Courier New',monospace",fontSize:11,padding:"5px",cursor:"pointer"
                }}>{s}</button>
              ))}
            </div>
            <button onClick={exec} style={{
              width:"100%",background:ti.side==="BUY"?C.greenDim:C.redDim,
              border:`1px solid ${ti.side==="BUY"?C.green:C.red}`,
              color:ti.side==="BUY"?C.green:C.red,
              fontFamily:"'Courier New',monospace",fontSize:11,padding:"7px",cursor:"pointer",letterSpacing:"0.1em"
            }}>EXÉCUTER → {ti.side}</button>
            {msg.txt&&<div style={{marginTop:6,color:msg.ok?C.green:C.red,fontSize:10}}>{msg.txt}</div>}
          </div>
          {/* Log */}
          <div style={{background:C.panel3,border:`1px solid ${C.border2}`,flex:1,overflow:"hidden",display:"flex",flexDirection:"column"}}>
            <div style={{padding:"5px 10px",borderBottom:`1px solid ${C.border}`,color:C.orange,fontSize:9,letterSpacing:"0.12em",flexShrink:0}}>JOURNAL DES TRADES</div>
            <div style={{overflow:"auto",flex:1}}>
              {!log.length?<div style={{color:C.dim,padding:"10px",textAlign:"center",fontSize:10}}>AUCUN TRADE</div>
                :log.map((t,i)=>(
                  <div key={i} style={{display:"flex",gap:6,padding:"3px 8px",borderBottom:`1px solid ${C.border}22`,fontSize:9,flexWrap:"wrap"}}>
                    <span style={{color:C.dim}}>{t.time}</span>
                    <span style={{color:t.side==="BUY"?C.green:C.red,fontWeight:"bold",width:28}}>{t.side}</span>
                    <span style={{color:C.orange}}>{t.ticker}</span>
                    <span style={{color:C.dim}}>{t.qty}@{t.price.toFixed(2)}</span>
                    <span style={{color:C.yellow,marginLeft:"auto"}}>${t.total.toFixed(2)}</span>
                  </div>
                ))
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   CHAT PANEL
══════════════════════════════════════════════ */
export function ChatPanel({apiKey}){
  const SYSTEM="Tu es OnlyFed AI, un assistant terminal financier professionnel style Bloomberg Terminal. Réponds de façon directe, factuelle, structurée. Utilise des données chiffrées précises. Cite tes sources. Si tu cherches sur le web, synthétise clairement les résultats.";
  // UI messages include the greeting; API messages exclude it (apiMsgs)
  const [msgs,setMsgs]=useState([{role:"assistant",content:"▸ OnlyFed AI connecté — web search activé.\nPosez vos questions : marchés, géopolitique, entreprises, cryptos, macro..."}]);
  const [input,setInput]=useState("");
  const [loading,setLoading]=useState(false);
  const [status,setStatus]=useState("");
  const endRef=useRef(null);
  const apiMsgsRef=useRef([]); // separate clean history for API (no greeting)
  useEffect(()=>{endRef.current?.scrollIntoView({behavior:"smooth"});},[msgs]);

  async function send(){
    if(!input.trim()||loading)return;
    if(!apiKey){
      setMsgs(m=>[...m,{role:"assistant",content:"⚠ Clé API manquante.\nEntrez votre clé Anthropic dans ⚙ API KEY en haut à droite."}]);
      setInput("");return;
    }
    const userText=input.trim();
    setInput("");
    // Add to UI
    setMsgs(m=>[...m,{role:"user",content:userText}]);
    // Add to API history
    apiMsgsRef.current=[...apiMsgsRef.current,{role:"user",content:userText}];
    setLoading(true);
    setStatus("Réflexion...");

    try{
      // Agentic loop — handle tool_use rounds automatically
      let apiMsgs=[...apiMsgsRef.current];
      let finalText="";
      let rounds=0;
      const MAX_ROUNDS=6;

      while(rounds<MAX_ROUNDS){
        rounds++;
        const r=await fetch("https://api.anthropic.com/v1/messages",{
          method:"POST",
          headers:{
            "Content-Type":"application/json",
            "x-api-key":apiKey,
            "anthropic-version":"2023-06-01",
            "anthropic-dangerous-direct-browser-access":"true"
          },
          body:JSON.stringify({
            model:"claude-sonnet-4-5",
            max_tokens:1500,
            system:SYSTEM,
            messages:apiMsgs,
            tools:[{type:"web_search_20250305",name:"web_search"}]
          })
        });

        const d=await r.json();

        // Handle API-level errors
        if(d.error){
          finalText="⚠ Erreur API: "+d.error.message;
          break;
        }

        const content=d.content||[];
        const stopReason=d.stop_reason;

        // Collect any text from this round
        const textParts=content.filter(b=>b.type==="text").map(b=>b.text);
        if(textParts.length>0)finalText+=textParts.join("\n");

        if(stopReason==="end_turn"){
          // Done
          break;
        }

        if(stopReason==="tool_use"){
          // Model called web_search — add assistant turn with tool_use blocks
          apiMsgs=[...apiMsgs,{role:"assistant",content}];
          setStatus("Recherche web en cours...");

          // Build tool_result blocks for each tool_use block
          const toolResults=content
            .filter(b=>b.type==="tool_use")
            .map(b=>({
              type:"tool_result",
              tool_use_id:b.id,
              content:"[Résultats de recherche web reçus par le serveur Anthropic]"
            }));

          apiMsgs=[...apiMsgs,{role:"user",content:toolResults}];
          setStatus("Analyse des résultats...");
          continue;
        }

        // Any other stop reason — stop
        break;
      }

      if(!finalText)finalText="Aucune réponse générée. Vérifiez votre clé API.";

      // Update API history with final assistant message
      apiMsgsRef.current=[...apiMsgsRef.current,{role:"assistant",content:finalText}];
      setMsgs(m=>[...m,{role:"assistant",content:finalText}]);
      setStatus("");

    }catch(e){
      setMsgs(m=>[...m,{role:"assistant",content:"⚠ Erreur réseau: "+e.message}]);
      setStatus("");
    }
    setLoading(false);
  }

  const IS={background:C.panel3,border:`1px solid ${C.border2}`,color:C.textBright,fontFamily:"'Courier New',monospace",fontSize:11,padding:"6px 8px",outline:"none",flex:1};
  return(
    <div style={{display:"flex",flexDirection:"column",height:"100%"}}>
      {!apiKey&&<div style={{background:"#1a0a00",border:`1px solid ${C.orange}`,padding:"6px 12px",margin:"4px",fontSize:10,color:C.orange,flexShrink:0}}>⚠ Clé API manquante — entrez votre clé Anthropic dans ⚙ API KEY en haut à droite pour activer le chat.</div>}
      <div style={{flex:1,overflow:"auto",padding:"8px",display:"flex",flexDirection:"column",gap:8}}>
        {msgs.map((m,i)=>(
          <div key={i} style={{display:"flex",gap:8,flexDirection:m.role==="user"?"row-reverse":"row"}}>
            <div style={{flexShrink:0,width:26,height:26,borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",
              background:m.role==="user"?"#0a1828":"#0a2018",border:`1px solid ${m.role==="user"?C.blue:C.green}`,
              color:m.role==="user"?C.blue:C.green,fontSize:8,fontWeight:"bold"}}>
              {m.role==="user"?"YOU":"AI"}
            </div>
            <div style={{background:m.role==="user"?"#0c1828":"#0a1810",border:`1px solid ${m.role==="user"?C.border:C.greenDim}`,
              padding:"8px 12px",maxWidth:"82%",fontSize:11,lineHeight:1.75,color:C.text,whiteSpace:"pre-wrap",wordBreak:"break-word"}}>
              {m.content}
            </div>
          </div>
        ))}
        {loading&&(
          <div style={{display:"flex",gap:8}}>
            <div style={{width:26,height:26,borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",background:"#0a2018",border:`1px solid ${C.green}`,color:C.green,fontSize:8,fontWeight:"bold",flexShrink:0}}>AI</div>
            <div style={{background:"#0a1810",border:`1px solid ${C.greenDim}`,padding:"8px 12px",color:C.green,fontSize:11,display:"flex",flexDirection:"column",gap:4}}>
              <span>{status||"ANALYSE EN COURS"}<span style={{animation:"blink 1s infinite"}}> ...</span></span>
              <div style={{width:120,height:2,background:C.border,position:"relative",overflow:"hidden",borderRadius:1}}>
                <div style={{position:"absolute",height:"100%",background:C.green,borderRadius:1,animation:"loadbar 1.2s linear infinite"}}/>
              </div>
            </div>
          </div>
        )}
        <div ref={endRef}/>
      </div>
      <div style={{padding:"6px",borderTop:`1px solid ${C.border}`,display:"flex",gap:6,flexShrink:0}}>
        <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()}
          style={IS} placeholder="Question sur les marchés, la géopolitique, une entreprise..."/>
        <button onClick={send} disabled={loading} style={{background:"#0a2010",border:`1px solid ${C.green}`,color:C.green,fontFamily:"'Courier New',monospace",fontSize:10,padding:"4px 14px",cursor:"pointer",letterSpacing:"0.08em"}}>SEND</button>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   NEWS PANEL — MULTI-PROXY RSS LIVE
══════════════════════════════════════════════ */

/* ── Classify by keyword ── */
 function classifyNews(title){
  const t=title.toLowerCase();
  if(/ukraine|russia|china|taiwan|nato|war|sanction|military|iran|israel|hamas|hezbollah|conflict|troops|missile|nuclear|bomb|attack|strike|putin|zelensky|diplomacy|summit|election|vote|lebano|syri|coup|protest|riot|terrorist/i.test(t))return"GEOPOLITICS";
  if(/fed|federal reserve|rate cut|rate hike|inflation|cpi|pce|gdp|recession|ecb|central bank|interest rate|boj|boe|monetary policy|employment|unemployment|jobs|nonfarm|payroll|imf|world bank|treasury yield|10y|2y|basis point|fomc|lagarde|powell/i.test(t))return"MACRO";
  if(/bitcoin|btc|ethereum|eth|crypto|blockchain|solana|binance|coinbase|defi|nft|token|altcoin|ripple|xrp|ipo|spac|listing|offering/i.test(t))return"CRYPTO";
  if(/oil|crude|opec|natural gas|energy|renewable|solar|wind|petrol|lng|brent|wti|exxon|chevron|bp |shell|total energies|pipeline/i.test(t))return"ENERGY";
  if(/apple|microsoft|nvidia|google|alphabet|amazon|meta|tesla|openai|anthropic|deepseek|tech|ai |artificial intelligence|chip|semiconductor|software|startup|robot|quantum|spacex|starlink/i.test(t))return"TECH";
  return"MARKETS";
}

/* ── Feed list — broad & fresh sources ── */
const RSS_FEEDS=[
  {url:"https://feeds.reuters.com/reuters/topNews",                           src:"REUTERS",   pri:1},
  {url:"https://feeds.reuters.com/reuters/businessNews",                      src:"REUTERS BIZ",pri:1},
  {url:"https://feeds.reuters.com/reuters/worldNews",                         src:"REUTERS WLD",pri:1},
  {url:"https://www.cnbc.com/id/100003114/device/rss/rss.html",               src:"CNBC",      pri:1},
  {url:"https://www.cnbc.com/id/10001147/device/rss/rss.html",                src:"CNBC MKT",  pri:1},
  {url:"https://feeds.marketwatch.com/marketwatch/topstories/",               src:"MKT WATCH", pri:1},
  {url:"http://feeds.bbci.co.uk/news/business/rss.xml",                       src:"BBC BIZ",   pri:1},
  {url:"http://feeds.bbci.co.uk/news/world/rss.xml",                          src:"BBC WORLD", pri:2},
  {url:"https://feeds.skynews.com/feeds/rss/world.xml",                       src:"SKY NEWS",  pri:2},
  {url:"https://finance.yahoo.com/news/rssindex",                             src:"YAHOO FIN", pri:1},
  {url:"https://www.ft.com/rss/home",                                         src:"FT",        pri:1},
  {url:"https://feeds.a.dj.com/rss/RSSMarketsMain.xml",                      src:"WSJ MKT",   pri:1},
  {url:"https://feeds.a.dj.com/rss/WSJcomUSBusiness.xml",                    src:"WSJ BIZ",   pri:2},
  {url:"https://rss.nytimes.com/services/xml/rss/nyt/Business.xml",          src:"NYT BIZ",   pri:2},
  {url:"https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=15839135",src:"CNBC WORLD",pri:2},
];

/* ── XML parser for allorigins proxy ── */
 function parseXMLFeed(xmlStr, src){
  try{
    const parser=new DOMParser();
    const doc=parser.parseFromString(xmlStr,"text/xml");
    const items=Array.from(doc.querySelectorAll("item"));
    return items.slice(0,10).map(item=>{
      const title=item.querySelector("title")?.textContent||"";
      const link=item.querySelector("link")?.textContent||item.querySelector("guid")?.textContent||"";
      const pubDateStr=item.querySelector("pubDate")?.textContent||item.querySelector("dc\\:date")?.textContent||"";
      const dt=pubDateStr?new Date(pubDateStr):new Date();
      const hh=String(dt.getHours()).padStart(2,"0");
      const mm=String(dt.getMinutes()).padStart(2,"0");
      const clean=title.trim().replace(/\s+/g," ").toUpperCase().substring(0,160);
      return{
        time:isNaN(dt.getTime())?"":hh+":"+mm,
        cat:classifyNews(title),
        src,
        txt:clean,
        link:link.trim(),
        ts:isNaN(dt.getTime())?0:dt.getTime(),
        dateObj:dt,
      };
    }).filter(n=>n.txt.length>10);
  }catch(e){return[];}
}

/* ── Multi-proxy fetch: tries 3 proxies in sequence ── */
async function fetchFeedWithFallback(feed){
  const PROXIES=[
    // 1. allorigins — returns raw XML
    async(url)=>{
      const r=await fetchWithTimeout("https://api.allorigins.win/get?url="+encodeURIComponent(url),9000);
      if(!r.ok)throw new Error("allorigins HTTP "+r.status);
      const d=await r.json();
      if(!d.contents)throw new Error("allorigins empty");
      return parseXMLFeed(d.contents, feed.src);
    },
    // 2. corsproxy.io — returns raw XML
    async(url)=>{
      const r=await fetchWithTimeout("https://corsproxy.io/?"+encodeURIComponent(url),9000);
      if(!r.ok)throw new Error("corsproxy HTTP "+r.status);
      const txt=await r.text();
      return parseXMLFeed(txt, feed.src);
    },
    // 3. rss2json — returns parsed JSON (fallback)
    async(url)=>{
      const r=await fetchWithTimeout("https://api.rss2json.com/v1/api.json?rss_url="+encodeURIComponent(url)+"&count=10",9000);
      if(!r.ok)throw new Error("rss2json HTTP "+r.status);
      const d=await r.json();
      if(d.status!=="ok")throw new Error("rss2json: "+d.message);
      return(d.items||[]).map(item=>{
        const dt=new Date(item.pubDate||"");
        return{
          time:isNaN(dt.getTime())?"":String(dt.getHours()).padStart(2,"0")+":"+String(dt.getMinutes()).padStart(2,"0"),
          cat:classifyNews(item.title||""),
          src:feed.src,
          txt:(item.title||"").toUpperCase().replace(/\s+/g," ").trim().substring(0,160),
          link:item.link||"",
          ts:isNaN(dt.getTime())?0:dt.getTime(),
          dateObj:dt,
        };
      }).filter(n=>n.txt.length>10);
    },
  ];
  for(const proxy of PROXIES){
    try{
      const items=await proxy(feed.url);
      if(items&&items.length>0){
        console.log(`[${feed.src}] OK via proxy ${PROXIES.indexOf(proxy)+1}, ${items.length} items, latest: ${items[0]?.dateObj?.toISOString()?.substring(0,16)||"unknown"}`);
        return items;
      }
    }catch(e){console.warn(`[${feed.src}] proxy ${PROXIES.indexOf(proxy)+1} failed:`,e.message);}
  }
  throw new Error("All proxies failed for "+feed.src);
}

/* ── News Panel Component ── */
export function NewsPanel({setLiveNews}){
  const [news,setNews]=useState(INIT_NEWS);
  const [loading,setLoading]=useState(false);
  const [stats,setStats]=useState({feeds:0,total:0,latest:null});
  const [filter,setFilter]=useState("ALL");
  const [newIds,setNewIds]=useState(new Set()); // tracks newly arrived items for animation
  const cats=["ALL","GEOPOLITICS","MACRO","MARKETS","ENERGY","TECH","CRYPTO"];
  const catColor={GEOPOLITICS:C.red,MACRO:C.orange,MARKETS:C.green,ENERGY:C.yellow,TECH:C.purple,CRYPTO:C.blue};
  const prevKeysRef=useRef(new Set());

  async function fetchAll(silent=false){
    if(!silent)setLoading(true);
    const all=[];
    let feedsOk=0;
    const primary=RSS_FEEDS.filter(f=>f.pri===1);
    const secondary=RSS_FEEDS.filter(f=>f.pri===2);
    const res=await Promise.allSettled(primary.map(f=>fetchFeedWithFallback(f)));
    res.forEach((r,i)=>{
      if(r.status==="fulfilled"&&r.value.length>0){all.push(...r.value);feedsOk++;}
    });
    if(all.length<20){
      const res2=await Promise.allSettled(secondary.map(f=>fetchFeedWithFallback(f)));
      res2.forEach((r,i)=>{if(r.status==="fulfilled"&&r.value.length>0){all.push(...r.value);feedsOk++;}});
    }
    if(all.length>0){
      const sorted=all.filter(n=>n.ts>0).sort((a,b)=>b.ts-a.ts);
      const unsorted=all.filter(n=>n.ts===0);
      const combined=[...sorted,...unsorted];
      const seen=new Set();
      const deduped=combined.filter(n=>{
        const k=n.txt.substring(0,50).replace(/[^A-Z0-9]/g,"");
        if(seen.has(k))return false;seen.add(k);return true;
      }).slice(0,60);

      // Detect which items are new (not in previous fetch)
      const currentKeys=new Set(deduped.map(n=>n.txt.substring(0,40)));
      const freshKeys=new Set([...currentKeys].filter(k=>!prevKeysRef.current.has(k)));
      prevKeysRef.current=currentKeys;

      if(freshKeys.size>0){
        setNewIds(freshKeys);
        // Clear animation flag after 2.5s
        setTimeout(()=>setNewIds(new Set()),2500);
      }

      setNews(deduped);
      if(setLiveNews)setLiveNews(deduped); // push to App for the scrolling bar
      setStats({feeds:feedsOk,total:deduped.length,latest:sorted[0]?.dateObj||null});
    }
    if(!silent)setLoading(false);
  }

  // Initial fetch + auto-refresh every 90s silently
  useEffect(()=>{
    fetchAll(false);
    const id=setInterval(()=>fetchAll(true),90*1000);
    return()=>clearInterval(id);
  },[]);

  const filtered=filter==="ALL"?news:news.filter(n=>n.cat===filter);
  const isLive=stats.feeds>0&&news!==INIT_NEWS;
  const latestStr=stats.latest
    ?stats.latest.toLocaleString("fr-FR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})
    :"—";

  return(
    <div style={{display:"flex",flexDirection:"column",height:"100%"}}>
      {/* Status bar */}
      <div style={{background:"#080d14",borderBottom:`1px solid ${C.border}`,padding:"3px 10px",display:"flex",alignItems:"center",gap:10,flexShrink:0,flexWrap:"wrap"}}>
        <span style={{color:isLive?C.green:C.orange,fontSize:9,fontWeight:"bold",display:"flex",alignItems:"center",gap:4}}>
          <span style={{width:6,height:6,borderRadius:"50%",background:isLive?C.green:C.orange,display:"inline-block",animation:isLive?"pulse 2s infinite":"blink 1s infinite"}}/>
          {isLive?"RSS LIVE":"CHARGEMENT"}
        </span>
        {isLive&&<span style={{color:C.dim,fontSize:8}}>{stats.feeds} SOURCES · {stats.total} ARTICLES · DERNIÈRE: {latestStr}</span>}
        {loading&&<span style={{color:C.orange,fontSize:8,animation:"blink 1s infinite"}}>↺ MAJ EN COURS...</span>}
        {!loading&&isLive&&<span style={{color:C.dim,fontSize:8}}>↺ AUTO 90s</span>}
        <button onClick={()=>fetchAll(false)} disabled={loading} style={{marginLeft:"auto",background:"#0a1020",border:`1px solid ${loading?C.border:C.blue}`,color:loading?C.dim:C.blue,fontFamily:"'Courier New',monospace",fontSize:9,padding:"2px 8px",cursor:"pointer"}}>
          {loading?"...":"⟳ FORCER MAJ"}
        </button>
      </div>
      {/* Filters */}
      <div style={{display:"flex",gap:2,padding:"4px 8px",borderBottom:`1px solid ${C.border}`,flexShrink:0,flexWrap:"wrap",alignItems:"center"}}>
        {cats.map(c=>{
          const cnt=c==="ALL"?news.length:news.filter(n=>n.cat===c).length;
          return(
            <button key={c} onClick={()=>setFilter(c)} style={{
              background:filter===c?"#0e1828":"transparent",
              border:`1px solid ${filter===c?C.orange:C.border}`,
              color:filter===c?C.orange:C.dim,
              fontFamily:"'Courier New',monospace",fontSize:9,padding:"2px 7px",cursor:"pointer"
            }}>{c} <span style={{color:filter===c?C.orange+"88":C.dim+"66",fontSize:8}}>({cnt})</span></button>
          );
        })}
      </div>
      {/* Loading skeleton */}
      {loading&&news===INIT_NEWS&&(
        <div style={{display:"flex",alignItems:"center",justifyContent:"center",flex:1,flexDirection:"column",gap:12}}>
          <div style={{color:C.orange,fontSize:11,letterSpacing:"0.12em"}}>CONNEXION AUX FLUX RSS...</div>
          <div style={{color:C.dim,fontSize:9,maxWidth:360,textAlign:"center",lineHeight:1.6}}>
            Reuters · CNBC · BBC · MarketWatch · FT · WSJ
          </div>
          <div style={{width:240,height:2,background:C.border,position:"relative",overflow:"hidden",borderRadius:1}}>
            <div style={{position:"absolute",height:"100%",background:C.orange,borderRadius:1,animation:"loadbar 1.5s linear infinite"}}/>
          </div>
          <div style={{color:C.dim,fontSize:8}}>3 proxies CORS · auto-refresh 90s</div>
        </div>
      )}
      {/* News list */}
      <div style={{overflow:"auto",flex:1}}>
        {filtered.length===0&&!loading&&(
          <div style={{color:C.dim,padding:"20px",textAlign:"center",fontSize:10}}>Aucune news dans cette catégorie.</div>
        )}
        {filtered.map((n,i)=>{
          const isNew=newIds.has(n.txt.substring(0,40));
          const col=catColor[n.cat]||C.dim;
          return(
            <div key={n.txt.substring(0,40)+i}
              onClick={()=>n.link&&window.open(n.link,"_blank")}
              style={{
                padding:"7px 12px",
                borderBottom:`1px solid ${C.border}22`,
                display:"flex",gap:10,alignItems:"flex-start",
                transition:"background .1s",
                cursor:n.link?"pointer":"default",
                animation:isNew?"slideIn .4s ease":"none",
                borderLeft:isNew?`3px solid ${C.green}`:"3px solid transparent",
                background:isNew?"#0a1f0a":"transparent",
              }}
              onMouseEnter={e=>e.currentTarget.style.background=isNew?"#0d2a0d":"#0e1520"}
              onMouseLeave={e=>e.currentTarget.style.background=isNew?"#0a1f0a":"transparent"}>
              <span style={{color:C.dim,fontSize:9,flexShrink:0,minWidth:38,paddingTop:1}}>{n.time||"—"}</span>
              <span style={{
                background:col+"22",border:`1px solid ${col}44`,
                color:col,fontSize:8,padding:"2px 5px",
                flexShrink:0,letterSpacing:"0.06em",whiteSpace:"nowrap",
                alignSelf:"flex-start",marginTop:1
              }}>{n.cat}</span>
              <span style={{color:C.dim,fontSize:9,flexShrink:0,minWidth:68,paddingTop:1}}>[{n.src}]</span>
              <span style={{color:isNew?C.textBright:C.text,fontSize:11,lineHeight:1.6,flex:1}}>{n.txt}</span>
              <div style={{display:"flex",gap:4,flexShrink:0,alignSelf:"center"}}>
                {isNew&&<span style={{color:C.green,fontSize:8,border:`1px solid ${C.green}44`,padding:"1px 4px",letterSpacing:"0.06em"}}>NEW</span>}
                {n.link&&<span style={{color:C.blue+"88",fontSize:10}}>↗</span>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
/* ═══════════════════════════════════════════════
   COMPANY PANEL
══════════════════════════════════════════════ */
export function CompanyPanel({ticker,assets,apiKey}){
  const [data,setData]=useState(null);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const asset=assets.find(a=>a.ticker===ticker);

  useEffect(()=>{
    setLoading(true);setData(null);setError("");
    if(!apiKey){setError("Clé API Anthropic requise. Ajoutez-la dans ⚙ API KEY en haut.");setLoading(false);return;}
    fetch("https://api.anthropic.com/v1/messages",{
      method:"POST",
      headers:{"Content-Type":"application/json","x-api-key":apiKey,"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},
      body:JSON.stringify({
        model:"claude-sonnet-4-5",max_tokens:2000,
        system:"Retourne UNIQUEMENT un JSON valide sans markdown.",
        messages:[{role:"user",content:`Données financières complètes pour ${ticker}. Retourne ce JSON exact: {"overview":{"name":"","sector":"","subsector":"","ceo":"","employees":"","founded":"","hq":"","website":"","description":""},"metrics":{"market_cap":"","pe_ratio":"","eps":"","revenue_ttm":"","gross_margin":"","net_margin":"","roe":"","debt_equity":"","dividend_yield":"","52w_high":"","52w_low":""},"quarterly":[{"q":"Q4 2025","rev":"","eps_actual":"","eps_est":""},{"q":"Q3 2025","rev":"","eps_actual":"","eps_est":""},{"q":"Q2 2025","rev":"","eps_actual":"","eps_est":""},{"q":"Q1 2025","rev":"","eps_actual":"","eps_est":""}],"annual":[{"year":2025,"revenue":""},{"year":2024,"revenue":""},{"year":2023,"revenue":""},{"year":2022,"revenue":""},{"year":2021,"revenue":""}],"news":[{"date":"","src":"","headline":""},{"date":"","src":"","headline":""},{"date":"","src":"","headline":""}],"risks":["","",""],"catalysts":["","",""]}`}],
        tools:[{type:"web_search_20250305",name:"web_search"}]
      })
    }).then(r=>r.json()).then(d=>{
      const raw=d.content?.filter(b=>b.type==="text").map(b=>b.text).join("")||"";
      const clean=raw.replace(/```json|```/g,"").trim();
      const startIdx=clean.indexOf("{"),endIdx=clean.lastIndexOf("}");
      if(startIdx>=0&&endIdx>startIdx){
        setData(JSON.parse(clean.substring(startIdx,endIdx+1)));
      }else{setError("Données non disponibles pour ce ticker.");}
      setLoading(false);
    }).catch(e=>{setError("Erreur API: "+e.message);setLoading(false);});
  },[ticker,apiKey]);

  if(loading)return(
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",height:"100%",gap:14}}>
      <div style={{color:C.orange,fontSize:13,letterSpacing:"0.15em"}}>CHARGEMENT {ticker}</div>
      <div style={{color:C.dim,fontSize:10}}>RECHERCHE WEB EN COURS...</div>
      <div style={{width:220,height:3,background:C.border,position:"relative",overflow:"hidden",borderRadius:2}}>
        <div style={{position:"absolute",height:"100%",background:C.orange,borderRadius:2,animation:"loadbar 1.5s linear infinite"}}/>
      </div>
    </div>
  );
  if(error)return<div style={{padding:20,color:C.red,fontSize:11}}>{error}</div>;
  if(!data)return null;

  const up=asset?asset.change>=0:true;
  const ov=data.overview||{},mx=data.metrics||{};

  return(
    <div style={{overflow:"auto",height:"100%"}}>
      {/* Header */}
      <div style={{background:"#080e18",borderBottom:`1px solid ${C.border}`,padding:"10px 14px",display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexShrink:0}}>
        <div>
          <div style={{display:"flex",alignItems:"baseline",gap:12,flexWrap:"wrap"}}>
            <span style={{color:C.orange,fontSize:20,fontWeight:"bold"}}>{ticker}</span>
            <span style={{color:C.textBright,fontSize:12}}>{ov.name||asset?.name}</span>
            <span style={{background:C.border,padding:"1px 7px",fontSize:9,color:C.dim,letterSpacing:"0.1em"}}>{asset?.cat||"EQUITY"}</span>
            {asset?.live&&<span style={{color:C.green,fontSize:9,border:`1px solid ${C.green}33`,padding:"1px 5px"}}>●LIVE</span>}
          </div>
          <div style={{color:C.dim,fontSize:10,marginTop:5,maxWidth:600,lineHeight:1.5}}>{ov.description?.substring(0,140)}...</div>
        </div>
        <div style={{textAlign:"right",flexShrink:0,marginLeft:16}}>
          <div style={{color:up?C.green:C.red,fontSize:22,fontWeight:"bold"}}>{asset?fmtPrice(asset.price,asset.cat):"—"}</div>
          <div style={{color:up?C.green:C.red,fontSize:11}}>{up?"+":""}{asset?.change?.toFixed(2)||"0.00"}%</div>
          {ov.website&&<a href={ov.website} target="_blank" rel="noopener noreferrer" style={{color:C.blue,fontSize:9,textDecoration:"none",display:"block",marginTop:4}}>↗ {ov.website}</a>}
        </div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:"3px",padding:"3px"}}>
        {/* Overview */}
        <div style={{background:C.panel3,border:`1px solid ${C.border}`,padding:"8px 10px"}}>
          <div style={{color:C.orange,fontSize:9,letterSpacing:"0.12em",marginBottom:8}}>PROFIL ENTREPRISE</div>
          {[["SECTEUR",ov.sector],["CEO",ov.ceo],["EMPLOYÉS",ov.employees],["FONDÉE",ov.founded],["SIÈGE",ov.hq]].map(([k,v])=>v&&(
            <div key={k} style={{display:"flex",justifyContent:"space-between",padding:"3px 0",borderBottom:`1px solid ${C.border}22`}}>
              <span style={{color:C.dim,fontSize:9}}>{k}</span>
              <span style={{color:C.text,fontSize:10,textAlign:"right",maxWidth:160}}>{v}</span>
            </div>
          ))}
        </div>
        {/* Metrics */}
        <div style={{background:C.panel3,border:`1px solid ${C.border}`,padding:"8px 10px"}}>
          <div style={{color:C.orange,fontSize:9,letterSpacing:"0.12em",marginBottom:8}}>MÉTRIQUES CLÉS</div>
          {Object.entries(mx).map(([k,v])=>v&&(
            <div key={k} style={{display:"flex",justifyContent:"space-between",padding:"3px 0",borderBottom:`1px solid ${C.border}22`}}>
              <span style={{color:C.dim,fontSize:9}}>{k.replace(/_/g," ").toUpperCase()}</span>
              <span style={{color:C.textBright,fontSize:10,fontWeight:"bold"}}>{v}</span>
            </div>
          ))}
        </div>
        {/* News */}
        <div style={{background:C.panel3,border:`1px solid ${C.border}`,padding:"8px 10px"}}>
          <div style={{color:C.orange,fontSize:9,letterSpacing:"0.12em",marginBottom:8}}>DERNIÈRES NEWS</div>
          {(data.news||[]).map((n,i)=>(
            <div key={i} style={{padding:"5px 0",borderBottom:`1px solid ${C.border}22`}}>
              <div style={{color:C.dim,fontSize:8}}>{n.date} · {n.src}</div>
              <div style={{color:C.text,fontSize:10,lineHeight:1.5,marginTop:2}}>{n.headline}</div>
            </div>
          ))}
          {(data.risks||[]).length>0&&(
            <div style={{marginTop:8}}>
              <div style={{color:C.red,fontSize:9,letterSpacing:"0.1em",marginBottom:4}}>RISQUES CLÉS</div>
              {data.risks.slice(0,2).map((r,i)=><div key={i} style={{color:C.dim,fontSize:9,lineHeight:1.5}}>▸ {r}</div>)}
            </div>
          )}
        </div>
        {/* Quarterly */}
        <div style={{background:C.panel3,border:`1px solid ${C.border}`,padding:"8px 10px",gridColumn:"1/3"}}>
          <div style={{color:C.orange,fontSize:9,letterSpacing:"0.12em",marginBottom:8}}>RÉSULTATS TRIMESTRIELS</div>
          {(data.quarterly||[]).length>0?(
            <table style={{width:"100%",borderCollapse:"collapse",fontSize:10}}>
              <thead><tr>{["TRIMESTRE","REVENU","EPS RÉEL","EPS EST.","RÉSULTAT"].map(h=>(
                <th key={h} style={{padding:"3px 8px",color:C.dim,textAlign:"right",borderBottom:`1px solid ${C.border}`,fontWeight:"normal"}}>{h}</th>
              ))}</tr></thead>
              <tbody>{(data.quarterly||[]).map((q,i)=>{
                const beat=parseFloat(q.eps_actual)>=parseFloat(q.eps_est);
                return(
                  <tr key={i} style={{borderBottom:`1px solid ${C.border}22`}}>
                    <td style={{padding:"4px 8px",color:C.yellow}}>{q.q}</td>
                    <td style={{padding:"4px 8px",textAlign:"right",color:C.text}}>{q.rev}</td>
                    <td style={{padding:"4px 8px",textAlign:"right",color:C.textBright,fontWeight:"bold"}}>{q.eps_actual}</td>
                    <td style={{padding:"4px 8px",textAlign:"right",color:C.dim}}>{q.eps_est}</td>
                    <td style={{padding:"4px 8px",textAlign:"right",color:beat?C.green:C.red,fontWeight:"bold"}}>{beat?"▲ BEAT":"▼ MISS"}</td>
                  </tr>
                );
              })}</tbody>
            </table>
          ):<div style={{color:C.dim,fontSize:10}}>DONNÉES INDISPONIBLES</div>}
        </div>
        {/* Annual */}
        <div style={{background:C.panel3,border:`1px solid ${C.border}`,padding:"8px 10px"}}>
          <div style={{color:C.orange,fontSize:9,letterSpacing:"0.12em",marginBottom:8}}>REVENU ANNUEL</div>
          {(data.annual||[]).map((y,i)=>{
            const nums=(data.annual||[]).map(a=>parseFloat(String(a.revenue).replace(/[^0-9.]/g,""))||0);
            const max=Math.max(...nums)||1;
            const v=parseFloat(String(y.revenue).replace(/[^0-9.]/g,""))||0;
            return(
              <div key={i} style={{display:"flex",alignItems:"center",gap:8,marginBottom:4}}>
                <span style={{color:C.dim,fontSize:9,width:36}}>{y.year}</span>
                <div style={{flex:1,height:10,background:`${C.border}55`,position:"relative"}}>
                  <div style={{position:"absolute",left:0,top:0,height:"100%",width:`${max?(v/max)*100:50}%`,background:`${C.blue}88`,transition:"width .5s"}}/>
                </div>
                <span style={{color:C.textBright,fontSize:9,width:64,textAlign:"right"}}>{y.revenue}</span>
              </div>
            );
          })}
          {(data.catalysts||[]).length>0&&(
            <div style={{marginTop:10}}>
              <div style={{color:C.green,fontSize:9,letterSpacing:"0.1em",marginBottom:4}}>CATALYSEURS</div>
              {data.catalysts.map((c,i)=><div key={i} style={{color:C.dim,fontSize:9,lineHeight:1.5}}>▲ {c}</div>)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   WATCHLIST TABLE (reusable)
══════════════════════════════════════════════ */
export function WatchTable({assets,chartData,flashMap,onGo,showAll=false,catFilter=null}){
  const list=catFilter?assets.filter(a=>a.cat===catFilter):assets;
  return(
    <div style={{overflow:"auto",height:"100%"}}>
      <table style={{width:"100%",borderCollapse:"collapse",fontSize:11}}>
        <thead>
          <tr style={{background:"#070c14",position:"sticky",top:0,zIndex:1}}>
            {["TICKER","NOM","PRIX","CHG%","GRAPH","SOURCE"].map((h,i)=>(
              <th key={h} style={{padding:"4px 8px",color:C.dim,textAlign:i<2?"left":"right",borderBottom:`1px solid ${C.border}`,fontWeight:"normal",fontSize:9,letterSpacing:"0.08em",whiteSpace:"nowrap"}}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {list.map(a=>{
            const up=a.change>=0;
            const flashCls=flashMap[a.ticker]==="up"?"flash-up":flashMap[a.ticker]==="down"?"flash-dn":"";
            return(
              <tr key={a.ticker} className={flashCls} onClick={()=>onGo(a.ticker)}
                style={{borderBottom:`1px solid ${C.border}22`,cursor:"pointer",transition:"background .15s"}}
                onMouseEnter={e=>e.currentTarget.style.background="#0e1826"}
                onMouseLeave={e=>e.currentTarget.style.background=""}>
                <td style={{padding:"5px 8px",color:C.orange,fontWeight:"bold"}}>{a.ticker}</td>
                <td style={{padding:"5px 8px",color:C.dim,fontSize:9}}>{a.name}</td>
                <td style={{padding:"5px 8px",textAlign:"right",color:up?C.green:C.red,fontWeight:"bold",fontSize:12}}>{fmtPrice(a.price,a.cat)}</td>
                <td style={{padding:"5px 8px",textAlign:"right",color:up?C.green:C.red}}>
                  <span style={{fontSize:8}}>{up?"▲":"▼"}</span>{Math.abs(a.change).toFixed(2)}%
                </td>
                <td style={{padding:"3px 8px",textAlign:"right"}}>
                  <Spark data={chartData[a.ticker]||[]} color={up?C.green:C.red} w={70} h={22}/>
                </td>
                <td style={{padding:"5px 8px",textAlign:"right"}}>
                  <span style={{fontSize:9,color:a.live?C.green:C.dim,border:`1px solid ${a.live?C.green+"44":C.border}`,padding:"1px 5px"}}>{a.live?"●LIVE":"SIM"}</span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   OVERVIEW PANEL
══════════════════════════════════════════════ */
export function OverviewPanel({assets,chartData,flashMap,onGo}){
  const sections=[
    {title:"INDICES GLOBAUX",color:C.blue,   cat:"INDEX"},
    {title:"FOREX",         color:C.cyan,   cat:"FX"},
    {title:"CRYPTO",        color:C.purple, cat:"CRYPTO"},
    {title:"COMMODITÉS",    color:C.yellow, cat:"CMDTY"},
    {title:"OBLIGATIONS",   color:C.orange, cat:"BONDS"},
    {title:"ACTIONS",       color:C.green,  cat:"EQUITY"},
  ];
  return(
    <div style={{overflow:"auto",height:"100%",padding:"3px"}}>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:"3px"}}>
        {sections.map(({title,color,cat})=>{
          const items=assets.filter(a=>a.cat===cat);
          return(
            <div key={cat} style={{background:C.panel3,border:`1px solid ${C.border}`}}>
              <div style={{padding:"5px 10px",borderBottom:`1px solid ${C.border}`,color,fontSize:9,letterSpacing:"0.12em",display:"flex",justifyContent:"space-between"}}>
                <span>{title}</span>
                <span style={{color:C.dim}}>{items.filter(a=>a.live).length}/{items.length} LIVE</span>
              </div>
              {items.slice(0,cat==="EQUITY"?4:items.length).map(a=>{
                const up=a.change>=0;
                const flashCls=flashMap[a.ticker]==="up"?"flash-up":flashMap[a.ticker]==="down"?"flash-dn":"";
                return(
                  <div key={a.ticker} className={flashCls} onClick={()=>onGo(a.ticker)}
                    style={{padding:"5px 10px",borderBottom:`1px solid ${C.border}22`,display:"flex",justifyContent:"space-between",alignItems:"center",cursor:"pointer",transition:"background .15s"}}
                    onMouseEnter={e=>e.currentTarget.style.background="#0e1826"}
                    onMouseLeave={e=>e.currentTarget.style.background=""}>
                    <div>
                      <span style={{color:C.orange,fontSize:10,fontWeight:"bold"}}>{a.ticker}</span>
                      {a.live&&<span style={{color:C.green,fontSize:8,marginLeft:5}}>●</span>}
                      <div style={{color:C.dim,fontSize:8,marginTop:1}}>{a.name.substring(0,18)}</div>
                    </div>
                    <div style={{display:"flex",alignItems:"center",gap:8}}>
                      <Spark data={chartData[a.ticker]||[]} color={up?C.green:C.red} w={50} h={20}/>
                      <div style={{textAlign:"right"}}>
                        <div style={{color:up?C.green:C.red,fontSize:11,fontWeight:"bold"}}>{fmtPrice(a.price,a.cat)}</div>
                        <div style={{color:up?C.green:C.red,fontSize:9}}>{up?"+":""}{a.change.toFixed(2)}%</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   IPO PANEL
══════════════════════════════════════════════ */
const STATIC_IPOS=[
  {symbol:"KLAI",  company:"KLAI CORP",              exchange:"NASDAQ",priceRange:"$14–$16", shares:"5.2M",  date:"2026-03-05",status:"UPCOMING",sector:"FINTECH"},
  {symbol:"MNTN",  company:"MOUNTAIN HEALTH TECH",   exchange:"NYSE",  priceRange:"$18–$21", shares:"8.0M",  date:"2026-03-11",status:"UPCOMING",sector:"HEALTH TECH"},
  {symbol:"VELO",  company:"VELOCITY ROBOTICS",      exchange:"NASDAQ",priceRange:"$12–$15", shares:"6.5M",  date:"2026-03-18",status:"UPCOMING",sector:"ROBOTICS"},
  {symbol:"PRISM", company:"PRISM AI SYSTEMS",       exchange:"NYSE",  priceRange:"$20–$24", shares:"10M",   date:"2026-03-25",status:"UPCOMING",sector:"AI/ML"},
  {symbol:"NOVA",  company:"NOVA QUANTUM COMPUTING", exchange:"NASDAQ",priceRange:"$28–$32", shares:"4.0M",  date:"2026-04-02",status:"UPCOMING",sector:"QUANTUM"},
  {symbol:"REZI",  company:"REZI FINANCIAL",         exchange:"NYSE",  priceRange:"$10–$12", shares:"12M",   date:"2026-04-08",status:"UPCOMING",sector:"FINTECH"},
  {symbol:"HALO",  company:"HALO SPACE VENTURES",    exchange:"NASDAQ",priceRange:"$16–$19", shares:"7.0M",  date:"2026-04-15",status:"UPCOMING",sector:"AEROSPACE"},
  {symbol:"CLNR",  company:"CLEARNER ENERGY CORP",   exchange:"NYSE",  priceRange:"$8–$11",  shares:"15M",   date:"2026-04-22",status:"FILED",   sector:"CLEAN ENERGY"},
  {symbol:"AXON2", company:"AXON NEUROSCIENCE INC",  exchange:"NASDAQ",priceRange:"TBD",     shares:"9.5M",  date:"Q2 2026",   status:"FILED",   sector:"BIOTECH"},
  {symbol:"DEFY",  company:"DEFY TECHNOLOGIES",      exchange:"NASDAQ",priceRange:"$22–$26", shares:"6.0M",  date:"2026-02-12",status:"PRICED",  sector:"CYBERSEC"},
  {symbol:"ZETA",  company:"ZETA DATA PLATFORMS",    exchange:"NYSE",  priceRange:"$17",     shares:"8.5M",  date:"2026-02-05",status:"PRICED",  sector:"DATA"},
  {symbol:"FLUX",  company:"FLUX SEMICONDUCTOR",     exchange:"NASDAQ",priceRange:"$31",     shares:"5.5M",  date:"2026-01-28",status:"TRADING", sector:"SEMICON"},
  {symbol:"ORBIT", company:"ORBIT SPACE SYSTEMS",    exchange:"NYSE",  priceRange:"$19",     shares:"11M",   date:"2026-01-20",status:"TRADING", sector:"AEROSPACE"},
  {symbol:"NEXUS", company:"NEXUS BIOMEDICAL",       exchange:"NASDAQ",priceRange:"$14",     shares:"7.2M",  date:"2026-01-14",status:"TRADING", sector:"BIOTECH"},
];

export function IPOPanel(){
  const [ipos,setIpos]=useState(STATIC_IPOS);
  const [loading,setLoading]=useState(false);
  const [isLive,setIsLive]=useState(false);
  const [filter,setFilter]=useState("ALL");
  const statusColor={UPCOMING:C.orange,FILED:C.yellow,PRICED:C.blue,TRADING:C.green};
  const statuses=["ALL","UPCOMING","FILED","PRICED","TRADING"];

  async function fetchLive(){
    setLoading(true);
    const data=await fetchIPOCalendar();
    if(data&&data.length>0){
      const mapped=data.map(r=>({
        symbol:r.symbol||"—",
        company:r.company||r.companyName||"—",
        exchange:r.exchange||"—",
        priceRange:r.priceRange||r.offerPrice||"TBD",
        shares:r.shares||"—",
        date:r.date||r.ipoDate||"—",
        status:r.status||"UPCOMING",
        sector:r.sector||"—",
      }));
      setIpos([...mapped,...STATIC_IPOS].slice(0,30));
      setIsLive(true);
    }
    setLoading(false);
  }

  useEffect(()=>{fetchLive();},[]);

  const filtered=filter==="ALL"?ipos:ipos.filter(i=>i.status===filter);
  const totalRaise=ipos.filter(i=>i.status==="UPCOMING"||i.status==="FILED").length;

  return(
    <div style={{display:"flex",flexDirection:"column",height:"100%"}}>
      {/* Header stats */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:"2px",padding:"4px",flexShrink:0}}>
        {[
          {l:"IPOs PRÉVUES",v:ipos.filter(i=>i.status==="UPCOMING").length,c:C.orange},
          {l:"EN COURS (FILED)",v:ipos.filter(i=>i.status==="FILED").length,c:C.yellow},
          {l:"PRICÉES",v:ipos.filter(i=>i.status==="PRICED").length,c:C.blue},
          {l:"EN TRADING",v:ipos.filter(i=>i.status==="TRADING").length,c:C.green},
        ].map(s=>(
          <div key={s.l} style={{background:C.panel3,border:`1px solid ${C.border2}`,padding:"6px 10px"}}>
            <div style={{color:C.dim,fontSize:8,letterSpacing:"0.1em",marginBottom:3}}>{s.l}</div>
            <div style={{color:s.c,fontSize:18,fontWeight:"bold"}}>{s.v}</div>
          </div>
        ))}
      </div>
      {/* Controls */}
      <div style={{display:"flex",gap:3,padding:"4px 8px",borderBottom:`1px solid ${C.border}`,flexShrink:0,flexWrap:"wrap",alignItems:"center"}}>
        {statuses.map(s=>(
          <button key={s} onClick={()=>setFilter(s)} style={{
            background:filter===s?"#0e1828":"transparent",
            border:`1px solid ${filter===s?C.orange:C.border}`,
            color:filter===s?C.orange:C.dim,
            fontFamily:"'Courier New',monospace",fontSize:9,padding:"2px 7px",cursor:"pointer"
          }}>{s}</button>
        ))}
        <div style={{marginLeft:"auto",display:"flex",alignItems:"center",gap:8}}>
          <span style={{color:isLive?C.green:C.dim,fontSize:8}}>{isLive?"● YAHOO LIVE":"● DONNÉES LOCALES"}</span>
          <button onClick={fetchLive} disabled={loading} style={{background:"#0a1020",border:`1px solid ${C.blue}`,color:loading?C.dim:C.blue,fontFamily:"'Courier New',monospace",fontSize:9,padding:"2px 8px",cursor:"pointer"}}>
            {loading?"...":"⟳ MAJ"}
          </button>
        </div>
      </div>
      {/* Table */}
      <div style={{overflow:"auto",flex:1}}>
        <table style={{width:"100%",borderCollapse:"collapse",fontSize:10}}>
          <thead><tr style={{background:"#070c14",position:"sticky",top:0,zIndex:1}}>
            {["TICKER","ENTREPRISE","SECTEUR","BOURSE","PRIX / RANGE","ACTIONS","DATE","STATUT"].map((h,i)=>(
              <th key={h} style={{padding:"5px 8px",color:C.dim,textAlign:i<3?"left":"right",borderBottom:`1px solid ${C.border}`,fontWeight:"normal",fontSize:8,letterSpacing:"0.08em",whiteSpace:"nowrap"}}>{h}</th>
            ))}
          </tr></thead>
          <tbody>
            {filtered.map((ipo,i)=>{
              const sc=statusColor[ipo.status]||C.dim;
              return(
                <tr key={i} style={{borderBottom:`1px solid ${C.border}22`}}
                  onMouseEnter={e=>e.currentTarget.style.background="#0e1826"}
                  onMouseLeave={e=>e.currentTarget.style.background=""}>
                  <td style={{padding:"6px 8px",color:C.orange,fontWeight:"bold"}}>{ipo.symbol}</td>
                  <td style={{padding:"6px 8px",color:C.textBright,maxWidth:180}}>{ipo.company}</td>
                  <td style={{padding:"6px 8px"}}>
                    <span style={{background:C.border2+"88",border:`1px solid ${C.border2}`,color:C.cyan,fontSize:8,padding:"1px 5px",letterSpacing:"0.06em"}}>{ipo.sector}</span>
                  </td>
                  <td style={{padding:"6px 8px",textAlign:"right",color:C.dim}}>{ipo.exchange}</td>
                  <td style={{padding:"6px 8px",textAlign:"right",color:C.yellow,fontWeight:"bold"}}>{ipo.priceRange}</td>
                  <td style={{padding:"6px 8px",textAlign:"right",color:C.text}}>{ipo.shares}</td>
                  <td style={{padding:"6px 8px",textAlign:"right",color:C.text}}>{ipo.date}</td>
                  <td style={{padding:"6px 8px",textAlign:"right"}}>
                    <span style={{color:sc,border:`1px solid ${sc}44`,fontSize:8,padding:"2px 6px",fontWeight:"bold",letterSpacing:"0.08em"}}>{ipo.status}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div style={{padding:"4px 10px",borderTop:`1px solid ${C.border}`,color:C.dim,fontSize:8,flexShrink:0}}>
        Sources: Yahoo Finance IPO Calendar · SEC EDGAR S-1 Filings · Données locales en fallback
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   EARNINGS / FINANCIAL REPORTS PANEL
══════════════════════════════════════════════ */
const STATIC_EARNINGS=[
  {ticker:"NVDA", company:"NVIDIA CORP",     date:"2026-02-26",time:"AMC",epsEst:"$0.84",epsActual:"$0.89",surprise:"+6.0%",rev:"$39.3B",beat:true},
  {ticker:"MSFT", company:"MICROSOFT",       date:"2026-02-26",time:"AMC",epsEst:"$3.14",epsActual:"$3.23",surprise:"+2.9%",rev:"$69.6B",beat:true},
  {ticker:"GOOGL",company:"ALPHABET",        date:"2026-02-27",time:"AMC",epsEst:"$2.01",epsActual:"$2.15",surprise:"+7.0%",rev:"$96.5B",beat:true},
  {ticker:"AMZN", company:"AMAZON",          date:"2026-02-28",time:"AMC",epsEst:"$1.48",epsActual:"$1.86",surprise:"+25.7%",rev:"$187B",beat:true},
  {ticker:"META",  company:"META PLATFORMS", date:"2026-03-05",time:"AMC",epsEst:"$6.65",epsActual:"—",    surprise:"—",    rev:"—",   beat:null},
  {ticker:"AAPL", company:"APPLE INC",       date:"2026-03-05",time:"AMC",epsEst:"$2.35",epsActual:"—",    surprise:"—",    rev:"—",   beat:null},
  {ticker:"TSLA", company:"TESLA INC",       date:"2026-03-12",time:"AMC",epsEst:"$0.58",epsActual:"—",    surprise:"—",    rev:"—",   beat:null},
  {ticker:"JPM",  company:"JPMORGAN CHASE",  date:"2026-03-17",time:"BMO",epsEst:"$4.60",epsActual:"—",    surprise:"—",    rev:"—",   beat:null},
  {ticker:"GS",   company:"GOLDMAN SACHS",   date:"2026-03-18",time:"BMO",epsEst:"$10.20",epsActual:"—",   surprise:"—",    rev:"—",   beat:null},
  {ticker:"LLY",  company:"ELI LILLY",       date:"2026-03-19",time:"BMO",epsEst:"$5.48",epsActual:"—",    surprise:"—",    rev:"—",   beat:null},
  {ticker:"ORCL", company:"ORACLE CORP",     date:"2026-03-24",time:"AMC",epsEst:"$1.61",epsActual:"—",    surprise:"—",    rev:"—",   beat:null},
  {ticker:"XOM",  company:"EXXON MOBIL",     date:"2026-04-02",time:"BMO",epsEst:"$1.94",epsActual:"—",    surprise:"—",    rev:"—",   beat:null},
];

export function EarningsPanel(){
  const [earnings,setEarnings]=useState(STATIC_EARNINGS);
  const [loading,setLoading]=useState(false);
  const [isLive,setIsLive]=useState(false);
  const [filter,setFilter]=useState("ALL");
  const today=new Date();
  const todayStr=today.toISOString().split("T")[0];

  async function fetchLive(){
    setLoading(true);
    const data=await fetchEarningsCalendar();
    if(data&&data.length>3){
      const merged=[...data.map(r=>({...r,beat:r.epsActual&&r.epsEst?parseFloat(r.epsActual)>=parseFloat(r.epsEst):null})),...STATIC_EARNINGS].slice(0,40);
      const seen=new Set();
      const deduped=merged.filter(e=>{if(seen.has(e.ticker))return false;seen.add(e.ticker);return true;});
      setEarnings(deduped);
      setIsLive(true);
    }
    setLoading(false);
  }
  useEffect(()=>{fetchLive();},[]);

  const upcoming=earnings.filter(e=>!e.epsActual||e.epsActual==="—");
  const reported=earnings.filter(e=>e.epsActual&&e.epsActual!=="—");
  const filtered=filter==="UPCOMING"?upcoming:filter==="REPORTED"?reported:earnings;
  const beatCount=reported.filter(e=>e.beat===true).length;
  const missCount=reported.filter(e=>e.beat===false).length;

  return(
    <div style={{display:"flex",flexDirection:"column",height:"100%"}}>
      {/* Stats */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:"2px",padding:"4px",flexShrink:0}}>
        {[
          {l:"À VENIR",v:upcoming.length,c:C.orange},
          {l:"RAPPORTÉS",v:reported.length,c:C.text},
          {l:"BEAT ESTIM.",v:beatCount,c:C.green},
          {l:"MISS ESTIM.",v:missCount,c:C.red},
        ].map(s=>(
          <div key={s.l} style={{background:C.panel3,border:`1px solid ${C.border2}`,padding:"6px 10px"}}>
            <div style={{color:C.dim,fontSize:8,letterSpacing:"0.1em",marginBottom:3}}>{s.l}</div>
            <div style={{color:s.c,fontSize:18,fontWeight:"bold"}}>{s.v}</div>
          </div>
        ))}
      </div>
      {/* Controls */}
      <div style={{display:"flex",gap:3,padding:"4px 8px",borderBottom:`1px solid ${C.border}`,flexShrink:0,alignItems:"center",flexWrap:"wrap"}}>
        {["ALL","UPCOMING","REPORTED"].map(f=>(
          <button key={f} onClick={()=>setFilter(f)} style={{
            background:filter===f?"#0e1828":"transparent",
            border:`1px solid ${filter===f?C.orange:C.border}`,
            color:filter===f?C.orange:C.dim,
            fontFamily:"'Courier New',monospace",fontSize:9,padding:"2px 7px",cursor:"pointer"
          }}>{f}</button>
        ))}
        <div style={{marginLeft:"auto",display:"flex",gap:8,alignItems:"center"}}>
          <span style={{color:isLive?C.green:C.dim,fontSize:8}}>{isLive?"● YAHOO LIVE":"● DONNÉES LOCALES"}</span>
          <button onClick={fetchLive} disabled={loading} style={{background:"#0a1020",border:`1px solid ${C.blue}`,color:loading?C.dim:C.blue,fontFamily:"'Courier New',monospace",fontSize:9,padding:"2px 8px",cursor:"pointer"}}>
            {loading?"...":"⟳ MAJ"}
          </button>
        </div>
      </div>
      {/* Table */}
      <div style={{overflow:"auto",flex:1}}>
        <table style={{width:"100%",borderCollapse:"collapse",fontSize:10}}>
          <thead><tr style={{background:"#070c14",position:"sticky",top:0,zIndex:1}}>
            {["TICKER","ENTREPRISE","DATE","HEURE","EPS EST.","EPS RÉEL","SURPRISE","REVENU","RÉSULTAT"].map((h,i)=>(
              <th key={h} style={{padding:"5px 8px",color:C.dim,textAlign:i<2?"left":"right",borderBottom:`1px solid ${C.border}`,fontWeight:"normal",fontSize:8,whiteSpace:"nowrap"}}>{h}</th>
            ))}
          </tr></thead>
          <tbody>
            {filtered.map((e,i)=>{
              const isPast=e.date&&e.date<todayStr;
              return(
                <tr key={i} style={{borderBottom:`1px solid ${C.border}22`,opacity:isPast&&e.beat===null?0.6:1}}
                  onMouseEnter={ev=>ev.currentTarget.style.background="#0e1826"}
                  onMouseLeave={ev=>ev.currentTarget.style.background=""}>
                  <td style={{padding:"5px 8px",color:C.orange,fontWeight:"bold"}}>{e.ticker}</td>
                  <td style={{padding:"5px 8px",color:C.text,fontSize:9}}>{e.company}</td>
                  <td style={{padding:"5px 8px",textAlign:"right",color:e.date===todayStr?C.yellow:C.dim,fontWeight:e.date===todayStr?"bold":"normal"}}>{e.date}</td>
                  <td style={{padding:"5px 8px",textAlign:"right"}}>
                    <span style={{color:e.time==="BMO"?C.cyan:C.orange,fontSize:9,border:`1px solid ${e.time==="BMO"?C.cyan+"33":C.orange+"33"}`,padding:"1px 4px"}}>{e.time||"—"}</span>
                  </td>
                  <td style={{padding:"5px 8px",textAlign:"right",color:C.dim}}>{e.epsEst}</td>
                  <td style={{padding:"5px 8px",textAlign:"right",color:e.epsActual&&e.epsActual!=="—"?C.textBright:C.dim+"66",fontWeight:"bold"}}>{e.epsActual||"—"}</td>
                  <td style={{padding:"5px 8px",textAlign:"right",color:e.beat===true?C.green:e.beat===false?C.red:C.dim}}>{e.surprise||"—"}</td>
                  <td style={{padding:"5px 8px",textAlign:"right",color:C.text}}>{e.rev||"—"}</td>
                  <td style={{padding:"5px 8px",textAlign:"right"}}>
                    {e.beat===true&&<span style={{color:C.green,border:`1px solid ${C.green}44`,fontSize:8,padding:"2px 5px",fontWeight:"bold"}}>▲ BEAT</span>}
                    {e.beat===false&&<span style={{color:C.red,border:`1px solid ${C.red}44`,fontSize:8,padding:"2px 5px",fontWeight:"bold"}}>▼ MISS</span>}
                    {e.beat===null&&<span style={{color:C.dim,fontSize:8,padding:"2px 5px"}}>EN ATTENTE</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div style={{padding:"4px 10px",borderTop:`1px solid ${C.border}`,color:C.dim,fontSize:8,display:"flex",gap:10,flexShrink:0}}>
        <span>BMO = Before Market Open · AMC = After Market Close</span>
        <span style={{marginLeft:"auto"}}>Source: Yahoo Finance Earnings Calendar</span>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   TOP MOVERS PANEL
══════════════════════════════════════════════ */
export function TopMovers({assets,onGo}){
  const gainers=[...assets].sort((a,b)=>b.change-a.change).slice(0,12);
  const losers=[...assets].sort((a,b)=>a.change-b.change).slice(0,12);
  return(
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"3px",height:"100%",overflow:"hidden"}}>
      {[{title:"TOP GAINERS",items:gainers,color:C.green},{title:"TOP LOSERS",items:losers,color:C.red}].map(({title,items,color})=>(
        <div key={title} style={{background:C.panel3,border:`1px solid ${C.border}`,display:"flex",flexDirection:"column",overflow:"hidden"}}>
          <div style={{padding:"5px 10px",borderBottom:`1px solid ${C.border}`,color,fontSize:9,letterSpacing:"0.12em",flexShrink:0}}>{title}</div>
          <div style={{overflow:"auto",flex:1}}>
            <table style={{width:"100%",borderCollapse:"collapse",fontSize:11}}>
              <thead><tr style={{background:"#080d14",position:"sticky",top:0}}>
                {["#","TICKER","NOM","PRIX","VAR%"].map((h,i)=>(
                  <th key={h} style={{padding:"4px 8px",color:C.dim,textAlign:i<3?"left":"right",borderBottom:`1px solid ${C.border}`,fontWeight:"normal",fontSize:9}}>{h}</th>
                ))}
              </tr></thead>
              <tbody>{items.map((a,i)=>(
                <tr key={a.ticker} onClick={()=>onGo(a.ticker)} style={{borderBottom:`1px solid ${C.border}22`,cursor:"pointer"}}
                  onMouseEnter={e=>e.currentTarget.style.background="#0e1826"} onMouseLeave={e=>e.currentTarget.style.background=""}>
                  <td style={{padding:"5px 8px",color:C.dim}}>{i+1}</td>
                  <td style={{padding:"5px 8px",color:C.orange,fontWeight:"bold"}}>{a.ticker}</td>
                  <td style={{padding:"5px 8px",color:C.dim,fontSize:9}}>{a.name.substring(0,16)}</td>
                  <td style={{padding:"5px 8px",textAlign:"right",color:C.textBright}}>{fmtPrice(a.price,a.cat)}</td>
                  <td style={{padding:"5px 8px",textAlign:"right",color:a.change>=0?C.green:C.red,fontWeight:"bold"}}>
                    {a.change>=0?"+":""}{a.change.toFixed(2)}%
                  </td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}
/* ── HELP INLINE PANEL ── */
export function HelpPanelInline(){
  const [tab,setTab]=useState("CMDS");
  const BB_FUNCTIONS={
    "NAVIGATION & MARCHÉ":[
      {m:"OVERVIEW",d:"Vue d'ensemble — tous les marchés"},
      {m:"TOP",d:"Top gainers & losers du jour"},
      {m:"WEI",d:"World Equity Indices — surveillance globale"},
      {m:"GMM",d:"Monitor des mouvements majeurs globaux"},
      {m:"NEWS",d:"Flux news géopolitique & macro live (RSS)"},
    ],
    "ANALYSE ACTIONS":[
      {m:"EQUITY / EQTY",d:"Moniteur actions — toutes les equities"},
      {m:"[TICKER] <GO>",d:"Fiche entreprise complète (ex: AAPL, NVDA, TSLA)"},
      {m:"DES",d:"Description & overview d'une société"},
      {m:"FA",d:"Etats financiers & données fondamentales"},
      {m:"ERN",d:"Résumé des earnings & bénéfices"},
      {m:"TOP / MOVERS",d:"Top gainers & losers en temps réel"},
      {m:"EQS",d:"Equity screening — filtrer par critères"},
      {m:"RV",d:"Comparer un titre à ses pairs (ratios)"},
      {m:"ANR",d:"Recommandations analystes & price targets"},
    ],
    "FOREX & TAUX":[
      {m:"FX / FOREX",d:"Moniteur toutes les paires de devises"},
      {m:"EURUSD <GO>",d:"Charger une paire FX directement"},
      {m:"BONDS / RATES",d:"Obligations gouvernementales & yields"},
      {m:"FXC",d:"Matrix de taux de change croisés"},
      {m:"FXFC",d:"Prévisions de taux de change"},
      {m:"BTMM",d:"Environnement taux d'intérêt d'un pays"},
    ],
    "COMMODITÉS & ÉNERGIE":[
      {m:"CMDTY / GOLD / OIL",d:"Moniteur commodités (or, pétrole, gaz)"},
      {m:"XAUUSD <GO>",d:"Gold spot USD"},
      {m:"CL1 <GO>",d:"Crude oil WTI front-month"},
      {m:"BOIL",d:"Vue globale pétrole & produits raffinés"},
      {m:"BGAS",d:"Prix gaz naturel Amérique du Nord"},
      {m:"GLCO",d:"Performance commodités globales"},
    ],
    "CRYPTO":[
      {m:"CRYPTO / COIN",d:"Moniteur crypto en temps réel"},
      {m:"BTC <GO>",d:"Bitcoin — fiche complète + news"},
      {m:"ETH <GO>",d:"Ethereum — fiche complète + news"},
      {m:"SOL <GO>",d:"Solana"},
    ],
    "MACRO & ÉCONOMIE":[
      {m:"FED",d:"Activités Fed US — taux, minutes, projections"},
      {m:"ECO",d:"Calendrier économique — releases à venir"},
      {m:"ECST",d:"Données économiques multi-sources"},
      {m:"ECFC",d:"Prévisions économiques comparées"},
      {m:"ECWB",d:"Standardisation données éco"},
      {m:"CENB",d:"Portails banques centrales internationales"},
    ],
    "PORTFOLIO & TRADING":[
      {m:"GP",d:"Portfolio simulator — capital $1,000 de départ"},
      {m:"PORT",d:"Analyser perf portfolio, scénarios, exposition"},
      {m:"PRTU",d:"Créer & gérer portfolios pour analyse"},
      {m:"EQBT",d:"Backtesting de stratégies fondamentales"},
    ],
    "IA & ASSISTANT":[
      {m:"CHAT / AI",d:"Assistant IA financier — requiert clé API Anthropic"},
      {m:"NEWS <GO>",d:"Flux RSS live multi-sources (sans clé API)"},
    ],
    "OUTILS":[
      {m:"HELP / ?",d:"Ce guide & commandes"},
    ],
  };

  const tabStyle=(t)=>({
    background:tab===t?"#131f2d":"transparent",
    border:`1px solid ${tab===t?C.orange:C.border}`,
    color:tab===t?C.orange:C.dim,
    fontFamily:"'Courier New',monospace",fontSize:9,padding:"3px 8px",cursor:"pointer"
  });

  const Row=({m,d,i})=>(
    <tr style={{borderBottom:`1px solid ${C.border}22`,background:i%2===0?"transparent":"#0a0f1811"}}>
      <td style={{padding:"5px 10px",color:C.orange,fontWeight:"bold",whiteSpace:"nowrap",width:180}}>{m}</td>
      <td style={{padding:"5px 10px",color:C.text,fontSize:10}}>{d}</td>
    </tr>
  );

  return(
    <div style={{overflow:"auto",height:"100%"}}>
      {/* Header */}
      <div style={{background:"#080d14",borderBottom:`2px solid ${C.orange}`,padding:"10px 14px",position:"sticky",top:0,zIndex:2}}>
        <div style={{color:C.orange,fontSize:14,fontWeight:"bold",letterSpacing:"0.2em",marginBottom:4}}>OnlyFed TERMINAL — GUIDE COMPLET</div>
        <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>
          {["CMDS","BLOOMBERG","NEWS","SOURCES","API"].map(t=>(
            <button key={t} onClick={()=>setTab(t)} style={tabStyle(t)}>{t}</button>
          ))}
        </div>
      </div>

      <div style={{padding:"10px 14px"}}>
      {/* ── TAB: COMMANDES OnlyFed ── */}
      {tab==="CMDS"&&(
        <>
          <div style={{color:C.dim,fontSize:10,marginBottom:10}}>Tapez une commande dans la barre en haut → ENTRÉE ou GO. Cliquez sur F1–F11 pour accès rapide.</div>
          <table style={{width:"100%",borderCollapse:"collapse",fontSize:11,marginBottom:14}}>
            <thead><tr style={{background:"#080d14",position:"sticky",top:44}}>
              {["F-KEY","COMMANDE","ALIAS","DESCRIPTION"].map(h=>(
                <th key={h} style={{padding:"5px 10px",color:C.dim,textAlign:"left",borderBottom:`1px solid ${C.border2}`,fontWeight:"normal",fontSize:9}}>{h}</th>
              ))}
            </tr></thead>
            <tbody>{COMMANDS_LIST.map((c,i)=>(
              <tr key={i} style={{borderBottom:`1px solid ${C.border}22`,background:i%2?"transparent":"#0a0f1811"}}>
                <td style={{padding:"5px 10px",color:C.yellow,whiteSpace:"nowrap"}}>{c.key}</td>
                <td style={{padding:"5px 10px",color:C.orange,fontWeight:"bold"}}>{c.cmd}</td>
                <td style={{padding:"5px 10px",color:C.dim,fontSize:10}}>{c.alias}</td>
                <td style={{padding:"5px 10px",color:C.text,fontSize:10}}>{c.desc}</td>
              </tr>
            ))}</tbody>
          </table>
          <div style={{color:C.orange,fontSize:10,letterSpacing:"0.1em",marginBottom:8}}>EXEMPLES RAPIDES</div>
          <div style={{display:"flex",flexWrap:"wrap",gap:5}}>
            {["ETH <GO>","BTC <GO>","AAPL <GO>","NVDA <GO>","TSLA <GO>","EURUSD <GO>","XAUUSD <GO>","CL1 <GO>","GP <GO>","CHAT <GO>","NEWS <GO>","TOP <GO>"].map(ex=>(
              <span key={ex} style={{background:"#0a1520",border:`1px solid ${C.border2}`,padding:"3px 9px",color:C.blue,fontSize:10}}>{ex}</span>
            ))}
          </div>
        </>
      )}

      {/* ── TAB: FONCTIONS BLOOMBERG ── */}
      {tab==="BLOOMBERG"&&(
        <>
          <div style={{color:C.dim,fontSize:10,marginBottom:10}}>Référence des fonctions Bloomberg correspondantes disponibles sur OnlyFed :</div>
          {Object.entries(BB_FUNCTIONS).map(([cat,fns])=>(
            <div key={cat} style={{marginBottom:12}}>
              <div style={{color:C.orange,fontSize:9,letterSpacing:"0.12em",marginBottom:4,paddingBottom:3,borderBottom:`1px solid ${C.border}`}}>{cat}</div>
              <table style={{width:"100%",borderCollapse:"collapse",fontSize:10}}>
                <tbody>{fns.map((f,i)=><Row key={i} m={f.m} d={f.d} i={i}/>)}</tbody>
              </table>
            </div>
          ))}
        </>
      )}

      {/* ── TAB: NEWS ── */}
      {tab==="NEWS"&&(
        <div style={{fontSize:11,lineHeight:1.8,color:C.text}}>
          <div style={{color:C.orange,fontSize:11,marginBottom:10,letterSpacing:"0.1em"}}>▸ SYSTÈME DE NEWS EN TEMPS RÉEL</div>
          <div style={{background:"#0a1a0a",border:`1px solid ${C.green}44`,padding:"10px 14px",marginBottom:12}}>
            <div style={{color:C.green,fontSize:10,marginBottom:4}}>● FONCTIONNEMENT</div>
            Les news sont récupérées en direct depuis des flux RSS de sources journalistiques réelles (Reuters, CNBC, BBC, FT, WSJ, Yahoo Finance, etc.). Le système utilise <span style={{color:C.yellow}}>3 proxies CORS en cascade</span> pour maximiser la fiabilité :<br/>
            <span style={{color:C.cyan}}>allorigins.win</span> → <span style={{color:C.cyan}}>corsproxy.io</span> → <span style={{color:C.cyan}}>rss2json.com</span><br/>
            Rafraîchissement automatique toutes les <span style={{color:C.yellow}}>3 minutes</span>. Jusqu'à <span style={{color:C.yellow}}>60 articles</span> de <span style={{color:C.yellow}}>15 sources</span>.
          </div>
          <div style={{background:"#1a0a0a",border:`1px solid ${C.red}44`,padding:"10px 14px",marginBottom:12}}>
            <div style={{color:C.red,fontSize:10,marginBottom:4}}>⚠ POURQUOI PARFOIS PAS DE NEWS 2026 ?</div>
            • Certains proxies CORS peuvent être temporairement indisponibles<br/>
            • Les RSS de Reuters/CNBC bloquent parfois les proxies via leurs règles CDN<br/>
            • En cas d'échec total, le terminal affiche les news de fallback statiques<br/>
            • <span style={{color:C.yellow}}>Solution</span> : cliquer sur ⟳ pour forcer un rechargement, ou attendre le prochain cycle (3min)
          </div>
          <div style={{color:C.orange,fontSize:10,marginBottom:6,letterSpacing:"0.1em"}}>▸ CLASSIFICATION AUTOMATIQUE</div>
          {[
            {cat:"GEOPOLITICS",color:"#ff4560",kw:"ukraine, russia, iran, israel, nato, war, missile, election..."},
            {cat:"MACRO",      color:"#e8a020",kw:"fed, rate, inflation, cpi, gdp, ecb, boj, payroll, imf..."},
            {cat:"MARKETS",    color:"#00d97e",kw:"(défaut si aucune autre catégorie ne correspond)"},
            {cat:"ENERGY",     color:"#ffdd44",kw:"oil, crude, opec, gas, brent, wti, energy, solar..."},
            {cat:"TECH",       color:"#a060ff",kw:"nvidia, openai, apple, ai, chip, semiconductor, ipo..."},
            {cat:"CRYPTO",     color:"#3a8fff",kw:"bitcoin, ethereum, crypto, blockchain, token, defi..."},
          ].map(c=>(
            <div key={c.cat} style={{display:"flex",gap:10,marginBottom:4,alignItems:"baseline"}}>
              <span style={{color:c.color,fontSize:9,border:`1px solid ${c.color}44`,padding:"1px 5px",flexShrink:0,width:80,textAlign:"center"}}>{c.cat}</span>
              <span style={{color:C.dim,fontSize:9}}>{c.kw}</span>
            </div>
          ))}
        </div>
      )}

      {/* ── TAB: SOURCES ── */}
      {tab==="SOURCES"&&(
        <>
          <div style={{color:C.dim,fontSize:10,marginBottom:10}}>Toutes les sources de données utilisées par OnlyFed Terminal :</div>
          {[
            {title:"PRIX LIVE — CRYPTOS & MÉTAUX",color:C.green,items:[
              {src:"CoinGecko API",url:"coingecko.com",covers:"BTC, ETH, SOL, BNB, GOLD (XAU)",status:"FREE · LIVE"},
            ]},
            {title:"PRIX LIVE — FOREX",color:C.cyan,items:[
              {src:"Frankfurter API",url:"frankfurter.app",covers:"EUR, GBP, JPY, CNY, + 30 devises vs USD",status:"FREE · LIVE"},
            ]},
            {title:"PRIX — ACTIONS & INDICES",color:C.blue,items:[
              {src:"Yahoo Finance API",url:"finance.yahoo.com",covers:"SPX, NDX, DJI, AAPL, MSFT, NVDA...",status:"GRATUIT · CORS limité"},
            ]},
            {title:"FLUX NEWS RSS",color:C.orange,items:[
              {src:"Reuters Top News",url:"feeds.reuters.com",covers:"Breaking world & business news",status:"RSS LIVE"},
              {src:"CNBC Markets",url:"cnbc.com",covers:"US markets, tech, economy",status:"RSS LIVE"},
              {src:"BBC Business/World",url:"bbc.co.uk",covers:"International & business",status:"RSS LIVE"},
              {src:"Financial Times",url:"ft.com",covers:"Global finance & markets",status:"RSS LIVE"},
              {src:"MarketWatch",url:"marketwatch.com",covers:"US markets top stories",status:"RSS LIVE"},
              {src:"WSJ Markets/Business",url:"wsj.com",covers:"Wall Street Journal feeds",status:"RSS LIVE"},
              {src:"Yahoo Finance",url:"finance.yahoo.com",covers:"Finance news feed",status:"RSS LIVE"},
              {src:"Sky News World",url:"skynews.com",covers:"International news",status:"RSS LIVE"},
              {src:"NY Times Business",url:"nytimes.com",covers:"Business section",status:"RSS LIVE"},
            ]},
          ].map(section=>(
            <div key={section.title} style={{marginBottom:14}}>
              <div style={{color:section.color,fontSize:9,letterSpacing:"0.12em",marginBottom:6,paddingBottom:3,borderBottom:`1px solid ${C.border}`}}>{section.title}</div>
              {section.items.map((item,i)=>(
                <div key={i} style={{display:"flex",gap:10,padding:"5px 8px",background:"#0a1020",border:`1px solid ${C.border}`,marginBottom:3,flexWrap:"wrap",alignItems:"center"}}>
                  <span style={{color:C.textBright,fontSize:10,fontWeight:"bold",minWidth:140}}>{item.src}</span>
                  <span style={{color:C.dim,fontSize:9,flex:1}}>{item.covers}</span>
                  <span style={{color:C.green,fontSize:8,border:`1px solid ${C.green}44`,padding:"1px 5px",flexShrink:0}}>{item.status}</span>
                </div>
              ))}
            </div>
          ))}
        </>
      )}

      {/* ── TAB: API ── */}
      {tab==="API"&&(
        <div style={{fontSize:11,lineHeight:1.8,color:C.text}}>
          <div style={{color:C.orange,fontSize:11,marginBottom:10,letterSpacing:"0.1em"}}>▸ CLÉ API ANTHROPIC (OPTIONNELLE)</div>
          <div style={{background:"#0a0820",border:`1px solid ${C.purple}44`,padding:"12px 14px",marginBottom:12}}>
            <div style={{color:C.purple,fontSize:10,marginBottom:6}}>FONCTIONS QUI NÉCESSITENT UNE CLÉ API :</div>
            <div style={{display:"flex",flexDirection:"column",gap:6}}>
              {[
                {cmd:"CHAT / AI",desc:"Assistant IA financier avec accès web temps réel"},
                {cmd:"[TICKER] <GO>",desc:"Fiche entreprise complète (métriques, earnings, news IA)"},
              ].map(item=>(
                <div key={item.cmd} style={{display:"flex",gap:10,alignItems:"center"}}>
                  <span style={{color:C.orange,fontWeight:"bold",width:120,flexShrink:0}}>{item.cmd}</span>
                  <span style={{color:C.dim,fontSize:10}}>{item.desc}</span>
                </div>
              ))}
            </div>
          </div>
          <div style={{color:C.orange,fontSize:10,marginBottom:6}}>▸ COMMENT OBTENIR UNE CLÉ :</div>
          <div style={{color:C.text,fontSize:10,lineHeight:2}}>
            1. Allez sur <span style={{color:C.blue}}>console.anthropic.com</span><br/>
            2. Créez un compte (gratuit)<br/>
            3. Dans API Keys → <span style={{color:C.green}}>Create Key</span><br/>
            4. Copiez la clé <span style={{color:C.yellow}}>sk-ant-api03-...</span><br/>
            5. Dans OnlyFed : cliquez sur <span style={{color:C.blue}}>⚙ API KEY</span> en haut à droite<br/>
            6. Collez votre clé → ✓ pour sauvegarder (stockée localement dans le navigateur)
          </div>
          <div style={{background:"#0a1520",border:`1px solid ${C.border2}`,padding:"10px 14px",marginTop:10}}>
            <div style={{color:C.dim,fontSize:9}}>💡 Le modèle utilisé est <span style={{color:C.orange}}>claude-opus-4-5</span> avec web search activé. Les fonctions sans clé (News, Prix live, Portfolio) fonctionnent entièrement sans clé API.</div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}