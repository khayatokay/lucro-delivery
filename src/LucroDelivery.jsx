import { useState, useEffect, useRef, useContext, createContext, useCallback } from "react";
import {
  Home, Calculator, Package, ShoppingBag, MoreHorizontal, ArrowLeft,
  TrendingUp, Edit2, Trash2, Copy, Star, Archive, ChevronRight,
  Plus, Minus, Search, BarChart2, Download, Upload, Settings,
  AlertTriangle, CheckCircle, BookOpen, Save, RotateCcw, Zap,
  DollarSign, Percent, Clock, Tag, Moon, Sun, Wifi, WifiOff
} from "lucide-react";
import { DesktopSidebar } from './DesktopSidebar.jsx'

/* ─── THEME CONTEXT ──────────────────────────────────────────────────────── */
const ThemeCtx = createContext("light");
const AccentCtx = createContext({primary:"#B3261E",dark:"#8B1A14",darker:"#5C1009",light:"#FCE8E6"});
function useC() {
  const t = useContext(ThemeCtx);
  return t === "dark" ? CD : CL;
}
function useAccent(){return useContext(AccentCtx);}

/* ─── LIGHT COLORS ───────────────────────────────────────────────────────── */
const CL = {
  red:"#B3261E", redD:"#8B1A14", redL:"#FCE8E6",
  dark:"#111827", mid:"#374151", gray:"#6B7280", lgray:"#F3F4F6", border:"#E5E7EB",
  green:"#15803D", gL:"#DCFCE7", gB:"#86EFAC",
  yellow:"#B45309", yL:"#FEF3C7", yB:"#FDE68A",
  blue:"#1D4ED8", bL:"#EFF6FF", bB:"#BFDBFE",
  rred:"#DC2626", rL:"#FEE2E2",
  white:"#FFFFFF", bg:"#F3F4F6",
};

/* ─── DARK COLORS ────────────────────────────────────────────────────────── */
const CD = {
  red:"#EF4444", redD:"#DC2626", redL:"#3B1111",
  dark:"#F1F5F9", mid:"#CBD5E1", gray:"#94A3B8", lgray:"#1E293B", border:"#334155",
  green:"#4ADE80", gL:"#052E16", gB:"#166534",
  yellow:"#FBBF24", yL:"#422006", yB:"#78350F",
  blue:"#60A5FA", bL:"#172554", bB:"#1E40AF",
  rred:"#F87171", rL:"#3B1111",
  white:"#0F172A", bg:"#020617",
};

/* ─── FONTS & GLOBALS ────────────────────────────────────────────────────── */
const FONT_STYLE = (dark=false) => `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800;900&family=DM+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
  *{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent;}
  html,body,#root{width:100%;min-height:100vh;}
  body{font-family:'Plus Jakarta Sans',sans-serif;overscroll-behavior:none;-webkit-text-size-adjust:100%;background:${dark?"#020617":"#F3F4F6"};color:${dark?"#F1F5F9":"#111827"};}
  @supports(padding-bottom:env(safe-area-inset-bottom)){body{padding-bottom:env(safe-area-inset-bottom);}}
  input,select,textarea{color:inherit;}
  input[type=number]::-webkit-inner-spin-button,input[type=number]::-webkit-outer-spin-button{-webkit-appearance:none;}
  input[type=number]{-moz-appearance:textfield;}
  select{-webkit-appearance:none;}
  ::-webkit-scrollbar{width:3px;height:3px;}
  ::-webkit-scrollbar-thumb{background:${dark?"#334155":"#d1d5db"};border-radius:4px;}
  input::placeholder,textarea::placeholder{color:${dark?"#475569":"#9CA3AF"};}
  @keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
  @keyframes popIn{0%{transform:scale(.88);opacity:0}70%{transform:scale(1.04)}100%{transform:scale(1);opacity:1}}
  @keyframes fadeIn{from{opacity:0}to{opacity:1}}
  @keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}
  @keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(.8)}}
  @keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
  @keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
  @keyframes slideUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
  @keyframes glowPulse{0%,100%{box-shadow:0 0 0 0 rgba(179,38,30,.3)}50%{box-shadow:0 0 12px 4px rgba(179,38,30,.15)}}
  .au{animation:fadeUp .32s ease both}
  .ap{animation:popIn .38s cubic-bezier(.175,.885,.32,1.275) both}
  .ai{animation:fadeIn .22s ease both}
  .asu{animation:slideUp .35s cubic-bezier(.22,1,.36,1) both}
  .pulse{animation:pulse 1.4s ease infinite}
  .bounce{animation:bounce .6s ease infinite}
  .glow{animation:glowPulse 2s ease infinite}
`;

/* ─── INDEXEDDB ───────────────────────────────────────────────────────────── */
const DB_NAME="RafaLucroDelivery", DB_VER=9;
const STORES=["settings","products","recipes","combos","history","goals","opCosts","sales","priceHistory","suppliers","customCategories","scoreHistory","cardapios","lotes","estoque"];
function openDB(){
  return new Promise((res,rej)=>{
    const req=indexedDB.open(DB_NAME,DB_VER);
    req.onupgradeneeded=e=>{const db=e.target.result;STORES.forEach(s=>{if(!db.objectStoreNames.contains(s))db.createObjectStore(s,{keyPath:"id"});});};
    req.onsuccess=e=>res(e.target.result);req.onerror=e=>rej(e.target.error);
  });
}
async function dbGet(store,id){const db=await openDB();return new Promise((res,rej)=>{const tx=db.transaction(store,"readonly");const req=id?tx.objectStore(store).get(id):tx.objectStore(store).getAll();req.onsuccess=()=>res(req.result);req.onerror=()=>rej(req.error);});}
async function dbPut(store,data){const db=await openDB();return new Promise((res,rej)=>{const tx=db.transaction(store,"readwrite");tx.objectStore(store).put(data);tx.oncomplete=()=>res(true);tx.onerror=()=>rej(tx.error);});}
async function dbDelete(store,id){const db=await openDB();return new Promise((res,rej)=>{const tx=db.transaction(store,"readwrite");tx.objectStore(store).delete(id);tx.oncomplete=()=>res(true);tx.onerror=()=>rej(tx.error);});}
async function dbClear(store){const db=await openDB();return new Promise((res,rej)=>{const tx=db.transaction(store,"readwrite");tx.objectStore(store).clear();tx.oncomplete=()=>res(true);tx.onerror=()=>rej(tx.error);});}

/* ─── CALC LOGIC ──────────────────────────────────────────────────────────── */
function calcProduct(f){
  const custoTotal=(+f.custoBase||0)+(+f.embalagem||0)+(+f.outrosCustos||0)+(+f.taxaFixa||0)+(+f.custoFixoRateado||0)+(+f.comissaoInterna||0)+(+f.custoProducaoAdicional||0);
  const taxaOp=(+f.taxaPlataforma+(+f.taxaPagamento)+(+f.perdaEstimada||0))/100;
  const marg=(+f.margemDesejada)/100;
  if(taxaOp>=1||taxaOp+marg>=1)return null;
  const precoMinimo=custoTotal/(1-taxaOp);
  const precoIdeal=custoTotal/(1-taxaOp-marg);
  const totalTaxas=precoIdeal*taxaOp;
  const lucroLiquido=precoIdeal-totalTaxas-custoTotal;
  const margemReal=(lucroLiquido/precoIdeal)*100;
  return{custoTotal,precoMinimo,precoIdeal,precoArredondado:arredondar(precoIdeal,f.arredondamento||"90"),totalTaxas,lucroLiquido,margemReal,status:getStatus(margemReal).key};
}
function calcCombo(combo,products){
  const custoItens=(combo.itens||[]).reduce((s,it)=>{const p=products.find(x=>x.id===it.productId);return s+(p?p.custoBase*it.quantidade:it.custoBaseItem*it.quantidade);},0);
  const custoTotal=custoItens+(+combo.embalagem||0)+(+combo.outrosCustos||0)+(+combo.taxaFixa||0);
  const taxaOp=((+combo.taxaPlataforma)+(+combo.taxaPagamento))/100;
  const marg=(+combo.margemDesejada)/100;
  if(taxaOp>=1||taxaOp+marg>=1)return null;
  const precoMinimo=custoTotal/(1-taxaOp);
  const precoIdeal=custoTotal/(1-taxaOp-marg);
  const lucroLiquido=precoIdeal-(precoIdeal*taxaOp)-custoTotal;
  const margemReal=(lucroLiquido/precoIdeal)*100;
  return{custoTotal,precoMinimo,precoIdeal,precoArredondado:arredondar(precoIdeal,"90"),lucroLiquido,margemReal,status:getStatus(margemReal).key};
}
function arredondar(v,tipo="90"){
  const n=Math.floor(v);
  if(tipo==="90")return(n+0.9)>=v?+(n+0.9).toFixed(2):+(n+1.9).toFixed(2);
  if(tipo==="99")return(n+0.99)>=v?+(n+0.99).toFixed(2):+(n+1.99).toFixed(2);
  if(tipo==="inteiro")return Math.ceil(v);
  if(tipo==="50"){const c=n+0.5;return c>=v?+c.toFixed(2):+(n+1).toFixed(2);}
  return+v.toFixed(2);
}
function getStatus(m){
  if(m<=0)  return{key:"prejuizo",      label:"Prejuízo",      bg:CL.rL,  fg:CL.rred,   icon:"❌",tip:"Você está no prejuízo! Aumente o preço urgente."};
  if(m<8)   return{key:"muito_apertado",label:"Muito apertado",bg:CL.rL,  fg:CL.rred,   icon:"⚠️",tip:"Margem crítica. Revise custos ou aumente o preço."};
  if(m<15)  return{key:"apertado",      label:"Apertado",      bg:CL.yL,  fg:CL.yellow, icon:"⚡",tip:"Margem baixa. Avalie aumentar o preço."};
  if(m<25)  return{key:"saudavel",      label:"Saudável",      bg:CL.gL,  fg:CL.green,  icon:"✅",tip:"Boa margem! Preço equilibrado."};
  return      {key:"excelente",         label:"Excelente",     bg:CL.gL,  fg:CL.green,  icon:"⭐",tip:"Margem excelente! Produto muito rentável."};
}
function getStatusDark(m){
  if(m<=0)  return{key:"prejuizo",      label:"Prejuízo",      bg:CD.rL,  fg:CD.rred,   icon:"❌",tip:"Você está no prejuízo! Aumente o preço urgente."};
  if(m<8)   return{key:"muito_apertado",label:"Muito apertado",bg:CD.rL,  fg:CD.rred,   icon:"⚠️",tip:"Margem crítica. Revise custos ou aumente o preço."};
  if(m<15)  return{key:"apertado",      label:"Apertado",      bg:CD.yL,  fg:CD.yellow, icon:"⚡",tip:"Margem baixa. Avalie aumentar o preço."};
  if(m<25)  return{key:"saudavel",      label:"Saudável",      bg:CD.gL,  fg:CD.green,  icon:"✅",tip:"Boa margem! Preço equilibrado."};
  return      {key:"excelente",         label:"Excelente",     bg:CD.gL,  fg:CD.green,  icon:"⭐",tip:"Margem excelente! Produto muito rentável."};
}
function useGetStatus(){
  const t=useContext(ThemeCtx);
  return t==="dark"?getStatusDark:getStatus;
}

/* ─── ANIMATED COUNTER ───────────────────────────────────────────────────── */
function useCountUp(target,duration=900){
  const [val,setVal]=useState(0);
  const targetRef=useRef(target);
  useEffect(()=>{
    targetRef.current=target;
    if(!target&&target!==0)return;
    const start=Date.now();
    const tick=()=>{
      const p=Math.min((Date.now()-start)/duration,1);
      const ease=1-Math.pow(1-p,4);
      setVal(target*ease);
      if(p<1)requestAnimationFrame(tick);else setVal(target);
    };
    requestAnimationFrame(tick);
  },[target]);
  return val;
}

/* ─── COST DNA BAR ───────────────────────────────────────────────────────── */
function CostDNA({custoTotal,totalTaxas,lucroLiquido,precoIdeal}){
  const C=useC();
  const total=Math.max(precoIdeal,0.01);
  const pC=Math.min(100,Math.max(0,(custoTotal/total)*100));
  const pT=Math.min(100,Math.max(0,(totalTaxas/total)*100));
  const pL=Math.min(100,Math.max(0,(lucroLiquido/total)*100));
  return<div>
    <div style={{height:12,borderRadius:8,overflow:"hidden",display:"flex",marginBottom:10,background:C.lgray}}>
      <div title="Custo"style={{width:pC+"%",background:"#6B7280",transition:"width .6s ease"}}/>
      <div title="Taxas"style={{width:pT+"%",background:"#EF4444",transition:"width .6s ease"}}/>
      <div title="Lucro"style={{width:pL+"%",background:"#22C55E",transition:"width .6s ease"}}/>
    </div>
    <div style={{display:"flex",gap:16,flexWrap:"wrap",justifyContent:"center"}}>
      {[["Custo",pC,custoTotal,"#6B7280"],["Taxas",pT,totalTaxas,"#EF4444"],["Lucro",pL,lucroLiquido,"#22C55E"]].map(([l,pct,v,col])=>(
        <div key={l}style={{display:"flex",alignItems:"center",gap:5}}>
          <div style={{width:9,height:9,borderRadius:3,background:col,flexShrink:0}}/>
          <span style={{fontSize:11,color:C.gray,fontWeight:600}}>{l}</span>
          <span style={{fontSize:11,fontFamily:"'DM Mono',monospace",color:C.dark,fontWeight:700}}>{pct.toFixed(0)}%</span>
        </div>
      ))}
    </div>
  </div>;
}

/* ─── MARGIN METER (SVG arc gauge) ──────────────────────────────────────── */
function MarginMeter({value,size=120}){
  const C=useC();
  const pct=Math.min(Math.max((value||0)/60,0),1);
  const cx=size/2,cy=size*.6,R=size*.41;
  const angleFromPct=p=>-Math.PI+(p*Math.PI);
  const ptOnArc=(p)=>{const a=angleFromPct(p);return[cx+R*Math.cos(a),cy+R*Math.sin(a)];};
  const buildArc=(p1,p2)=>{
    const[x1,y1]=ptOnArc(p1);const[x2,y2]=ptOnArc(p2);
    const large=p2-p1>0.5?1:0;
    return`M${x1.toFixed(2)},${y1.toFixed(2)} A${R},${R} 0 ${large} 1 ${x2.toFixed(2)},${y2.toFixed(2)}`;
  };
  const [nx,ny]=ptOnArc(pct);
  const color=value<=0?"#EF4444":value<8?"#F97316":value<15?"#EAB308":value<25?"#22C55E":"#16A34A";
  return<div style={{position:"relative",height:size*.72,display:"flex",justifyContent:"center"}}>
    <svg width={size}height={size*.72}style={{overflow:"visible"}}>
      <path d={buildArc(0,1)}fill="none"stroke={C.lgray}strokeWidth={size*.085}strokeLinecap="round"/>
      {pct>0.01&&<path d={buildArc(0,pct)}fill="none"stroke={color}strokeWidth={size*.085}strokeLinecap="round"/>}
      <line x1={cx}y1={cy}x2={nx.toFixed(1)}y2={ny.toFixed(1)}stroke={color}strokeWidth={size*.024}strokeLinecap="round"/>
      <circle cx={cx}cy={cy}r={size*.04}fill={color}/>
    </svg>
    <div style={{position:"absolute",bottom:0,left:"50%",transform:"translateX(-50%)",textAlign:"center",width:size*.7}}>
      <p style={{fontFamily:"'Syne',sans-serif",fontSize:size*.19,fontWeight:900,color,lineHeight:1}}>{(value||0).toFixed(1)}<span style={{fontSize:size*.12}}>%</span></p>
    </div>
  </div>;
}
const statusFromKey=k=>getStatus({prejuizo:-1,muito_apertado:5,apertado:10,saudavel:20,excelente:30}[k]||0);
const fmt=v=>(+v||0).toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const fmtPct=v=>(+v||0).toFixed(1)+"%";
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const now=()=>new Date().toISOString();
const fmtDate=iso=>new Date(iso).toLocaleDateString("pt-BR");

/* ─── UNIVERSAL SHARE/DOWNLOAD — funciona em Capacitor + PWA + Browser ──── */
async function shareFile(content, filename, mimeType, title){
  // Strategy 1: Capacitor Filesystem + Share (Android APK)
  try{
    const{Filesystem,Directory}=await import("@capacitor/filesystem");
    const{Share}=await import("@capacitor/share");
    // Convert content to base64
    const base64=typeof content==="string"?btoa(unescape(encodeURIComponent(content))):content;
    const result=await Filesystem.writeFile({path:filename,data:base64,directory:Directory.Cache,recursive:true});
    await Share.share({title:title||filename,url:result.uri,dialogTitle:title||"Compartilhar"});
    return true;
  }catch(e){}
  // Strategy 2: navigator.share with File (modern mobile browsers)
  try{
    const blob=new Blob([content],{type:mimeType});
    const file=new File([blob],filename,{type:mimeType});
    if(navigator.share&&navigator.canShare&&navigator.canShare({files:[file]})){
      await navigator.share({title:title||filename,files:[file]});
      return true;
    }
  }catch(e){}
  // Strategy 3: Blob URL download (desktop / fallback)
  try{
    const blob=new Blob([content],{type:mimeType});
    const url=URL.createObjectURL(blob);
    const a=document.createElement("a");
    a.href=url;a.download=filename;
    document.body.appendChild(a);a.click();
    setTimeout(()=>{document.body.removeChild(a);URL.revokeObjectURL(url);},300);
    return true;
  }catch(e){}
  return false;
}

/* ─── CONSTANTS ───────────────────────────────────────────────────────────── */
const CATS=["Esfiha Salgada","Esfiha Doce","Hambúrguer","Pizza","Marmita","Bebida","Adicional","Sobremesa","Outro"];
const SUBTYPES={"Esfiha Salgada":["Aberta","Fechada","Mini","Premium"],"Esfiha Doce":["Aberta","Fechada","Mini","Premium"],"Hambúrguer":["Simples","Duplo","Artesanal","Smash"],"Pizza":["Brotinho","Média","Grande","Família"],"Marmita":["Pequena","Média","Grande","Premium"]};
const UNITS=["g","kg","ml","l","un"];
const GROUPS=["Massa","Recheio","Proteína","Molho","Queijo","Hortifruti","Bebida","Embalagem","Adicional","Finalização","Outro"];
const PLANS=[{name:"Básico",pct:"12",desc:"Sem entrega"},{name:"Entrega",pct:"23",desc:"Com motoboy"},{name:"Padrão",pct:"27",desc:"Máx. visib."}];
const CHANNELS=[
  {id:"balcao",   label:"Balcão",         icon:"🏪", taxaPlataforma:0,   taxaPagamento:0,   taxaFixa:0,    cor:"#0891B2", desc:"Venda presencial, sem taxas"},
  {id:"whatsapp", label:"WhatsApp",        icon:"💬", taxaPlataforma:0,   taxaPagamento:2.0, taxaFixa:0,    cor:"#16A34A", desc:"Maquininha ou Pix, ~2% pgto"},
  {id:"proprio",  label:"Delivery próprio",icon:"🛵", taxaPlataforma:0,   taxaPagamento:2.0, taxaFixa:0.50, cor:"#7C3AED", desc:"App próprio ou motoboy fixo"},
  {id:"ifood12",  label:"iFood Básico",    icon:"🟥", taxaPlataforma:12,  taxaPagamento:3.5, taxaFixa:0.99, cor:"#B3261E", desc:"Plano Básico — sem entrega"},
  {id:"ifood23",  label:"iFood Entrega",   icon:"🟥", taxaPlataforma:23,  taxaPagamento:3.5, taxaFixa:0.99, cor:"#8B1A14", desc:"Plano Entrega — motoboy iFood"},
  {id:"ifood27",  label:"iFood Padrão",    icon:"🟥", taxaPlataforma:27,  taxaPagamento:3.5, taxaFixa:0.99, cor:"#5C1009", desc:"Plano Padrão — máx. visibilidade"},
];

// Calcula preço ideal para um canal dado o custo base e margem
function calcCanal(custoTotal, margemPct, canal){
  const taxaOp=(canal.taxaPlataforma+canal.taxaPagamento)/100;
  const marg=margemPct/100;
  if(1-taxaOp-marg<=0)return null;
  const precoIdeal=(custoTotal+canal.taxaFixa)/(1-taxaOp-marg);
  const totalTaxas=precoIdeal*taxaOp+canal.taxaFixa;
  const lucro=precoIdeal-totalTaxas-custoTotal;
  const margemReal=(lucro/precoIdeal)*100;
  return{precoIdeal,lucro,margemReal,totalTaxas};
}
const ALL_TAGS=["Campeão de margem","Margem baixa","Promoção","Sazonal","Combo","Teste"];
const DEF_SETTINGS={id:"settings",taxaPlataformaPadrao:"12",taxaPagamentoPadrao:"3.5",taxaFixaPadrao:"0.99",embalagemPadrao:"1.50",embalagemComboPadrao:"2.00",margemPadrao:"30",custoFixoRateadoPadrao:"0",arredondamentoPadrao:"90",tema:"light",temaAuto:false,modoAvancado:false,primeiroUso:true,nomeNegocio:"",tipoNegocio:"",endereco:"",telefone:"",instagram:"",horarioFunc:"",accentColor:"vermelho",anthropicApiKey:""};

// Accent color palettes
const ACCENT_COLORS={
  vermelho: {primary:"#B3261E",dark:"#8B1A14",darker:"#5C1009",light:"#FCE8E6",name:"Vermelho"},
  azul:     {primary:"#1D4ED8",dark:"#1E40AF",darker:"#1E3A8A",light:"#EFF6FF",name:"Azul"},
  verde:    {primary:"#15803D",dark:"#166534",darker:"#14532D",light:"#DCFCE7",name:"Verde"},
  roxo:     {primary:"#7C3AED",dark:"#6D28D9",darker:"#5B21B6",light:"#F5F3FF",name:"Roxo"},
  laranja:  {primary:"#EA580C",dark:"#C2410C",darker:"#9A3412",light:"#FFF7ED",name:"Laranja"},
  rosa:     {primary:"#DB2777",dark:"#BE185D",darker:"#9D174D",light:"#FDF2F8",name:"Rosa"},
  teal:     {primary:"#0891B2",dark:"#0E7490",darker:"#155E75",light:"#ECFEFF",name:"Teal"},
};
function getAccent(settings){return ACCENT_COLORS[settings?.accentColor]||ACCENT_COLORS.vermelho;}

/* ─── SEED DATA — Esfihas para teste ─────────────────────────────────────── */
function generateSeedData(){
  const ts=new Date().toISOString();
  const mkId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
  // Fichas técnicas
  const rMassa={id:mkId(),nome:"Massa de Esfiha (base)",categoria:"Esfiha Salgada",rendimento:40,unidadeVenda:"un",observacoes:"Receita base para 40 esfihas",
    ingredientes:[
      {id:mkId(),nome:"Farinha de trigo",grupo:"Massa",quantidadeUsada:"1000",unidadeUso:"g",quantidadeComprada:"5000",unidadeCompra:"g",valorCompra:"18.90",custoCalculado:3.78},
      {id:mkId(),nome:"Fermento biológico",grupo:"Massa",quantidadeUsada:"20",unidadeUso:"g",quantidadeComprada:"125",unidadeCompra:"g",valorCompra:"6.50",custoCalculado:1.04},
      {id:mkId(),nome:"Açúcar",grupo:"Massa",quantidadeUsada:"60",unidadeUso:"g",quantidadeComprada:"5000",unidadeCompra:"g",valorCompra:"22.00",custoCalculado:0.264},
      {id:mkId(),nome:"Sal",grupo:"Massa",quantidadeUsada:"15",unidadeUso:"g",quantidadeComprada:"1000",unidadeCompra:"g",valorCompra:"3.50",custoCalculado:0.0525},
      {id:mkId(),nome:"Óleo de soja",grupo:"Massa",quantidadeUsada:"80",unidadeUso:"ml",quantidadeComprada:"900",unidadeCompra:"ml",valorCompra:"8.90",custoCalculado:0.7911},
      {id:mkId(),nome:"Leite",grupo:"Massa",quantidadeUsada:"250",unidadeUso:"ml",quantidadeComprada:"1000",unidadeCompra:"ml",valorCompra:"6.50",custoCalculado:1.625},
      {id:mkId(),nome:"Ovo",grupo:"Massa",quantidadeUsada:"2",unidadeUso:"un",quantidadeComprada:"12",unidadeCompra:"un",valorCompra:"14.00",custoCalculado:2.3333},
    ],custoTotal:9.89,custoPorUnidade:0.2473,createdAt:ts,updatedAt:ts};
  const rRecCarne={id:mkId(),nome:"Recheio Carne Moída",categoria:"Esfiha Salgada",rendimento:40,unidadeVenda:"un",observacoes:"",
    ingredientes:[
      {id:mkId(),nome:"Carne moída (acém)",grupo:"Proteína",quantidadeUsada:"1000",unidadeUso:"g",quantidadeComprada:"1000",unidadeCompra:"g",valorCompra:"32.90",custoCalculado:32.90},
      {id:mkId(),nome:"Cebola",grupo:"Hortifruti",quantidadeUsada:"200",unidadeUso:"g",quantidadeComprada:"1000",unidadeCompra:"g",valorCompra:"5.90",custoCalculado:1.18},
      {id:mkId(),nome:"Tomate",grupo:"Hortifruti",quantidadeUsada:"150",unidadeUso:"g",quantidadeComprada:"1000",unidadeCompra:"g",valorCompra:"8.90",custoCalculado:1.335},
      {id:mkId(),nome:"Pimentão",grupo:"Hortifruti",quantidadeUsada:"100",unidadeUso:"g",quantidadeComprada:"1000",unidadeCompra:"g",valorCompra:"12.00",custoCalculado:1.20},
      {id:mkId(),nome:"Temperos e alho",grupo:"Adicional",quantidadeUsada:"30",unidadeUso:"g",quantidadeComprada:"500",unidadeCompra:"g",valorCompra:"9.00",custoCalculado:0.54},
    ],custoTotal:37.155,custoPorUnidade:0.9289,createdAt:ts,updatedAt:ts};
  const rRecFrango={id:mkId(),nome:"Recheio Frango c/ Catupiry",categoria:"Esfiha Salgada",rendimento:40,unidadeVenda:"un",observacoes:"",
    ingredientes:[
      {id:mkId(),nome:"Peito de frango",grupo:"Proteína",quantidadeUsada:"1000",unidadeUso:"g",quantidadeComprada:"1000",unidadeCompra:"g",valorCompra:"18.90",custoCalculado:18.90},
      {id:mkId(),nome:"Catupiry",grupo:"Queijo",quantidadeUsada:"400",unidadeUso:"g",quantidadeComprada:"400",unidadeCompra:"g",valorCompra:"14.90",custoCalculado:14.90},
      {id:mkId(),nome:"Cebola",grupo:"Hortifruti",quantidadeUsada:"100",unidadeUso:"g",quantidadeComprada:"1000",unidadeCompra:"g",valorCompra:"5.90",custoCalculado:0.59},
      {id:mkId(),nome:"Temperos",grupo:"Adicional",quantidadeUsada:"20",unidadeUso:"g",quantidadeComprada:"500",unidadeCompra:"g",valorCompra:"9.00",custoCalculado:0.36},
    ],custoTotal:34.75,custoPorUnidade:0.8688,createdAt:ts,updatedAt:ts};
  const rRecChoco={id:mkId(),nome:"Recheio Chocolate",categoria:"Esfiha Doce",rendimento:40,unidadeVenda:"un",observacoes:"",
    ingredientes:[
      {id:mkId(),nome:"Chocolate ao leite",grupo:"Recheio",quantidadeUsada:"500",unidadeUso:"g",quantidadeComprada:"1000",unidadeCompra:"g",valorCompra:"29.90",custoCalculado:14.95},
      {id:mkId(),nome:"Creme de leite",grupo:"Adicional",quantidadeUsada:"200",unidadeUso:"ml",quantidadeComprada:"200",unidadeCompra:"ml",valorCompra:"4.50",custoCalculado:4.50},
    ],custoTotal:19.45,custoPorUnidade:0.4863,createdAt:ts,updatedAt:ts};
  const seedRecipes=[rMassa,rRecCarne,rRecFrango,rRecChoco];
  // Produto helper
  function mkP(nome,cat,sub,custoBase,emb,margem,tags,obs,precoAt,fav){
    const inp={nome,categoria:cat,subtipo:sub,recipeId:"",custoBase:""+custoBase,embalagem:""+emb,
      outrosCustos:"0",taxaPlataforma:"12",taxaPagamento:"3.5",taxaFixa:"0.99",margemDesejada:""+margem,
      precoAtual:precoAt?""+precoAt:"",custoFixoRateado:"0",comissaoInterna:"0",perdaEstimada:"1",
      custoProducaoAdicional:"0",arredondamento:"90"};
    const r=calcProduct(inp);if(!r)return null;
    return{id:mkId(),...inp,...r,favorito:!!fav,arquivado:false,observacoes:obs||"",tags:tags||[],createdAt:ts,updatedAt:ts};
  }
  const seedProducts=[
    mkP("Esfiha de Carne","Esfiha Salgada","Aberta",1.18,1.50,30,["Campeão de margem"],"Clássica de carne moída temperada",5.90,true),
    mkP("Esfiha de Carne c/ Cheddar","Esfiha Salgada","Aberta",1.55,1.50,28,[],"Carne moída com cheddar cremoso",6.90,0),
    mkP("Esfiha de Frango c/ Catupiry","Esfiha Salgada","Fechada",1.12,1.50,30,["Campeão de margem"],"Campeã de vendas",5.90,true),
    mkP("Esfiha de Frango c/ Cheddar","Esfiha Salgada","Fechada",1.25,1.50,28,[],"Frango desfiado com cheddar",6.50,0),
    mkP("Esfiha de Calabresa","Esfiha Salgada","Aberta",1.35,1.50,30,[],"Calabresa fatiada com cebola",5.90,0),
    mkP("Esfiha de Calabresa c/ Catupiry","Esfiha Salgada","Aberta",1.60,1.50,28,[],"Calabresa + catupiry cremoso",6.90,0),
    mkP("Esfiha 4 Queijos","Esfiha Salgada","Fechada",1.70,1.50,25,["Margem baixa"],"Muçarela, provolone, catupiry e parmesão",7.50,0),
    mkP("Esfiha de Queijo","Esfiha Salgada","Fechada",0.95,1.50,32,[],"Muçarela derretida pura",4.90,0),
    mkP("Esfiha de Pizza","Esfiha Salgada","Aberta",1.40,1.50,28,[],"Presunto + muçarela + molho",6.50,0),
    mkP("Esfiha de Escarola","Esfiha Salgada","Fechada",0.85,1.50,35,[],"Escarola refogada com alho",4.50,0),
    mkP("Esfiha de Brócolis c/ Queijo","Esfiha Salgada","Fechada",1.10,1.50,30,[],"Brócolis refogado com muçarela",5.50,0),
    mkP("Esfiha de Carne Seca","Esfiha Salgada","Aberta",2.30,1.50,25,["Margem baixa"],"Carne seca desfiada com cream cheese",8.90,0),
    mkP("Esfiha de Costela","Esfiha Salgada","Aberta",2.50,1.50,25,[],"Costela desfiada ao molho barbecue",9.50,0),
    mkP("Esfiha de Palmito","Esfiha Salgada","Fechada",1.80,1.50,25,[],"Palmito com catupiry e azeitona",7.90,0),
    mkP("Esfiha Beirute","Esfiha Salgada","Aberta",1.45,1.50,28,[],"Carne, tomate, cebola e hortelã",6.90,0),
    mkP("Esfiha de Chocolate","Esfiha Doce","Fechada",0.75,1.50,35,[],"Chocolate ao leite derretido",4.50,true),
    mkP("Esfiha de Doce de Leite","Esfiha Doce","Fechada",0.65,1.50,35,[],"Doce de leite cremoso",4.20,0),
    mkP("Esfiha de Nutella","Esfiha Doce","Fechada",1.20,1.50,28,["Margem baixa"],"Nutella premium",6.90,0),
    mkP("Esfiha de Nutella c/ Morango","Esfiha Doce","Fechada",1.55,1.50,25,[],"Nutella + morango fresco fatiado",7.90,0),
    mkP("Esfiha de Banana c/ Canela","Esfiha Doce","Aberta",0.55,1.50,38,["Campeão de margem"],"Banana caramelizada com canela",3.90,0),
    mkP("Esfiha Romeu e Julieta","Esfiha Doce","Fechada",1.05,1.50,30,[],"Goiabada com queijo minas",5.90,0),
    mkP("Esfiha de Brigadeiro","Esfiha Doce","Fechada",0.80,1.50,32,[],"Brigadeiro cremoso com granulado",4.90,0),
    mkP("Esfiha de Coco","Esfiha Doce","Fechada",0.60,1.50,35,[],"Coco ralado com leite condensado",4.20,0),
    mkP("Coca-Cola Lata 350ml","Bebida","",2.80,0,40,[],"Lata gelada",5.90,0),
    mkP("Guaraná Antarctica Lata","Bebida","",2.50,0,40,[],"Lata gelada",5.50,0),
    mkP("Suco Natural Laranja 500ml","Bebida","",3.20,0.80,30,[],"Feito na hora",8.90,0),
    mkP("Água Mineral 500ml","Bebida","",1.00,0,50,[],"Sem gás",3.50,0),
  ].filter(Boolean);
  // Vendas dos últimos 7 dias
  const vendaBase=[
    {n:"Esfiha de Carne",q:12},{n:"Esfiha de Frango c/ Catupiry",q:15},{n:"Esfiha de Calabresa",q:8},
    {n:"Esfiha de Queijo",q:6},{n:"Esfiha de Chocolate",q:10},{n:"Esfiha de Doce de Leite",q:5},
    {n:"Coca-Cola Lata 350ml",q:9},{n:"Guaraná Antarctica Lata",q:6},{n:"Esfiha de Nutella",q:7},
    {n:"Esfiha de Banana c/ Canela",q:4},{n:"Esfiha de Pizza",q:5},{n:"Esfiha Beirute",q:3},
    {n:"Esfiha de Carne c/ Cheddar",q:6},{n:"Esfiha de Brigadeiro",q:4},{n:"Água Mineral 500ml",q:5},
    {n:"Esfiha 4 Queijos",q:3},{n:"Esfiha de Costela",q:2},{n:"Esfiha de Frango c/ Cheddar",q:4},
    {n:"Esfiha Romeu e Julieta",q:3},{n:"Suco Natural Laranja 500ml",q:3},
  ];
  const seedSales=[];
  for(let d=0;d<7;d++){
    const dd=new Date();dd.setDate(dd.getDate()-d);const ds=dd.toISOString().slice(0,10);
    const m=d<2?1.2:d>4?0.7:1.0;
    const items=vendaBase.map(v=>{const p=seedProducts.find(x=>x.nome===v.n);if(!p)return null;
      const qt=Math.max(1,Math.round(v.q*m*(0.7+Math.random()*0.6)));
      return{productId:p.id,nome:p.nome,categoria:p.categoria,precoVenda:p.precoArredondado||p.precoIdeal,lucroUnit:p.lucroLiquido,custoTotal:p.custoTotal,qtd:qt};}).filter(Boolean);
    seedSales.push({id:mkId(),date:ds,items,totalReceita:items.reduce((s,i)=>s+i.precoVenda*i.qtd,0),
      totalLucro:items.reduce((s,i)=>s+i.lucroUnit*i.qtd,0),totalCusto:items.reduce((s,i)=>s+i.custoTotal*i.qtd,0),
      totalItens:items.reduce((s,i)=>s+i.qtd,0),createdAt:dd.toISOString()});
  }
  // Combos
  const pc=seedProducts.find(x=>x.nome==="Esfiha de Carne");const pf=seedProducts.find(x=>x.nome==="Esfiha de Frango c/ Catupiry");
  const pk=seedProducts.find(x=>x.nome==="Esfiha de Calabresa");const pd=seedProducts.find(x=>x.nome==="Esfiha de Chocolate");const pr=seedProducts.find(x=>x.nome==="Coca-Cola Lata 350ml");
  const combosRaw=[
    {nome:"Combo 5 Salgadas Mistas",itens:[
      {productId:pc?.id,nome:"Esfiha de Carne",quantidade:2,custoBaseItem:+(pc?.custoBase||0)},
      {productId:pf?.id,nome:"Esfiha de Frango c/ Catupiry",quantidade:2,custoBaseItem:+(pf?.custoBase||0)},
      {productId:pk?.id,nome:"Esfiha de Calabresa",quantidade:1,custoBaseItem:+(pk?.custoBase||0)},
    ]},
    {nome:"Combo Família (10 + Refri)",itens:[
      {productId:pc?.id,nome:"Esfiha de Carne",quantidade:4,custoBaseItem:+(pc?.custoBase||0)},
      {productId:pf?.id,nome:"Esfiha de Frango c/ Catupiry",quantidade:3,custoBaseItem:+(pf?.custoBase||0)},
      {productId:pd?.id,nome:"Esfiha de Chocolate",quantidade:3,custoBaseItem:+(pd?.custoBase||0)},
      {productId:pr?.id,nome:"Coca-Cola Lata 350ml",quantidade:1,custoBaseItem:+(pr?.custoBase||0)},
    ]},
  ];
  const seedCombos=combosRaw.map(cd=>{
    const c={id:mkId(),...cd,embalagem:"2.00",outrosCustos:"0",taxaPlataforma:"12",taxaPagamento:"3.5",taxaFixa:"0.99",margemDesejada:"25",createdAt:ts,updatedAt:ts};
    const r=calcCombo(c,seedProducts);return r?{...c,...r}:null;}).filter(Boolean);
  return{products:seedProducts,recipes:seedRecipes,sales:seedSales,combos:seedCombos,
    goals:{id:"goals",metaReceita:"8000",metaLucroBruto:""}};
}

/* ─── HEALTH SCORE ────────────────────────────────────────────────────────── */
function calcHealthScore(p){
  if(!p)return 0;let s=0;
  // Margem (45pts)
  s+=p.margemReal>=25?45:p.margemReal>=15?32:p.margemReal>=8?18:p.margemReal>0?7:0;
  // Preço atual vs ideal (25pts)
  if(p.precoAtual&&+p.precoAtual>0){s+=+p.precoAtual>=p.precoIdeal?25:+p.precoAtual>=p.precoMinimo?13:3;}else s+=12;
  // Completude (20pts)
  if(p.nome)s+=5;if(p.observacoes&&p.observacoes.length>5)s+=5;
  if((p.tags||[]).length>0)s+=5;if(p.recipeId)s+=5;
  // Bônus (10pts)
  if(p.favorito)s+=5;if(p.categoria&&p.subtipo)s+=5;
  return Math.min(100,Math.max(0,Math.round(s)));
}
function healthLabel(s){return s>=80?"Excelente":s>=60?"Saudável":s>=40?"Regular":s>=20?"Fraco":"Crítico";}
function healthColor(s,dark){const c=dark?CD:CL;return s>=60?c.green:s>=40?c.yellow:c.rred;}

// ── Score geral da loja ──────────────────────────────────────────────────────
function calcScoreLoja(products, goals, sales){
  const active=products.filter(p=>!p.arquivado);
  if(active.length===0)return{total:0,dims:[],cats:[],acoes:[]};

  // ── DIM 1: Margem do cardápio (30pts) ──────────────────────────────────
  const avgMarg=active.reduce((s,p)=>s+p.margemReal,0)/active.length;
  const saudaveis=active.filter(p=>p.margemReal>=15).length;
  const pctSaud=(saudaveis/active.length)*100;
  const d1_avg=Math.min(15,Math.max(0,(avgMarg-5)*1.0)); // 15pts pela média (0% a ~20%)
  const d1_pct=Math.min(15,pctSaud*0.15);               // 15pts pelo % saudáveis
  const d1=Math.round(d1_avg+d1_pct);

  // ── DIM 2: Precificação (25pts) ─────────────────────────────────────────
  const comPreco=active.filter(p=>p.precoAtual&&+p.precoAtual>0);
  const acimaMini=comPreco.filter(p=>+p.precoAtual>=p.precoMinimo);
  const acimaIdeal=comPreco.filter(p=>+p.precoAtual>=p.precoIdeal);
  const pctPreco=comPreco.length>0?comPreco.length/active.length:0;
  const pctMini=comPreco.length>0?acimaMini.length/comPreco.length:0;
  const pctIdeal=comPreco.length>0?acimaIdeal.length/comPreco.length:0;
  const d2=Math.round(pctPreco*8 + pctMini*7 + pctIdeal*10);

  // ── DIM 3: Completude do portfólio (20pts) ──────────────────────────────
  const comFicha=active.filter(p=>p.recipeId).length;
  const comTags=active.filter(p=>(p.tags||[]).length>0).length;
  const comObs=active.filter(p=>p.observacoes&&p.observacoes.length>5).length;
  const nCats=new Set(active.map(p=>p.categoria)).size;
  const d3=Math.round(
    Math.min(8,(comFicha/active.length)*8)+   // 8pts fichas vinculadas
    Math.min(6,(comTags/active.length)*6)+     // 6pts com tags
    Math.min(3,(comObs/active.length)*3)+      // 3pts com observações
    Math.min(3,nCats*0.75)                     // 3pts diversidade de categorias
  );

  // ── DIM 4: Atualização (15pts) ──────────────────────────────────────────
  const today=new Date();
  const cutoff30=new Date(today-30*864e5).toISOString().slice(0,10);
  const cutoff60=new Date(today-60*864e5).toISOString().slice(0,10);
  const recentes=active.filter(p=>p.updatedAt&&p.updatedAt>cutoff30).length;
  const medios=active.filter(p=>p.updatedAt&&p.updatedAt>cutoff60&&p.updatedAt<=cutoff30).length;
  const revisaoVenc=active.filter(p=>p.revisarEm&&p.revisarEm<today.toISOString().slice(0,10)).length;
  const d4=Math.round(
    Math.min(10,(recentes/active.length)*10)+
    Math.min(3,(medios/active.length)*3)+
    Math.max(0,2-(revisaoVenc*1))
  );

  // ── DIM 5: Metas (10pts) ────────────────────────────────────────────────
  let d5=0;
  if(goals?.metaReceita&&+goals.metaReceita>0){
    const thisMonth=new Date().toISOString().slice(0,7);
    const recMes=(sales||[]).filter(s=>s.date?.startsWith(thisMonth)).reduce((a,s)=>a+(s.totalReceita||0),0);
    const prog=recMes/+goals.metaReceita;
    d5+=Math.min(6,Math.round(prog*6));
    d5+=4; // tem meta definida = +4
  }

  const total=Math.min(100,d1+d2+d3+d4+d5);

  // ── Score por categoria ─────────────────────────────────────────────────
  const cats=[...new Set(active.map(p=>p.categoria))].map(cat=>{
    const ps=active.filter(p=>p.categoria===cat);
    const avgM=ps.reduce((s,p)=>s+p.margemReal,0)/ps.length;
    const sc=Math.round(ps.reduce((s,p)=>s+calcHealthScore(p),0)/ps.length);
    return{cat,count:ps.length,score:sc,avgMarg:avgM,
      alertas:ps.filter(p=>["prejuizo","muito_apertado"].includes(p.status)).length};
  }).sort((a,b)=>b.score-a.score);

  // ── Ações recomendadas para melhorar o score ────────────────────────────
  const acoes=[];
  const emPrejuizo=active.filter(p=>p.status==="prejuizo");
  if(emPrejuizo.length>0)
    acoes.push({icon:"🚨",prioridade:1,titulo:`${emPrejuizo.length} produto${emPrejuizo.length>1?"s":""} no prejuízo`,
      detalhe:"Cada venda gera perda real. Recalcule e ajuste o preço imediatamente.",
      ganho:Math.min(15,emPrejuizo.length*5),screen:"products"});
  if(pctSaud<50)
    acoes.push({icon:"📉",prioridade:2,titulo:"Mais da metade do cardápio está com margem baixa",
      detalhe:`Margem média atual: ${avgMarg.toFixed(1)}%. Meta recomendada: 25-35%.`,
      ganho:8,screen:"bulkRecalc"});
  if(comFicha/active.length<0.4)
    acoes.push({icon:"📋",prioridade:3,titulo:"Poucos produtos têm ficha técnica vinculada",
      detalhe:`Apenas ${comFicha} de ${active.length} produtos usam ficha técnica. Fichas = custo real.`,
      ganho:5,screen:"recipes"});
  if(comPreco.length<active.length*0.5)
    acoes.push({icon:"🏷️",prioridade:4,titulo:"Informe o preço cobrado nos produtos",
      detalhe:"Com o preço atual, o app consegue comparar e alertar sobre riscos automaticamente.",
      ganho:5,screen:"products"});
  if(revisaoVenc>0)
    acoes.push({icon:"📅",prioridade:5,titulo:`${revisaoVenc} produto${revisaoVenc>1?"s":""} com revisão atrasada`,
      detalhe:"Custo de insumo muda. Revise para garantir que o preço ainda faz sentido.",
      ganho:4,screen:"products"});
  if(!goals?.metaReceita)
    acoes.push({icon:"🎯",prioridade:6,titulo:"Defina uma meta de receita mensal",
      detalhe:"Metas ajudam a acompanhar o crescimento e tomar decisões com mais clareza.",
      ganho:4,screen:"metas"});

  const dims=[
    {id:"margem",   label:"Margem do cardápio", icon:"💰", pts:d1, max:30,
     detalhe:`Média ${avgMarg.toFixed(1)}% · ${pctSaud.toFixed(0)}% saudáveis`},
    {id:"preco",    label:"Precificação",        icon:"🏷️", pts:d2, max:25,
     detalhe:`${comPreco.length}/${active.length} com preço · ${acimaIdeal.length} no ideal`},
    {id:"complet",  label:"Completude",          icon:"📦", pts:d3, max:20,
     detalhe:`${comFicha} fichas · ${comTags} com tags · ${nCats} categorias`},
    {id:"atuali",   label:"Atualização",         icon:"📅", pts:d4, max:15,
     detalhe:`${recentes} atualizados em 30 dias · ${revisaoVenc} revisão vencida`},
    {id:"metas",    label:"Metas",               icon:"🎯", pts:d5, max:10,
     detalhe:goals?.metaReceita?"Meta definida":"Sem meta de receita definida"},
  ];

  return{total,dims,cats,acoes:acoes.sort((a,b)=>a.prioridade-b.prioridade).slice(0,5)};
}

/* ── Engenharia de Cardápio ─────────────────────────────────────────────── */
function calcEngenharia(products, sales){
  const active=products.filter(p=>!p.arquivado);
  if(active.length<2)return{items:[],cats:[],medianMarg:0,medianPop:0};
  // Popularidade: total de unidades vendidas por produto (todas as vendas)
  const popMap={};
  (sales||[]).forEach(sale=>{
    (sale.items||[]).forEach(it=>{popMap[it.productId]=(popMap[it.productId]||0)+it.qtd;});
  });
  // Margem e popularidade por produto
  const items=active.map(p=>{
    const pop=popMap[p.id]||0;
    return{...p,popularidade:pop};
  });
  // Medianas (cortes dos quadrantes)
  const margens=[...items].sort((a,b)=>a.margemReal-b.margemReal);
  const pops=[...items].sort((a,b)=>a.popularidade-b.popularidade);
  const median=arr=>{const m=Math.floor(arr.length/2);return arr.length%2!==0?arr[m]:((arr[m-1]+arr[m])/2);};
  const medianMarg=median(margens.map(p=>p.margemReal));
  const medianPop=median(pops.map(p=>p.popularidade));
  // Classificar nos 4 quadrantes
  const classified=items.map(p=>{
    const highMarg=p.margemReal>=medianMarg;
    const highPop=p.popularidade>=medianPop;
    let quadrante;
    if(highMarg&&highPop)quadrante="estrela";
    else if(!highMarg&&highPop)quadrante="cavalo";
    else if(highMarg&&!highPop)quadrante="interrogacao";
    else quadrante="abacaxi";
    return{...p,quadrante};
  });
  // Agrupar por categoria
  const catSet=[...new Set(classified.map(p=>p.categoria))];
  const cats=catSet.map(cat=>{
    const ps=classified.filter(p=>p.categoria===cat);
    const q={estrela:0,cavalo:0,interrogacao:0,abacaxi:0};
    ps.forEach(p=>q[p.quadrante]++);
    const avgMarg=ps.reduce((s,p)=>s+p.margemReal,0)/ps.length;
    const totalPop=ps.reduce((s,p)=>s+p.popularidade,0);
    return{cat,count:ps.length,quadrantes:q,avgMarg,totalPop};
  }).sort((a,b)=>b.totalPop-a.totalPop);
  return{items:classified,cats,medianMarg,medianPop};
}
const QUAD_META={
  estrela:     {emoji:"⭐",label:"Estrela",          color:"#16A34A",bg:"#DCFCE7",bgD:"#052E16",tip:"Alta margem + alta popularidade. Mantenha e destaque no cardápio!",acao:"Manter preço e dar destaque. Considere versões premium."},
  cavalo:      {emoji:"🐴",label:"Cavalo de batalha", color:"#B45309",bg:"#FEF3C7",bgD:"#422006",tip:"Baixa margem + alta popularidade. Vende muito mas lucra pouco.",acao:"Tente subir o preço aos poucos ou reduzir custo. Não tire do cardápio!"},
  interrogacao:{emoji:"❓",label:"Interrogação",      color:"#1D4ED8",bg:"#EFF6FF",bgD:"#172554",tip:"Alta margem + baixa popularidade. Lucra bem mas vende pouco.",acao:"Invista em divulgação, fotos melhores, destaque no iFood ou promoções de lançamento."},
  abacaxi:     {emoji:"🍍",label:"Abacaxi",           color:"#DC2626",bg:"#FEE2E2",bgD:"#3B1111",tip:"Baixa margem + baixa popularidade. Não vende e não lucra.",acao:"Avalie reformular, reposicionar ou remover do cardápio para liberar espaço."},
};

/* SVG Score Ring */
function ScoreRing({score,size=52}){
  const t=useContext(ThemeCtx);
  const r=(size-8)/2,circ=2*Math.PI*r,fill=(score/100)*circ;
  const color=healthColor(score,t==="dark");
  const track=t==="dark"?"#1E293B":"#F0F0F2";
  return<svg width={size}height={size}viewBox={`0 0 ${size} ${size}`}style={{flexShrink:0}}>
    <circle cx={size/2}cy={size/2}r={r}fill="none"stroke={track}strokeWidth={6}/>
    <circle cx={size/2}cy={size/2}r={r}fill="none"stroke={color}strokeWidth={6}
      strokeDasharray={`${fill} ${circ}`}strokeLinecap="round"
      transform={`rotate(-90 ${size/2} ${size/2})`}/>
    <text x="50%"y="54%"dominantBaseline="middle"textAnchor="middle"
      fill={color}style={{fontSize:size*.27,fontWeight:900,fontFamily:"'Syne',sans-serif"}}>{score}</text>
  </svg>;
}

/* Margin distribution mini bar chart */
function MarginDistChart({products}){
  const C=useC();
  const active=products.filter(p=>!p.arquivado);
  if(active.length===0)return null;
  const tiers=[
    {l:"Exc",c:C.green,n:active.filter(p=>p.margemReal>=25).length},
    {l:"Sau",c:"#22C55E",n:active.filter(p=>p.margemReal>=15&&p.margemReal<25).length},
    {l:"Ape",c:C.yellow,n:active.filter(p=>p.margemReal>=8&&p.margemReal<15).length},
    {l:"Crí",c:C.rred,n:active.filter(p=>p.margemReal>0&&p.margemReal<8).length},
    {l:"Pre",c:C.rred,n:active.filter(p=>p.margemReal<=0).length},
  ];
  const max=Math.max(...tiers.map(t=>t.n),1);
  return<div style={{display:"flex",alignItems:"flex-end",gap:6,height:54,padding:"0 2px"}}>
    {tiers.map(t=><div key={t.l}style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:3}}>
      {t.n>0&&<span style={{fontSize:10,color:C.dark,fontWeight:900,lineHeight:1}}>{t.n}</span>}
      <div style={{width:"100%",background:t.c,borderRadius:5,height:t.n===0?2:Math.max(5,(t.n/max)*34),opacity:t.n===0?.2:1,transition:"height .4s ease"}}/>
      <span style={{fontSize:9,color:C.gray,fontWeight:700,letterSpacing:.3}}>{t.l}</span>
    </div>)}
  </div>;
}

function MiniBar({value,max=50,color,height=5}){
  const C=useC();
  const pct=Math.min(100,Math.max(0,(+value/max)*100));
  return<div style={{height,background:C.border,borderRadius:3,overflow:"hidden",marginTop:4}}>
    <div style={{width:pct+"%",height:"100%",background:color,borderRadius:3,transition:"width .5s ease"}}/>
  </div>;
}

function DonutChart({segments,size=80,label}){
  const C=useC();
  const total=segments.reduce((s,d)=>s+(+d.value||0),0);
  if(!total)return<div style={{width:size,height:size,borderRadius:"50%",background:C.lgray,display:"flex",alignItems:"center",justifyContent:"center"}}><span style={{fontSize:11,color:C.gray}}>—</span></div>;
  const R=size*.43;const cx=size/2;const cy=size/2;let acc=0;
  const slices=segments.filter(d=>+d.value>0).map(d=>{
    const pct=(+d.value)/total;
    const a1=acc*2*Math.PI-Math.PI/2;const a2=(acc+pct)*2*Math.PI-Math.PI/2;acc+=pct;
    const x1=+(cx+R*Math.cos(a1)).toFixed(2),y1=+(cy+R*Math.sin(a1)).toFixed(2);
    const x2=+(cx+R*Math.cos(a2)).toFixed(2),y2=+(cy+R*Math.sin(a2)).toFixed(2);
    return{path:`M${cx},${cy} L${x1},${y1} A${R},${R} 0 ${pct>.5?1:0} 1 ${x2},${y2} Z`,color:d.color};
  });
  return<div style={{position:"relative",width:size,height:size,flexShrink:0}}>
    <svg width={size}height={size}style={{overflow:"visible"}}>
      {slices.map((sl,i)=><path key={i}d={sl.path}fill={sl.color}/>)}
      <circle cx={cx}cy={cy}r={R*.56}fill={C.white}/>
    </svg>
    {label&&<div style={{position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-50%)",textAlign:"center",pointerEvents:"none"}}>
      <span style={{fontFamily:"'Syne',sans-serif",fontSize:size>70?14:11,fontWeight:900,color:C.dark}}>{label}</span>
    </div>}
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  UI PRIMITIVES                                                             */
/* ══════════════════════════════════════════════════════════════════════════ */
function Card({children,style,onClick}){
  const C=useC();
  return<div onClick={onClick}style={{background:C.white,borderRadius:18,padding:18,boxShadow:"0 2px 14px rgba(0,0,0,0.08)",cursor:onClick?"pointer":undefined,...style}}>{children}</div>;
}

function Btn({children,onClick,variant="primary",icon,style,disabled,sm}){
  const C=useC();const A=useAccent();
  const V={primary:{background:A.primary,color:"#fff",border:"none"},secondary:{background:C.lgray,color:C.dark,border:"none"},ghost:{background:"transparent",color:A.primary,border:`1.5px solid ${A.primary}`},green:{background:"#15803D",color:"#fff",border:"none"},danger:{background:C.rL,color:C.rred,border:"none"},blue:{background:C.bL,color:C.blue,border:`1.5px solid ${C.bB}`},dark:{background:C.dark,color:C.white,border:"none"}};
  return<button onClick={onClick}disabled={disabled}style={{display:"flex",alignItems:"center",justifyContent:"center",gap:7,...V[variant],borderRadius:13,padding:sm?"9px 13px":"14px 18px",fontSize:sm?12:15,fontFamily:"'Plus Jakarta Sans',sans-serif",fontWeight:700,cursor:disabled?"not-allowed":"pointer",opacity:disabled?.45:1,transition:"transform .12s",width:"100%",...style}}onMouseDown={e=>!disabled&&(e.currentTarget.style.transform="scale(.97)")}onMouseUp={e=>e.currentTarget.style.transform="scale(1)"}>{icon&&icon}{children}</button>;
}

function Header({title,onBack,right,sub}){
  const A=useAccent();
  return<div style={{background:A.primary,padding:"18px 18px 22px",display:"flex",alignItems:"center",gap:12,position:"sticky",top:0,zIndex:50,boxShadow:`0 2px 12px ${A.primary}55`}}>
    {onBack&&<button onClick={onBack}style={{background:"rgba(255,255,255,.2)",border:"none",borderRadius:10,padding:"7px 9px",cursor:"pointer",color:"#fff",display:"flex",flexShrink:0}}><ArrowLeft size={18}/></button>}
    <div style={{flex:1,minWidth:0}}>
      <div style={{fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:19,color:"#fff",letterSpacing:-.3,lineHeight:1,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{title}</div>
      {sub&&<div style={{fontSize:12,color:"rgba(255,255,255,.75)",marginTop:3}}>{sub}</div>}
    </div>
    {right}
  </div>;
}

function SectionLabel({children}){
  const C=useC();
  return<div style={{display:"flex",alignItems:"center",gap:8,marginBottom:12,marginTop:4}}><span style={{fontSize:11,fontWeight:800,color:C.gray,letterSpacing:1.5,textTransform:"uppercase",whiteSpace:"nowrap"}}>{children}</span><div style={{flex:1,height:1,background:C.border}}/></div>;
}

function Toggle({on,onChange,label,sub}){
  const C=useC();
  return<div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"12px 0"}}>
    <div><p style={{fontSize:14,fontWeight:700,color:C.dark}}>{label}</p>{sub&&<p style={{fontSize:12,color:C.gray}}>{sub}</p>}</div>
    <div onClick={onChange}style={{width:48,height:26,background:on?C.red:C.border,borderRadius:13,cursor:"pointer",position:"relative",transition:"background .2s",flexShrink:0}}>
      <div style={{position:"absolute",width:18,height:18,background:"#fff",borderRadius:"50%",top:4,left:on?26:4,transition:"left .2s",boxShadow:"0 1px 4px rgba(0,0,0,.2)"}}/>
    </div>
  </div>;
}

function StatusBadge({status,sm}){
  const t=useContext(ThemeCtx);
  const s=typeof status==="string"?(t==="dark"?getStatusDark:getStatus)({prejuizo:-1,muito_apertado:5,apertado:10,saudavel:20,excelente:30}[status]||0):(t==="dark"?getStatusDark:getStatus)(status||0);
  return<span style={{background:s.bg,color:s.fg,padding:sm?"2px 8px":"4px 11px",borderRadius:20,fontSize:sm?10:12,fontWeight:700,letterSpacing:.3,whiteSpace:"nowrap"}}>{s.icon} {s.label}</span>;
}

function Field({label,prefix,suffix,placeholder,value,onChange,type="number",note,big,readOnly,select,options}){
  const C=useC();
  if(select)return<div style={{marginBottom:12}}>
    <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}><label style={{fontSize:12,fontWeight:700,color:C.mid,letterSpacing:.3,textTransform:"uppercase"}}>{label}</label>{note&&<span style={{fontSize:11,color:C.gray}}>{note}</span>}</div>
    <div style={{background:C.lgray,border:"1.5px solid "+C.border,borderRadius:12,padding:"11px 14px"}}><select value={value}onChange={e=>onChange(e.target.value)}style={{width:"100%",border:"none",background:"transparent",fontSize:14,color:C.dark,fontFamily:"inherit",cursor:"pointer",outline:"none"}}>{options.map(o=><option key={o}>{o}</option>)}</select></div>
  </div>;
  return<div style={{marginBottom:12}}>
    <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}><label style={{fontSize:12,fontWeight:700,color:C.mid,letterSpacing:.3,textTransform:"uppercase"}}>{label}</label>{note&&<span style={{fontSize:11,color:C.gray}}>{note}</span>}</div>
    <div style={{display:"flex",alignItems:"center",background:C.lgray,border:"1.5px solid "+C.border,borderRadius:12,overflow:"hidden",transition:"border-color .15s"}}onFocusCapture={e=>e.currentTarget.style.borderColor=C.red}onBlurCapture={e=>e.currentTarget.style.borderColor=C.border}>
      {prefix&&<span style={{padding:"0 0 0 13px",color:C.gray,fontSize:14,fontWeight:600,fontFamily:"'DM Mono',monospace",flexShrink:0}}>{prefix}</span>}
      <input readOnly={readOnly}type={type}value={value}onChange={e=>onChange&&onChange(e.target.value)}placeholder={placeholder}style={{flex:1,border:"none",background:"transparent",padding:prefix?"11px 8px":"11px 13px",fontSize:big?20:14,fontFamily:"'DM Mono',monospace",fontWeight:500,color:readOnly?C.gray:C.dark,outline:"none",width:"100%"}}/>
      {suffix&&<span style={{padding:"0 13px 0 4px",color:C.gray,fontSize:13,fontWeight:600,flexShrink:0}}>{suffix}</span>}
    </div>
  </div>;
}

function Toast({msg,type="ok",onClose}){
  const C=useC();
  useEffect(()=>{const t=setTimeout(onClose,2600);return()=>clearTimeout(t);},[]);
  const bg=type==="ok"?C.gL:type==="err"?C.rL:C.yL;
  const fg=type==="ok"?C.green:type==="err"?C.rred:C.yellow;
  return<div className="ap"style={{position:"fixed",bottom:90,left:"50%",transform:"translateX(-50%)",background:bg,border:`1.5px solid ${fg}55`,borderRadius:14,padding:"12px 20px",color:fg,fontWeight:700,fontSize:14,zIndex:9999,boxShadow:"0 4px 20px rgba(0,0,0,.18)",whiteSpace:"nowrap"}}>{type==="ok"?"✅":type==="err"?"❌":"⚠️"} {msg}</div>;
}

function Empty({emoji,title,sub,action,onAction}){
  const C=useC();const t=useContext(ThemeCtx);const dark=t==="dark";
  return<div style={{textAlign:"center",padding:"48px 24px",width:"100%",position:"relative"}}>
    {/* Decorative background circles */}
    <div style={{position:"absolute",top:20,left:"50%",transform:"translateX(-50%)",width:140,height:140,borderRadius:"50%",background:dark?"rgba(179,38,30,.06)":"rgba(179,38,30,.04)",zIndex:0}}/>
    <div style={{position:"absolute",top:50,left:"50%",transform:"translateX(-50%)",width:90,height:90,borderRadius:"50%",background:dark?"rgba(179,38,30,.08)":"rgba(179,38,30,.06)",zIndex:0}}/>
    <div className="ap"style={{fontSize:56,marginBottom:16,position:"relative",zIndex:1,filter:"drop-shadow(0 4px 12px rgba(0,0,0,.1))"}}>{emoji}</div>
    <h3 className="au"style={{fontFamily:"'Syne',sans-serif",fontSize:20,fontWeight:900,color:C.dark,marginBottom:8,position:"relative",zIndex:1,letterSpacing:-.3}}>{title}</h3>
    <p className="au"style={{fontSize:14,color:C.gray,marginBottom:22,lineHeight:1.7,maxWidth:280,margin:"0 auto 22px",position:"relative",zIndex:1,animationDelay:".05s"}}>{sub}</p>
    {action&&<div className="au"style={{position:"relative",zIndex:1,animationDelay:".1s"}}><Btn onClick={onAction}style={{maxWidth:240,margin:"0 auto"}}>{action}</Btn></div>}
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  SPLASH                                                                    */
/* ══════════════════════════════════════════════════════════════════════════ */
function Splash({onDone,dbReady}){
  const timerDone=useRef(false);
  const dbDone=useRef(false);
  const fired=useRef(false);

  function tryNavigate(){
    if(timerDone.current&&dbDone.current&&!fired.current){
      fired.current=true;
      onDone();
    }
  }

  useEffect(()=>{
    const t=setTimeout(()=>{timerDone.current=true;tryNavigate();},2200);
    return()=>clearTimeout(t);
  },[]);

  useEffect(()=>{
    if(dbReady){dbDone.current=true;tryNavigate();}
  },[dbReady]);
  return<div style={{background:"linear-gradient(135deg,#B3261E,#8B1A14)",minHeight:"100vh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",color:"#fff",padding:32}}>
    <div className="ap"style={{background:"rgba(255,255,255,.18)",borderRadius:28,padding:26,marginBottom:24,backdropFilter:"blur(8px)"}}>
      <TrendingUp size={68}strokeWidth={1.5}/>
    </div>
    <h1 className="au"style={{fontFamily:"'Syne',sans-serif",fontSize:36,fontWeight:900,letterSpacing:-1.5,marginBottom:6,textAlign:"center"}}>Rafa Lucro<br/>Delivery</h1>
    <p className="au"style={{fontSize:15,opacity:.8,textAlign:"center",animationDelay:".1s"}}>Precifique certo. Lucre de verdade.</p>
    <div style={{marginTop:60,display:"flex",gap:6}}>
      {[0,1,2].map(i=><div key={i}style={{width:7,height:7,borderRadius:"50%",background:i===0?"#fff":"rgba(255,255,255,.35)"}}/>)}
    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  ONBOARDING                                                                */
/* ══════════════════════════════════════════════════════════════════════════ */
function Onboarding({onDone}){
  const C=useC();
  const [step,setStep]=useState(0);
  const slides=[
    {emoji:"🧮",t:"Calcule o preço ideal",s:"Descubra quanto cobrar no iFood sem sair no prejuízo, com todas as taxas incluídas."},
    {emoji:"📊",t:"Inteligência comercial",s:"Score da loja, engenharia de cardápio, CMV, análise de margem e ações recomendadas."},
    {emoji:"🧪",t:"Engenharia de cardápio",s:"Classifique produtos em Estrela, Cavalo de batalha, Interrogação e Abacaxi."},
    {emoji:"🏭",t:"Produção e controle",s:"Fichas técnicas, lotes de produção, multi-cardápio e controle de validade."},
    {emoji:"🤖",t:"IA Consultora inclusa",s:"Pergunte ao Claude sobre seu negócio. Análise personalizada com seus dados reais."},
    {emoji:"💾",t:"100% local e seguro",s:"Seus dados ficam no seu dispositivo. Sem login, sem internet, sem taxa mensal."},
  ];
  const sl=slides[step];
  return<div style={{background:C.bg,minHeight:"100vh",display:"flex",flexDirection:"column"}}>
    <div style={{background:"linear-gradient(145deg,#B3261E 0%,#8B1A14 60%,#5C1009 100%)",padding:"48px 28px 60px",textAlign:"center",color:"#fff",flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",position:"relative",overflow:"hidden"}}>
      <div style={{position:"absolute",top:-40,right:-40,width:160,height:160,borderRadius:"50%",background:"rgba(255,255,255,.05)"}}/>
      <div style={{position:"absolute",bottom:-60,left:-30,width:200,height:200,borderRadius:"50%",background:"rgba(255,255,255,.03)"}}/>
      <div className="ap"key={step}style={{fontSize:72,marginBottom:20,position:"relative",zIndex:1,filter:"drop-shadow(0 6px 20px rgba(0,0,0,.2))"}}>{sl.emoji}</div>
      <h2 className="au"key={"t"+step}style={{fontFamily:"'Syne',sans-serif",fontSize:26,fontWeight:900,letterSpacing:-.8,marginBottom:12,position:"relative",zIndex:1}}>{sl.t}</h2>
      <p className="au"key={"s"+step}style={{fontSize:15,opacity:.85,maxWidth:300,lineHeight:1.65,animationDelay:".05s",position:"relative",zIndex:1}}>{sl.s}</p>
    </div>
    <div style={{padding:"24px 20px 44px",background:C.white}}>
      <div style={{display:"flex",justifyContent:"center",gap:6,marginBottom:24}}>
        {slides.map((_,i)=><div key={i}style={{width:i===step?24:8,height:8,borderRadius:4,background:i===step?"#B3261E":i<step?"#B3261E66":C.border,transition:"all .3s cubic-bezier(.22,1,.36,1)"}}/>)}
      </div>
      <Btn onClick={()=>step<slides.length-1?setStep(s=>s+1):onDone()}style={{fontSize:16}}>{step<slides.length-1?"Próximo →":"Vamos configurar! 🚀"}</Btn>
      {step<slides.length-1&&<button onClick={onDone}style={{width:"100%",background:"none",border:"none",color:C.gray,fontSize:13,fontWeight:600,marginTop:12,cursor:"pointer",fontFamily:"inherit"}}>Pular</button>}
    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  SETUP WIZARD — primeiro uso                                               */
/* ══════════════════════════════════════════════════════════════════════════ */
function SetupWizard({onDone}){
  const C=useC();
  const [step,setStep]=useState(0);
  const [plan,setPlan]=useState("12");
  const [margem,setMargem]=useState(30);
  const [embalagem,setEmbalagem]=useState("1.50");
  const [tema,setTema]=useState("light");
  const [metaReceita,setMetaReceita]=useState("");

  const steps=[
    {title:"Seu plano iFood",sub:"Isso define a taxa principal do cálculo"},
    {title:"Sua margem de lucro",sub:"Quanto você quer ganhar por produto?"},
    {title:"Meta mensal",sub:"Qual é seu objetivo de faturamento?"},
    {title:"Embalagem e visual",sub:"Custo padrão e tema do app"},
  ];

  function finish(){
    onDone({taxaPlataformaPadrao:plan,margemPadrao:margem.toString(),embalagemPadrao:embalagem,tema,primeiroUso:false,metaReceitaSetup:metaReceita});
  }

  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <div style={{background:"linear-gradient(135deg,#B3261E,#8B1A14)",padding:"28px 20px 36px",color:"#fff"}}>
      <p style={{fontSize:12,opacity:.75,marginBottom:4}}>Configuração inicial · Passo {step+1} de {steps.length}</p>
      <h1 style={{fontFamily:"'Syne',sans-serif",fontSize:26,fontWeight:900,letterSpacing:-.8,marginBottom:4}}>{steps[step].title}</h1>
      <p style={{fontSize:14,opacity:.8}}>{steps[step].sub}</p>
      <div style={{display:"flex",gap:6,marginTop:16}}>
        {steps.map((_,i)=><div key={i}style={{flex:1,height:4,borderRadius:2,background:i<=step?"rgba(255,255,255,.9)":"rgba(255,255,255,.25)",transition:"all .3s"}}/>)}
      </div>
    </div>

    <div style={{padding:"20px 16px 32px"}}>
      {step===0&&<div className="au">
        <p style={{fontSize:13,color:C.gray,marginBottom:16,lineHeight:1.6}}>Selecione o plano que você usa no iFood. Você pode mudar isso a qualquer momento nas configurações.</p>
        {PLANS.map(p=><div key={p.name}onClick={()=>setPlan(p.pct)}style={{display:"flex",alignItems:"center",gap:14,background:plan===p.pct?C.redL:C.white,border:`2px solid ${plan===p.pct?"#B3261E":C.border}`,borderRadius:16,padding:"16px",marginBottom:10,cursor:"pointer",transition:"all .15s"}}>
          <div style={{background:plan===p.pct?"#B3261E":C.lgray,borderRadius:12,padding:"10px 12px",minWidth:58,textAlign:"center"}}>
            <p style={{fontFamily:"'Syne',sans-serif",fontSize:22,fontWeight:900,color:plan===p.pct?"#fff":C.dark,lineHeight:1}}>{p.pct}%</p>
          </div>
          <div style={{flex:1}}>
            <p style={{fontSize:15,fontWeight:700,color:C.dark}}>{p.name}</p>
            <p style={{fontSize:13,color:C.gray}}>{p.desc}</p>
          </div>
          {plan===p.pct&&<div style={{width:22,height:22,borderRadius:"50%",background:"#B3261E",display:"flex",alignItems:"center",justifyContent:"center"}}><span style={{color:"#fff",fontSize:13}}>✓</span></div>}
        </div>)}
        <div style={{marginTop:6}}>
          <p style={{fontSize:12,color:C.gray,marginBottom:8,fontWeight:600}}>TAXA PERSONALIZADA</p>
          <div style={{display:"flex",alignItems:"center",background:C.white,border:"1.5px solid "+C.border,borderRadius:12,overflow:"hidden"}}>
            <input type="number"value={plan}onChange={e=>setPlan(e.target.value)}style={{flex:1,border:"none",background:"transparent",padding:"11px 13px",fontSize:16,fontFamily:"'DM Mono',monospace",color:C.dark,outline:"none"}}/>
            <span style={{padding:"0 13px",color:C.gray,fontSize:14,fontWeight:600}}>%</span>
          </div>
        </div>
      </div>}

      {step===1&&<div className="au">
        <p style={{fontSize:13,color:C.gray,marginBottom:16,lineHeight:1.6}}>Define quanto de lucro líquido você quer em cada produto. Recomendamos entre 25% e 40%.</p>
        <div style={{background:"linear-gradient(135deg,#B3261E,#8B1A14)",borderRadius:18,padding:"24px 20px",marginBottom:20,textAlign:"center",color:"#fff"}}>
          <p style={{fontSize:12,opacity:.75,marginBottom:4}}>MARGEM DESEJADA</p>
          <p style={{fontFamily:"'Syne',sans-serif",fontSize:64,fontWeight:900,letterSpacing:-3,lineHeight:1}}>{margem}<span style={{fontSize:28}}>%</span></p>
          <p style={{fontSize:13,opacity:.8,marginTop:8}}>{margem<15?"⚠️ Baixa":margem<25?"⚡ Razoável":margem<40?"✅ Boa":"⭐ Excelente"}</p>
        </div>
        <input type="range"min="5"max="60"value={margem}onChange={e=>setMargem(+e.target.value)}style={{width:"100%",accentColor:"#B3261E",height:6,marginBottom:16}}/>
        <div style={{display:"flex",justifyContent:"space-between",fontSize:12,color:C.gray,marginBottom:20}}>
          <span>5%</span><span>25%</span><span>40%</span><span>60%</span>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8}}>
          {[20,25,30,35].map(v=><button key={v}onClick={()=>setMargem(v)}style={{background:margem===v?"#B3261E":C.lgray,color:margem===v?"#fff":C.dark,border:"none",borderRadius:10,padding:"10px 4px",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>{v}%</button>)}
        </div>
      </div>}

      {step===2&&<div className="au">
        <p style={{fontSize:13,color:C.gray,marginBottom:16,lineHeight:1.6}}>Definir uma meta mensal ajuda o app a mostrar quantos pedidos você precisa fazer por dia. Pode pular se preferir.</p>
        <div style={{background:"linear-gradient(135deg,#15803D,#166534)",borderRadius:18,padding:"22px 20px",marginBottom:20,textAlign:"center",color:"#fff"}}>
          <p style={{fontSize:12,opacity:.75,marginBottom:4}}>META DE FATURAMENTO MENSAL</p>
          <p style={{fontFamily:"'Syne',sans-serif",fontSize:metaReceita?42:32,fontWeight:900,letterSpacing:-2,lineHeight:1}}>{metaReceita?fmt(+metaReceita):"R$ ?"}</p>
          {metaReceita&&+metaReceita>0&&<p style={{fontSize:12,opacity:.8,marginTop:8}}>≈ {fmt(+metaReceita/26)}/dia em 26 dias úteis</p>}
        </div>
        <p style={{fontSize:12,fontWeight:700,color:C.mid,textTransform:"uppercase",letterSpacing:.3,marginBottom:8}}>Meta mensal (R$)</p>
        <div style={{display:"flex",alignItems:"center",background:C.white,border:"1.5px solid "+C.border,borderRadius:12,overflow:"hidden",marginBottom:12}}>
          <span style={{padding:"0 0 0 13px",color:C.gray,fontSize:14,fontWeight:600,fontFamily:"'DM Mono',monospace"}}>R$</span>
          <input type="number"value={metaReceita}onChange={e=>setMetaReceita(e.target.value)}placeholder="Ex: 8000"style={{flex:1,border:"none",background:"transparent",padding:"12px 8px",fontSize:17,fontFamily:"'DM Mono',monospace",color:C.dark,outline:"none"}}/>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,marginBottom:8}}>
          {["3000","5000","8000","15000"].map(v=><button key={v}onClick={()=>setMetaReceita(v)}style={{background:metaReceita===v?"#15803D":C.lgray,color:metaReceita===v?"#fff":C.dark,border:"none",borderRadius:10,padding:"10px 4px",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>{fmt(+v)}</button>)}
        </div>
        <p style={{fontSize:12,color:C.gray,textAlign:"center"}}>Pode pular — você poderá configurar em Metas a qualquer momento</p>
      </div>}

      {step===3&&<div className="au">
        <div style={{marginBottom:16}}>
          <p style={{fontSize:12,fontWeight:700,color:C.mid,letterSpacing:.3,textTransform:"uppercase",marginBottom:8}}>Embalagem padrão (R$)</p>
          <div style={{display:"flex",alignItems:"center",background:C.white,border:"1.5px solid "+C.border,borderRadius:12,overflow:"hidden"}}>
            <span style={{padding:"0 0 0 13px",color:C.gray,fontSize:14,fontWeight:600,fontFamily:"'DM Mono',monospace"}}>R$</span>
            <input type="number"value={embalagem}onChange={e=>setEmbalagem(e.target.value)}style={{flex:1,border:"none",background:"transparent",padding:"11px 8px",fontSize:16,fontFamily:"'DM Mono',monospace",color:C.dark,outline:"none"}}/>
          </div>
          <p style={{fontSize:12,color:C.gray,marginTop:6}}>Custo médio da embalagem por produto (saco, caixa, etc.)</p>
        </div>
        <div style={{marginTop:20}}>
          <p style={{fontSize:12,fontWeight:700,color:C.mid,letterSpacing:.3,textTransform:"uppercase",marginBottom:12}}>Tema do app</p>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
            {[["light","☀️","Claro","Fundo branco"],["dark","🌙","Escuro","Fundo escuro"]].map(([v,emoji,l,s])=>(
              <div key={v}onClick={()=>setTema(v)}style={{border:`2px solid ${tema===v?"#B3261E":C.border}`,borderRadius:14,padding:"16px 12px",textAlign:"center",cursor:"pointer",background:tema===v?C.redL:C.white,transition:"all .15s"}}>
                <p style={{fontSize:30,marginBottom:6}}>{emoji}</p>
                <p style={{fontSize:14,fontWeight:700,color:C.dark}}>{l}</p>
                <p style={{fontSize:11,color:C.gray}}>{s}</p>
              </div>
            ))}
          </div>
        </div>
      </div>}

      <div style={{marginTop:28,display:"flex",flexDirection:"column",gap:10}}>
        <Btn onClick={step<steps.length-1?()=>setStep(s=>s+1):finish}style={{fontSize:16}}>
          {step<steps.length-1?(step===2&&!metaReceita?"Pular esta etapa →":"Próximo →"):"Começar a precificar 🚀"}
        </Btn>
        {step>0&&<Btn variant="secondary"onClick={()=>setStep(s=>s-1)}style={{fontSize:14}}>← Voltar</Btn>}
      </div>
    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  INSIGHTS ENGINE                                                           */
/* ══════════════════════════════════════════════════════════════════════════ */
function generateInsights(products, history, settings){
  const active=products.filter(p=>!p.arquivado);
  if(active.length===0)return[];
  const insights=[];

  // Produtos em prejuízo
  const prejuizo=active.filter(p=>p.margemReal<=0);
  if(prejuizo.length>0)insights.push({id:"prej",priority:0,icon:"🚨",color:"rred",title:`${prejuizo.length} produto${prejuizo.length>1?"s":""} no prejuízo`,body:`${prejuizo.map(p=>p.nome).join(", ")} ${prejuizo.length>1?"estão":"está"} sendo vendido${prejuizo.length>1?"s":""} abaixo do custo.`,action:"Ver produtos",screen:"products"});

  // Margem crítica
  const critico=active.filter(p=>p.margemReal>0&&p.margemReal<8);
  if(critico.length>0)insights.push({id:"crit",priority:1,icon:"⚠️",color:"yellow",title:`${critico.length} produto${critico.length>1?"s":""} com margem crítica`,body:`Margem abaixo de 8%: ${critico.map(p=>p.nome).join(", ")}.`,action:"Revisar",screen:"products"});

  // Preço atual abaixo do ideal
  const abaixo=active.filter(p=>p.precoAtual&&+p.precoAtual>0&&+p.precoAtual<p.precoIdeal);
  if(abaixo.length>0){
    const maior=abaixo.sort((a,b)=>(b.precoIdeal-+b.precoAtual)-(a.precoIdeal-+a.precoAtual))[0];
    insights.push({id:"baixo",priority:2,icon:"📉",color:"yellow",title:"Preço cobrado abaixo do ideal",body:`"${maior.nome}" cobrado ${fmt(+maior.precoAtual)}, ideal ${fmt(maior.precoIdeal)}. Diferença: ${fmt(maior.precoIdeal-+maior.precoAtual)}/unidade.`,action:"Ver produto",screen:"products"});
  }

  // Melhor produto — elogio
  const best=[...active].sort((a,b)=>b.margemReal-a.margemReal)[0];
  if(best&&best.margemReal>=25)insights.push({id:"best",priority:5,icon:"⭐",color:"green",title:`"${best.nome}" é seu campeão`,body:`Margem de ${fmtPct(best.margemReal)}. Considere criar combos ou aumentar o preço teste.`,action:"Detalhar",screen:"products"});

  // Distribuição de saúde do cardápio
  const saudaveis=active.filter(p=>p.margemReal>=15).length;
  const pctSaude=Math.round((saudaveis/active.length)*100);
  if(active.length>=3){
    if(pctSaude<50)insights.push({id:"saude",priority:3,icon:"🏥",color:"rred",title:`Apenas ${pctSaude}% do cardápio é saudável`,body:`${saudaveis} de ${active.length} produtos têm margem acima de 15%. Revise os preços dos demais.`,action:"Ver todos",screen:"products"});
    else if(pctSaude>=80)insights.push({id:"saudebom",priority:6,icon:"💪",color:"green",title:`${pctSaude}% do cardápio com margem saudável`,body:`Cardápio bem precificado. Continue monitorando conforme custos mudem.`});
  }

  // Recálculo em massa sugerido
  const taxaPadrao=+settings.taxaPlataformaPadrao;
  const comTaxaDiferente=active.filter(p=>+p.taxaPlataforma!==taxaPadrao);
  if(comTaxaDiferente.length>0)insights.push({id:"taxa",priority:4,icon:"🔄",color:"blue",title:`${comTaxaDiferente.length} produto${comTaxaDiferente.length>1?"s":""} com taxa diferente do padrão`,body:`Padrão nas configurações: ${taxaPadrao}%. Use recálculo em massa para atualizar todos de uma vez.`,action:"Recalcular",screen:"bulkRecalc"});

  // Sem histórico recente
  if(history.length>0){
    const ultimoCalc=new Date(history[0].createdAt);
    const diasSemCalc=Math.floor((Date.now()-ultimoCalc.getTime())/(1000*60*60*24));
    if(diasSemCalc>14)insights.push({id:"antigo",priority:7,icon:"🕐",color:"gray",title:`${diasSemCalc} dias sem recalcular`,body:"Custos mudam. Recalcule seus produtos periodicamente para garantir que os preços ainda cobrem tudo.",action:"Novo cálculo",screen:"calculator"});
  }

  // Produtos sem preço atual cadastrado
  const semPreco=active.filter(p=>!p.precoAtual||+p.precoAtual===0);
  if(semPreco.length>0&&semPreco.length<=3)insights.push({id:"sempreco",priority:8,icon:"📌",color:"blue",title:`${semPreco.length} produto${semPreco.length>1?"s":""} sem preço de venda cadastrado`,body:`Informe o preço que você cobra hoje para comparar com o ideal: ${semPreco.map(p=>p.nome).join(", ")}.`,action:"Ver produtos",screen:"products"});

  // Produto sem ficha técnica (custo pode estar impreciso)
  const semFicha=active.filter(p=>!p.recipeId&&p.custoBase>0);
  if(semFicha.length>0&&active.length>=3)insights.push({id:"semficha",priority:9,icon:"📋",color:"blue",title:"Produtos sem ficha técnica",body:`${semFicha.length} produto${semFicha.length>1?"s":""} com custo manual. Fichas técnicas calculam o custo com ingredientes, mais preciso.`,action:"Criar ficha",screen:"recipes"});

  // Ticket médio muito baixo
  const ticketMedio=active.reduce((s,p)=>s+p.precoIdeal,0)/active.length;
  if(ticketMedio<15&&active.length>=3)insights.push({id:"ticket",priority:6,icon:"💰",color:"yellow",title:`Ticket médio baixo: ${fmt(ticketMedio)}`,body:"Considere criar combos para aumentar o ticket médio e o lucro por pedido.",action:"Criar combo",screen:"combos"});

  // Produtos vencidos no calendário de revisão
  const hoje=new Date().toISOString().slice(0,10);
  const vencidos=active.filter(p=>p.revisarEm&&p.revisarEm<=hoje);
  if(vencidos.length>0)insights.push({id:"revisao",priority:2,icon:"📅",color:"yellow",title:`${vencidos.length} produto${vencidos.length>1?"s":""} para revisar hoje`,body:`${vencidos.map(p=>p.nome).join(", ")} ${vencidos.length>1?"precisam":"precisa"} de revisão de preço programada.`,action:"Ver produtos",screen:"products"});

  return insights.sort((a,b)=>a.priority-b.priority);
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  BULK RECALC                                                               */
/* ══════════════════════════════════════════════════════════════════════════ */
function BulkRecalcScreen({products,settings,onRecalc,nav}){
  const C=useC();
  const active=products.filter(p=>!p.arquivado);
  const [novaTaxa,setNovaTaxa]=useState(settings.taxaPlataformaPadrao||"12");
  const [novaPgto,setNovaPgto]=useState(settings.taxaPagamentoPadrao||"3.5");
  const [preview,setPreview]=useState(null);
  const [done,setDone]=useState(false);

  function calcPreview(){
    const results=active.map(p=>{
      const updated={...p,taxaPlataforma:novaTaxa,taxaPagamento:novaPgto};
      const r=calcProduct(updated);
      if(!r)return null;
      return{...p,...r,taxaPlataforma:+novaTaxa,taxaPagamento:+novaPgto};
    }).filter(Boolean);
    setPreview(results);
  }

  function applyRecalc(){
    if(!preview)return;
    onRecalc(preview);
    setDone(true);
  }

  const deltaColor=(novo,antigo)=>novo>antigo?C.green:novo<antigo?C.rred:C.gray;

  return<div>
    <Header title="Recálculo em Massa"sub={`${active.length} produtos ativos`}onBack={()=>nav("more")}/>
    <div style={{padding:14}}>
      <div style={{background:C.bL,border:`1.5px solid ${C.bB}`,borderRadius:13,padding:"12px 14px",marginBottom:14,fontSize:13,color:C.blue,lineHeight:1.6}}>
        🔄 Atualize as taxas de todos os produtos de uma vez. Os preços ideais serão recalculados automaticamente.
      </div>

      {done?<div className="ap"style={{textAlign:"center",padding:"40px 20px"}}>
        <p style={{fontSize:64,marginBottom:12}}>✅</p>
        <h2 style={{fontFamily:"'Syne',sans-serif",fontSize:24,fontWeight:900,color:C.dark,marginBottom:8}}>{preview.length} produtos atualizados!</h2>
        <p style={{fontSize:14,color:C.gray,marginBottom:24}}>Todos os preços foram recalculados com as novas taxas.</p>
        <Btn onClick={()=>nav("products")}icon={<Package size={16}/>}>Ver produtos</Btn>
      </div>:<>
        <Card style={{marginBottom:12}}>
          <SectionLabel>Novas taxas</SectionLabel>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:14}}>
            {PLANS.map(p=><div key={p.name}onClick={()=>setNovaTaxa(p.pct)}style={{border:`2px solid ${novaTaxa===p.pct?"#B3261E":C.border}`,borderRadius:12,padding:"10px 6px",textAlign:"center",cursor:"pointer",background:novaTaxa===p.pct?C.redL:C.lgray,transition:"all .15s"}}>
              <p style={{fontFamily:"'Syne',sans-serif",fontSize:20,fontWeight:900,color:novaTaxa===p.pct?"#B3261E":C.dark}}>{p.pct}%</p>
              <p style={{fontSize:11,fontWeight:700,color:C.dark}}>{p.name}</p>
            </div>)}
          </div>
          <Field label="Taxa iFood personalizada"suffix="%"value={novaTaxa}onChange={v=>{setNovaTaxa(v);setPreview(null);}}/>
          <Field label="Taxa de pagamento"suffix="%"value={novaPgto}onChange={v=>{setNovaPgto(v);setPreview(null);}}note="geralmente 3,5%"/>
          <Btn onClick={calcPreview}icon={<BarChart2 size={16}/>}variant="blue">Visualizar impacto</Btn>
        </Card>

        {preview&&<>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:9,marginBottom:12}}>
            {[
              ["Preço médio antes",fmt(active.reduce((s,p)=>s+(p.precoIdeal||0),0)/active.length),C.gray],
              ["Preço médio depois",fmt(preview.reduce((s,p)=>s+(p.precoIdeal||0),0)/preview.length),C.red],
              ["Variação",fmt((preview.reduce((s,p)=>s+(p.precoIdeal||0),0)/preview.length)-(active.reduce((s,p)=>s+(p.precoIdeal||0),0)/active.length)),deltaColor(preview.reduce((s,p)=>s+(p.precoIdeal||0),0),active.reduce((s,p)=>s+(p.precoIdeal||0),0))],
            ].map(([l,v,fg])=><Card key={l}style={{padding:"11px 8px",textAlign:"center"}}>
              <p style={{fontSize:10,color:C.gray,fontWeight:700,textTransform:"uppercase",letterSpacing:.5,marginBottom:3}}>{l}</p>
              <p style={{fontFamily:"'DM Mono',monospace",fontSize:13,fontWeight:600,color:fg}}>{v}</p>
            </Card>)}
          </div>

          <Card style={{marginBottom:12}}>
            <SectionLabel>Impacto por produto ({preview.length})</SectionLabel>
            {preview.map((p,i)=>{
              const orig=active.find(x=>x.id===p.id);
              const delta=p.precoIdeal-(orig?.precoIdeal||0);
              return<div key={p.id}style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"9px 0",borderBottom:i<preview.length-1?`1px solid ${C.border}`:"none"}}>
                <div style={{flex:1,paddingRight:8}}>
                  <p style={{fontSize:13,fontWeight:700,color:C.dark}}>{p.nome}</p>
                  <p style={{fontSize:11,color:C.gray}}>{fmt(orig?.precoIdeal||0)} → <strong style={{color:C.red}}>{fmt(p.precoIdeal)}</strong></p>
                </div>
                <div style={{textAlign:"right"}}>
                  <p style={{fontFamily:"'DM Mono',monospace",fontSize:13,fontWeight:700,color:deltaColor(p.precoIdeal,orig?.precoIdeal||0)}}>{delta>=0?"+":""}{fmt(delta)}</p>
                  <StatusBadge status={p.status}sm/>
                </div>
              </div>;
            })}
          </Card>

          <div style={{background:C.yL,border:`1.5px solid ${C.yB}`,borderRadius:12,padding:"12px 14px",marginBottom:12,fontSize:13,color:C.yellow,lineHeight:1.6}}>
            ⚠️ Esta ação atualiza os preços de <strong>{preview.length} produtos</strong>. O campo "preço atual de venda" não será alterado.
          </div>
          <Btn onClick={applyRecalc}icon={<Zap size={16}/>}>Aplicar recálculo em {preview.length} produtos</Btn>
        </>}
      </>}
    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  CARDÁPIO EXPORT                                                           */
/* ══════════════════════════════════════════════════════════════════════════ */
function MenuExportScreen({products,settings,nav}){
  const C=useC();
  const active=products.filter(p=>!p.arquivado);
  const [showMargin,setShowMargin]=useState(false);
  const [showMin,setShowMin]=useState(false);
  const [storeName,setStoreName]=useState("Meu Restaurante");
  const [groupByCat,setGroupByCat]=useState(true);
  const [exported,setExported]=useState(false);

  const byCategory=active.reduce((acc,p)=>{
    const k=groupByCat?p.categoria:"Todos os produtos";
    if(!acc[k])acc[k]=[];
    acc[k].push(p);
    return acc;
  },{});

  function exportHTML(){
    const statusLabel=k=>({prejuizo:"Prejuízo",muito_apertado:"Muito apertado",apertado:"Apertado",saudavel:"Saudável",excelente:"Excelente"}[k]||"");
    const statusColor=k=>({prejuizo:"#DC2626",muito_apertado:"#DC2626",apertado:"#B45309",saudavel:"#15803D",excelente:"#15803D"}[k]||"#6B7280");
    const fmtBRL=v=>(+v||0).toLocaleString("pt-BR",{style:"currency",currency:"BRL"});

    const html=`<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Cardápio — ${storeName}</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0;}
  body{font-family:'Segoe UI',Arial,sans-serif;background:#F8F8F8;color:#111;padding:24px 16px;}
  .header{background:linear-gradient(135deg,#B3261E,#8B1A14);color:#fff;border-radius:18px;padding:28px 24px;margin-bottom:24px;text-align:center;}
  .header h1{font-size:28px;font-weight:900;letter-spacing:-1px;margin-bottom:6px;}
  .header p{font-size:14px;opacity:.8;}
  .category{font-size:11px;font-weight:800;color:#6B7280;text-transform:uppercase;letter-spacing:1.5px;margin:20px 0 10px;}
  .product{background:#fff;border-radius:14px;padding:14px 16px;margin-bottom:9px;box-shadow:0 2px 8px rgba(0,0,0,.06);display:flex;justify-content:space-between;align-items:center;gap:12px;}
  .product-name{font-size:15px;font-weight:700;color:#111;margin-bottom:3px;}
  .product-sub{font-size:12px;color:#6B7280;}
  .product-price{font-size:22px;font-weight:900;color:#B3261E;text-align:right;white-space:nowrap;}
  .product-suggest{font-size:11px;color:#6B7280;text-align:right;}
  .badge{display:inline-block;padding:3px 9px;border-radius:20px;font-size:11px;font-weight:700;margin-top:4px;}
  .footer{text-align:center;font-size:12px;color:#9CA3AF;margin-top:28px;}
  @media print{body{padding:0;background:#fff;}.header{border-radius:0;}}
</style>
</head>
<body>
<div class="header">
  <h1>${storeName}</h1>
  <p>Cardápio atualizado em ${new Date().toLocaleDateString("pt-BR")}</p>
</div>

${Object.entries(byCategory).map(([cat,prods])=>`
<div class="category">${cat} (${prods.length})</div>
${prods.map(p=>`
<div class="product">
  <div>
    <div class="product-name">${p.nome}</div>
    <div class="product-sub">${p.subtipo||""}${(p.tags||[]).length>0?" · "+p.tags.join(", "):""}</div>
    ${showMargin?`<span class="badge" style="background:${statusColor(p.status)}22;color:${statusColor(p.status)}">${statusLabel(p.status)} · ${(p.margemReal||0).toFixed(1)}%</span>`:""}
  </div>
  <div>
    <div class="product-price">${fmtBRL(p.precoArredondado||p.precoIdeal)}</div>
    ${showMin?`<div class="product-suggest">Mín: ${fmtBRL(p.precoMinimo)}</div>`:""}
  </div>
</div>`).join("")}
`).join("")}

<div class="footer">Gerado pelo Rafa Lucro Delivery · ${active.length} produto${active.length!==1?"s":""}</div>
</body>
</html>`;

    const fname=`cardapio-${storeName.replace(/\s+/g,"-").toLowerCase()}-${new Date().toISOString().slice(0,10)}.html`;
    shareFile(html,fname,"text/html","Cardápio — "+storeName);
    setExported(true);
    setTimeout(()=>setExported(false),3000);
  }

  return<div>
    <Header title="Exportar Cardápio"sub={`${active.length} produtos`}onBack={()=>nav("more")}/>
    <div style={{padding:14}}>
      <Card style={{marginBottom:12}}>
        <SectionLabel>Configurações do cardápio</SectionLabel>
        <div style={{marginBottom:12}}>
          <p style={{fontSize:12,fontWeight:700,color:C.mid,letterSpacing:.3,textTransform:"uppercase",marginBottom:6}}>Nome do estabelecimento</p>
          <div style={{display:"flex",alignItems:"center",background:C.lgray,border:"1.5px solid "+C.border,borderRadius:12,overflow:"hidden"}}onFocusCapture={e=>e.currentTarget.style.borderColor=C.red}onBlurCapture={e=>e.currentTarget.style.borderColor=C.border}>
            <input type="text"value={storeName}onChange={e=>setStoreName(e.target.value)}style={{flex:1,border:"none",background:"transparent",padding:"11px 13px",fontSize:14,fontFamily:"inherit",color:C.dark,outline:"none"}}/>
          </div>
        </div>
        <Toggle label="Agrupar por categoria"sub="Separa por Hambúrguer, Pizza, etc."on={groupByCat}onChange={()=>setGroupByCat(v=>!v)}/>
        <Toggle label="Mostrar saúde da margem"sub="Exibe Saudável / Apertado / etc."on={showMargin}onChange={()=>setShowMargin(v=>!v)}/>
        <Toggle label="Mostrar preço mínimo"sub="Exibe o preço de break-even"on={showMin}onChange={()=>setShowMin(v=>!v)}/>
      </Card>

      {/* Preview */}
      <Card style={{marginBottom:14}}>
        <SectionLabel>Pré-visualização</SectionLabel>
        <div style={{background:"linear-gradient(135deg,#B3261E,#8B1A14)",borderRadius:13,padding:"16px 14px",marginBottom:12,textAlign:"center",color:"#fff"}}>
          <p style={{fontFamily:"'Syne',sans-serif",fontSize:20,fontWeight:900,marginBottom:3}}>{storeName||"Seu restaurante"}</p>
          <p style={{fontSize:12,opacity:.75}}>Cardápio · {new Date().toLocaleDateString("pt-BR")}</p>
        </div>
        {Object.entries(byCategory).slice(0,2).map(([cat,prods])=><div key={cat}style={{marginBottom:12}}>
          <p style={{fontSize:10,fontWeight:800,color:C.gray,textTransform:"uppercase",letterSpacing:1.5,marginBottom:8}}>{cat}</p>
          {prods.slice(0,2).map(p=><div key={p.id}style={{display:"flex",justifyContent:"space-between",alignItems:"center",background:C.lgray,borderRadius:11,padding:"11px 13px",marginBottom:7}}>
            <div style={{flex:1,paddingRight:8}}>
              <p style={{fontSize:14,fontWeight:700,color:C.dark}}>{p.nome}</p>
              {p.subtipo&&<p style={{fontSize:11,color:C.gray}}>{p.subtipo}</p>}
              {showMargin&&<StatusBadge status={p.status}sm/>}
            </div>
            <div style={{textAlign:"right"}}>
              <p style={{fontFamily:"'DM Mono',monospace",fontSize:18,fontWeight:700,color:C.red}}>{fmt(p.precoArredondado||p.precoIdeal)}</p>
              {showMin&&<p style={{fontSize:11,color:C.gray}}>Mín: {fmt(p.precoMinimo)}</p>}
            </div>
          </div>)}
          {prods.length>2&&<p style={{fontSize:11,color:C.gray,textAlign:"center",marginTop:4}}>+{prods.length-2} mais...</p>}
        </div>)}
        {Object.keys(byCategory).length>2&&<p style={{fontSize:12,color:C.gray,textAlign:"center"}}>+{Object.keys(byCategory).length-2} categorias...</p>}
      </Card>

      {exported&&<div className="ap"style={{background:C.gL,border:`1.5px solid ${C.gB}`,borderRadius:13,padding:14,textAlign:"center",color:C.green,fontWeight:700,fontSize:14,marginBottom:12}}>✅ Arquivo HTML salvo! Abra no navegador para imprimir ou compartilhar.</div>}

      <Btn onClick={exportHTML}icon={<Download size={17}/>}variant="green"style={{fontSize:15,marginBottom:10}}>Baixar cardápio (.html)</Btn>
      <p style={{fontSize:12,color:C.gray,textAlign:"center",lineHeight:1.6}}>O arquivo HTML pode ser aberto no navegador para imprimir como PDF ou compartilhar pelo WhatsApp.</p>
    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  REAJUSTE DE CUSTOS                                                        */
/* ══════════════════════════════════════════════════════════════════════════ */
function ReajusteScreen({products,onReajuste,nav}){
  const C=useC();
  const active=products.filter(p=>!p.arquivado);
  const cats=["Todas",...new Set(active.map(p=>p.categoria))];
  const [pct,setPct]=useState("10");
  const [categoria,setCategoria]=useState("Todas");
  const [tipo,setTipo]=useState("custo");
  const [preview,setPreview]=useState(null);
  const [done,setDone]=useState(false);
  const alvo=categoria==="Todas"?active:active.filter(p=>p.categoria===categoria);

  function calcPreview(){
    const inc=(+pct||0)/100;
    if(inc<=0)return;
    const results=alvo.map(p=>{
      const upd={...p};
      if(tipo==="custo"||tipo==="tudo")upd.custoBase=+(+p.custoBase*(1+inc)).toFixed(4);
      if(tipo==="embalagem"||tipo==="tudo")upd.embalagem=+(+p.embalagem*(1+inc)).toFixed(4);
      const r=calcProduct(upd);
      if(!r)return null;
      return{...upd,...r,updatedAt:now(),_precoAntes:p.precoIdeal,_custoAntes:p.custoTotal};
    }).filter(Boolean);
    setPreview(results);
  }

  function apply(){if(!preview)return;onReajuste(preview);setDone(true);}

  const avgDelta=preview?.length?preview.reduce((s,p)=>s+(p.precoIdeal-(p._precoAntes||0)),0)/preview.length:0;

  if(done)return<div>
    <Header title="Reajuste de Custos"onBack={()=>nav("more")}/>
    <div style={{padding:14}}>
      <div className="ap"style={{textAlign:"center",padding:"44px 20px"}}>
        <p style={{fontSize:64,marginBottom:14}}>✅</p>
        <h2 style={{fontFamily:"'Syne',sans-serif",fontSize:24,fontWeight:900,color:C.dark,marginBottom:8}}>{preview.length} produtos reajustados!</h2>
        <p style={{fontSize:14,color:C.gray,marginBottom:24,lineHeight:1.6}}>Os custos e preços ideais foram atualizados com base no reajuste de <strong>+{pct}%</strong>.</p>
        <Btn onClick={()=>nav("products")}icon={<Package size={16}/>}>Ver produtos</Btn>
      </div>
    </div>
  </div>;

  return<div>
    <Header title="Reajuste de Custos"sub={`${alvo.length} produto${alvo.length!==1?"s":""} afetados`}onBack={()=>nav("more")}/>
    <div style={{padding:14}}>
      <div style={{background:C.yL,border:`1.5px solid ${C.yB}`,borderRadius:13,padding:"12px 14px",marginBottom:14,fontSize:13,color:C.yellow,lineHeight:1.6}}>
        💡 Use quando um fornecedor aumentar os preços. O app recalcula automaticamente os preços ideais de venda.
      </div>

      <Card style={{marginBottom:12}}>
        <SectionLabel>O que aumentou?</SectionLabel>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8,marginBottom:14}}>
          {[["custo","🥩","Ingredientes"],["embalagem","📦","Embalagem"],["tudo","📈","Tudo"]].map(([v,em,l])=>(
            <button key={v}onClick={()=>{setTipo(v);setPreview(null);}}style={{background:tipo===v?C.redL:C.lgray,border:`2px solid ${tipo===v?"#B3261E":C.border}`,borderRadius:12,padding:"12px 6px",cursor:"pointer",fontFamily:"inherit",textAlign:"center",transition:"all .15s"}}>
              <p style={{fontSize:22,marginBottom:4}}>{em}</p>
              <p style={{fontSize:12,fontWeight:700,color:tipo===v?"#B3261E":C.dark}}>{l}</p>
            </button>
          ))}
        </div>

        <SectionLabel>Quanto aumentou?</SectionLabel>
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,marginBottom:12}}>
          {["5","10","15","20"].map(v=>(
            <button key={v}onClick={()=>{setPct(v);setPreview(null);}}style={{background:pct===v?"#B3261E":C.lgray,color:pct===v?"#fff":C.dark,border:"none",borderRadius:10,padding:"10px 4px",fontSize:15,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>{v}%</button>
          ))}
        </div>
        <Field label="Percentual personalizado"suffix="%"placeholder="Ex: 12,5"value={pct}onChange={v=>{setPct(v);setPreview(null);}}/>

        <SectionLabel>Filtrar por categoria (opcional)</SectionLabel>
        <div style={{display:"flex",gap:7,overflowX:"auto",paddingBottom:10,marginBottom:14}}>
          {cats.map(c=><button key={c}onClick={()=>{setCategoria(c);setPreview(null);}}style={{background:categoria===c?"#B3261E":C.white,color:categoria===c?"#fff":C.gray,border:`1.5px solid ${categoria===c?"#B3261E":C.border}`,borderRadius:20,padding:"6px 13px",fontSize:12,fontWeight:700,cursor:"pointer",whiteSpace:"nowrap",fontFamily:"inherit",flexShrink:0}}>{c}</button>)}
        </div>

        <Btn onClick={calcPreview}disabled={!pct||+pct<=0||alvo.length===0}icon={<BarChart2 size={16}/>}variant="blue">Visualizar impacto em {alvo.length} produto{alvo.length!==1?"s":""}</Btn>
      </Card>

      {preview&&<>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:9,marginBottom:12}}>
          {[
            ["Produtos afetados",""+preview.length,C.blue],
            ["Aumento médio no preço",fmt(Math.abs(avgDelta)),C.rred],
          ].map(([l,v,fg])=><Card key={l}style={{padding:"12px 10px",textAlign:"center"}}>
            <p style={{fontSize:10,color:C.gray,fontWeight:700,textTransform:"uppercase",letterSpacing:.5,marginBottom:3}}>{l}</p>
            <p style={{fontFamily:"'DM Mono',monospace",fontSize:16,fontWeight:700,color:fg}}>{v}</p>
          </Card>)}
        </div>

        <Card style={{marginBottom:12}}>
          <SectionLabel>Impacto por produto ({preview.length})</SectionLabel>
          {preview.map((p,i)=>{
            const delta=p.precoIdeal-(p._precoAntes||0);
            const custoDelta=p.custoTotal-(p._custoAntes||0);
            return<div key={p.id}style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 0",borderBottom:i<preview.length-1?`1px solid ${C.border}`:"none"}}>
              <div style={{flex:1,paddingRight:10}}>
                <p style={{fontSize:13,fontWeight:700,color:C.dark,marginBottom:2}}>{p.nome}</p>
                <p style={{fontSize:11,color:C.gray}}>Custo: {fmt(p._custoAntes||0)} → <strong style={{color:C.rred}}>{fmt(p.custoTotal)}</strong></p>
              </div>
              <div style={{textAlign:"right"}}>
                <p style={{fontFamily:"'DM Mono',monospace",fontSize:12,color:"#B3261E",fontWeight:600}}>{fmt(p._precoAntes||0)}<span style={{color:C.gray}}> → </span>{fmt(p.precoIdeal)}</p>
                <p style={{fontSize:11,fontWeight:700,color:delta>=0?C.rred:C.green}}>{delta>=0?"+":""}{fmt(delta)}</p>
              </div>
            </div>;
          })}
        </Card>

        <div style={{background:C.rL,border:`1.5px solid ${C.rred}44`,borderRadius:12,padding:"12px 14px",marginBottom:12,fontSize:13,color:C.rred,lineHeight:1.6}}>
          ⚠️ Esta ação reajusta os custos e preços ideais de <strong>{preview.length} produtos</strong>. O campo "preço atual de venda" não é alterado.
        </div>
        <Btn onClick={apply}icon={<Zap size={16}/>}>Aplicar reajuste em {preview.length} produtos</Btn>
      </>}

      {active.length===0&&<Empty emoji="📦"title="Nenhum produto"sub="Cadastre produtos para usar o reajuste de custos."action="Calcular"onAction={()=>nav("calculator")}/>}
    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  ANÁLISE DO CARDÁPIO                                                       */
/* ══════════════════════════════════════════════════════════════════════════ */
function AnaliseScreen({products,nav}){
  const C=useC();const t=useContext(ThemeCtx);
  const active=products.filter(p=>!p.arquivado);

  if(active.length<2)return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title="Análise do Cardápio"onBack={()=>nav("more")}/>
    <Empty emoji="📊"title="Poucos dados"sub="Cadastre ao menos 2 produtos para ver a análise completa do cardápio."action="Calcular"onAction={()=>nav("calculator")}/>
  </div>;

  const byStatus={
    excelente:active.filter(p=>p.status==="excelente").length,
    saudavel:active.filter(p=>p.status==="saudavel").length,
    apertado:active.filter(p=>p.status==="apertado").length,
    muito_apertado:active.filter(p=>p.status==="muito_apertado").length,
    prejuizo:active.filter(p=>p.status==="prejuizo").length,
  };

  const avgMarg=active.reduce((s,p)=>s+p.margemReal,0)/active.length;
  const avgPreco=active.reduce((s,p)=>s+p.precoIdeal,0)/active.length;
  const avgCusto=active.reduce((s,p)=>s+p.custoTotal,0)/active.length;
  const avgLucro=active.reduce((s,p)=>s+p.lucroLiquido,0)/active.length;
  const saudaveis=byStatus.excelente+byStatus.saudavel;
  const pctSaudavel=(saudaveis/active.length)*100;
  const cats=[...new Set(active.map(p=>p.categoria))];

  // Portfolio score 0–100
  let score=0;
  score+=Math.min(40,pctSaudavel*0.4);
  score+=Math.min(20,Math.max(0,(avgMarg-10)*1.33));
  score+=byStatus.prejuizo===0?20:Math.max(0,20-byStatus.prejuizo*8);
  score+=Math.min(10,cats.length*2.5);
  score+=Math.min(10,active.length>=5?10:active.length*2);
  score=Math.min(100,Math.round(score));
  const scoreColor=score>=70?C.green:score>=40?C.yellow:C.rred;
  const scoreLabel=score>=80?"Excelente":score>=60?"Saudável":score>=40?"Regular":score>=20?"Fraco":"Crítico";

  const cats_data=cats.map(cat=>{
    const prods=active.filter(p=>p.categoria===cat);
    const avgM=prods.reduce((s,p)=>s+p.margemReal,0)/prods.length;
    const best=[...prods].sort((a,b)=>b.margemReal-a.margemReal)[0];
    const healthy=prods.filter(p=>["saudavel","excelente"].includes(p.status)).length;
    return{cat,count:prods.length,avgM,best,healthy,pctH:prods.length>0?healthy/prods.length*100:0};
  }).sort((a,b)=>b.avgM-a.avgM);

  const donutSegs=[
    {value:byStatus.excelente,color:C.green,label:"Excelente"},
    {value:byStatus.saudavel,color:"#4ADE80",label:"Saudável"},
    {value:byStatus.apertado,color:C.yellow,label:"Apertado"},
    {value:byStatus.muito_apertado,color:C.rred,label:"Crítico"},
    {value:byStatus.prejuizo,color:"#991B1B",label:"Prejuízo"},
  ].filter(d=>d.value>0);

  // Action plan sorted by priority
  const actions=[];
  if(byStatus.prejuizo>0)actions.push({p:0,icon:"🚨",title:`${byStatus.prejuizo} produto${byStatus.prejuizo>1?"s":""} no prejuízo`,body:"Cada venda gera perda real. Aumente o preço para pelo menos o valor mínimo calculado.",cta:"Ver produtos",screen:"products",color:"rred"});
  if(avgMarg<15&&avgMarg>0)actions.push({p:1,icon:"⚠️",title:`Margem média baixa: ${avgMarg.toFixed(1)}%`,body:"O delivery saudável opera com 25–35% de margem líquida. Revise custos ou aumente preços.",cta:"Recalcular",screen:"bulkRecalc",color:"yellow"});
  const belowIdeal=active.filter(p=>p.precoAtual&&+p.precoAtual<p.precoIdeal);
  if(belowIdeal.length>0){const maior=belowIdeal.sort((a,b)=>(b.precoIdeal-+b.precoAtual)-(a.precoIdeal-+a.precoAtual))[0];actions.push({p:2,icon:"💸",title:`${belowIdeal.length} produto${belowIdeal.length>1?"s":""} vendido${belowIdeal.length>1?"s":""} abaixo do ideal`,body:`Maior gap: "${maior.nome}" — ${fmt(maior.precoIdeal-+maior.precoAtual)} abaixo. Você está perdendo margem.`,cta:"Ver produtos",screen:"products",color:"yellow"});}
  if(cats.length<3)actions.push({p:3,icon:"📦",title:"Cardápio pouco diversificado",body:`Apenas ${cats.length} categoria${cats.length>1?"s":""}. Com 3+ categorias você aumenta o ticket médio e reduz o risco.`,cta:null,color:"blue"});
  const semRecipe=active.filter(p=>!p.recipeId);
  if(semRecipe.length>=3)actions.push({p:4,icon:"📋",title:`${semRecipe.length} produtos sem ficha técnica`,body:"Fichas técnicas garantem custos precisos e controle real de ingredientes.",cta:"Fichas",screen:"recipes",color:"blue"});
  if(active.length<5)actions.push({p:5,icon:"➕",title:"Expanda o cardápio",body:`Você tem ${active.length} produto${active.length>1?"s":""}. Cardápios com 5+ produtos têm melhor ranqueamento no iFood.`,cta:"Calcular",screen:"calculator",color:"blue"});
  if(pctSaudavel>=80)actions.push({p:6,icon:"🏆",title:"Cardápio com saúde excelente!",body:`${Math.round(pctSaudavel)}% dos produtos têm margem saudável. Foque em aumentar volume de pedidos.`,cta:null,color:"green"});
  const colorMap={rred:{bg:C.rL,fg:C.rred,btn:C.rred},yellow:{bg:C.yL,fg:C.yellow,btn:C.yellow},blue:{bg:C.bL,fg:C.blue,btn:C.blue},green:{bg:C.gL,fg:C.green,btn:C.green}};

  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title="Análise do Cardápio"sub={`${active.length} produtos · score ${score}/100`}onBack={()=>nav("more")}/>
    <div style={{padding:14}}>

      {/* Score Hero */}
      <Card style={{marginBottom:12,background:"linear-gradient(145deg,#B3261E 0%,#8B1A14 55%,#5C1009 100%)",border:"none",overflow:"hidden",position:"relative"}}>
        <div style={{position:"absolute",top:-20,right:-20,width:120,height:120,borderRadius:"50%",background:"rgba(255,255,255,.06)"}}/>
        <div style={{display:"flex",alignItems:"center",gap:20,position:"relative",zIndex:1}}>
          <div style={{textAlign:"center",flexShrink:0}}>
            <p style={{fontFamily:"'Syne',sans-serif",fontSize:54,fontWeight:900,lineHeight:1,color:"#fff"}}>{score}</p>
            <p style={{fontSize:11,color:"rgba(255,255,255,.7)",marginTop:2}}>/ 100</p>
          </div>
          <div style={{flex:1}}>
            <p style={{fontSize:11,color:"rgba(255,255,255,.75)",textTransform:"uppercase",letterSpacing:1,marginBottom:4}}>Score do Cardápio</p>
            <p style={{fontFamily:"'Syne',sans-serif",fontSize:26,fontWeight:900,color:"#fff",lineHeight:1,marginBottom:10}}>{scoreLabel}</p>
            <div style={{background:"rgba(255,255,255,.25)",borderRadius:6,height:8,overflow:"hidden"}}>
              <div style={{width:score+"%",height:"100%",background:"rgba(255,255,255,.9)",borderRadius:6,transition:"width .9s ease"}}/>
            </div>
          </div>
        </div>
      </Card>

      {/* Distribution */}
      <Card style={{marginBottom:12}}>
        <SectionLabel>Distribuição de saúde dos produtos</SectionLabel>
        <div style={{display:"flex",alignItems:"center",gap:16}}>
          <DonutChart segments={donutSegs}size={88}label={`${active.length}x`}/>
          <div style={{flex:1}}>
            {donutSegs.map(d=><div key={d.label}style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
              <div style={{display:"flex",alignItems:"center",gap:7}}>
                <div style={{width:9,height:9,borderRadius:"50%",background:d.color,flexShrink:0}}/>
                <span style={{fontSize:12,color:C.mid,fontWeight:600}}>{d.label}</span>
              </div>
              <div style={{display:"flex",alignItems:"center",gap:7}}>
                <div style={{width:56,background:C.border,height:5,borderRadius:3,overflow:"hidden"}}>
                  <div style={{width:((d.value/active.length)*100)+"%",height:"100%",background:d.color,borderRadius:3,transition:"width .6s"}}/>
                </div>
                <span style={{fontFamily:"'DM Mono',monospace",fontSize:12,fontWeight:700,color:C.dark,minWidth:16,textAlign:"right"}}>{d.value}</span>
              </div>
            </div>)}
          </div>
        </div>
      </Card>

      {/* KPIs */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:9,marginBottom:12}}>
        {[
          ["Margem média",fmtPct(avgMarg),avgMarg>=25?C.green:avgMarg>=15?C.yellow:C.rred],
          ["Ticket médio",fmt(avgPreco),"#B3261E"],
          ["Custo médio",fmt(avgCusto),C.mid],
          ["Lucro médio/un",fmt(avgLucro),C.green],
        ].map(([l,v,fg])=><Card key={l}style={{padding:"12px 10px"}}>
          <p style={{fontSize:10,color:C.gray,fontWeight:700,textTransform:"uppercase",letterSpacing:.5,marginBottom:4}}>{l}</p>
          <p style={{fontFamily:"'DM Mono',monospace",fontSize:16,fontWeight:700,color:fg}}>{v}</p>
        </Card>)}
      </div>

      {/* Benchmarks iFood */}
      <Card style={{marginBottom:12}}>
        <SectionLabel>📏 Benchmarks do mercado iFood</SectionLabel>
        <p style={{fontSize:11,color:C.gray,marginBottom:12,lineHeight:1.5}}>Referências baseadas em dados típicos de delivery no Brasil</p>
        {[
          ["Margem média",avgMarg,30,"%"],
          ["% Produtos saudáveis",pctSaudavel,75,"%"],
          ["Ticket médio",avgPreco,45,"R$"],
        ].map(([l,v,ref,suf],i)=>{
          const ok=v>=ref;
          const bpct=Math.min(100,(v/ref)*100);
          return<div key={l}style={{marginBottom:i<2?14:0}}>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
              <span style={{fontSize:12,color:C.mid,fontWeight:600}}>{l}</span>
              <span style={{fontSize:12,fontWeight:700,color:ok?C.green:C.yellow}}>{suf==="R$"?fmt(v):v.toFixed(1)+"%"} {ok?"✅":"⚡"}</span>
            </div>
            <div style={{background:C.border,borderRadius:4,height:7,overflow:"hidden"}}>
              <div style={{width:Math.min(100,bpct)+"%",height:"100%",background:ok?C.green:C.yellow,borderRadius:4,transition:"width .7s"}}/>
            </div>
            <p style={{fontSize:10,color:C.gray,marginTop:3}}>Meta: {suf==="R$"?fmt(ref):ref+suf}</p>
          </div>;
        })}
      </Card>

      {/* By category */}
      {cats_data.length>1&&<Card style={{marginBottom:12}}>
        <SectionLabel>Desempenho por categoria</SectionLabel>
        {cats_data.map((d,i)=><div key={d.cat}style={{padding:"10px 0",borderBottom:i<cats_data.length-1?`1px solid ${C.border}`:"none"}}>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
            <div style={{flex:1,paddingRight:8}}>
              <span style={{fontSize:13,fontWeight:700,color:C.dark}}>{d.cat}</span>
              <span style={{fontSize:11,color:C.gray,marginLeft:7}}>{d.count} prod.</span>
            </div>
            <span style={{fontFamily:"'DM Mono',monospace",fontSize:13,fontWeight:700,color:d.avgM>=15?C.green:d.avgM>0?C.yellow:C.rred}}>{fmtPct(d.avgM)}</span>
          </div>
          <MiniBar value={Math.max(0,d.avgM)} max={50} color={d.avgM>=25?C.green:d.avgM>=15?"#22C55E":d.avgM>=8?C.yellow:C.rred}/>
          <p style={{fontSize:10,color:C.gray,marginTop:4}}>⭐ {d.best?.nome||"—"} ({fmtPct(d.best?.margemReal||0)}) · {Math.round(d.pctH)}% saudáveis</p>
        </div>)}
      </Card>}

      {/* Action plan */}
      <SectionLabel>🎯 Plano de ação prioritário</SectionLabel>
      {actions.sort((a,b)=>a.p-b.p).map((ac,i)=>{
        const col=colorMap[ac.color]||colorMap.blue;
        return<div key={i}className="au"style={{background:col.bg,border:`1.5px solid ${col.fg}33`,borderRadius:14,padding:"13px 14px",marginBottom:8,animationDelay:`${i*.04}s`}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:8}}>
            <div style={{flex:1}}>
              <p style={{fontSize:13,fontWeight:700,color:col.fg,marginBottom:3}}>{ac.icon} {ac.title}</p>
              <p style={{fontSize:12,color:C.mid,lineHeight:1.5}}>{ac.body}</p>
            </div>
            {ac.cta&&ac.screen&&<button onClick={()=>nav(ac.screen)}style={{background:col.btn,border:"none",borderRadius:9,padding:"6px 11px",cursor:"pointer",color:"#fff",fontSize:11,fontWeight:700,fontFamily:"inherit",whiteSpace:"nowrap",flexShrink:0,marginTop:2}}>{ac.cta} →</button>}
          </div>
        </div>;
      })}
    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  METAS MENSAIS                                                              */
/* ══════════════════════════════════════════════════════════════════════════ */
function MetasScreen({products,goals,onSaveGoal,nav}){
  const C=useC();
  const active=products.filter(p=>!p.arquivado);
  const [tab,setTab]=useState(0);
  const [metaReceita,setMetaReceita]=useState(goals?.metaReceita||"");
  const [metaLucro,setMetaLucro]=useState(goals?.metaLucro||"");
  const [diasMes,setDiasMes]=useState(goals?.diasMes||"26");
  const [saved,setSaved]=useState(false);

  // Potencial total do cardápio
  const ticketMedio=active.length?active.reduce((s,p)=>s+p.precoIdeal,0)/active.length:0;
  const lucroPorPedido=active.length?active.reduce((s,p)=>s+p.lucroLiquido,0)/active.length:0;
  const margemMedia=active.length?active.reduce((s,p)=>s+p.margemReal,0)/active.length:0;

  function save(){onSaveGoal({id:"goals",metaReceita,metaLucro,diasMes,updatedAt:now()});setSaved(true);setTimeout(()=>setSaved(false),2500);}

  // Análise: quanto vender por dia para bater meta de receita
  const dias=+diasMes||26;
  const receitaDiaria=metaReceita&&+metaReceita>0?(+metaReceita/dias):0;
  const lucroDiario=metaLucro&&+metaLucro>0?(+metaLucro/dias):0;
  const pedidosPorDia=ticketMedio>0?Math.ceil(receitaDiaria/ticketMedio):0;
  const pedidosPorDiaLucro=lucroPorPedido>0?Math.ceil(lucroDiario/lucroPorPedido):0;

  // Top 5 produtos mais rentáveis para bater a meta
  const topProdutos=[...active].sort((a,b)=>b.lucroLiquido-a.lucroLiquido).slice(0,5);

  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title="Metas do Mês"sub="Planejamento de faturamento"onBack={()=>nav("more")}/>
    <div style={{padding:14}}>
      {/* Stats do cardápio atual */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:9,marginBottom:12}}>
        {[
          ["Ticket médio",fmt(ticketMedio),"#B3261E"],
          ["Lucro/pedido",fmt(lucroPorPedido),C.green],
          ["Margem média",fmtPct(margemMedia),margemMedia>=15?C.green:C.yellow],
        ].map(([l,v,fg])=><Card key={l}style={{padding:"11px 8px",textAlign:"center"}}>
          <p style={{fontSize:9,color:C.gray,fontWeight:800,textTransform:"uppercase",letterSpacing:.5,marginBottom:4}}>{l}</p>
          <p style={{fontFamily:"'DM Mono',monospace",fontSize:13,fontWeight:700,color:fg}}>{v}</p>
        </Card>)}
      </div>

      {/* Tab switch */}
      <div style={{display:"flex",background:C.white,borderRadius:12,padding:3,marginBottom:12,boxShadow:"0 2px 8px rgba(0,0,0,.06)"}}>
        {["Meta de Receita","Meta de Lucro"].map((t,i)=><button key={t}onClick={()=>setTab(i)}style={{flex:1,border:"none",borderRadius:10,padding:"9px",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",background:tab===i?"#B3261E":"transparent",color:tab===i?"#fff":C.gray,transition:"all .2s"}}>{t}</button>)}
      </div>

      <Card style={{marginBottom:12}}>
        <SectionLabel>Configurar meta</SectionLabel>
        <Field label="Dias úteis no mês"placeholder="26"value={diasMes}onChange={v=>{setDiasMes(v);setSaved(false);}}/>
        {tab===0
          ?<Field label="Meta de receita mensal"prefix="R$"placeholder="Ex: 10.000"value={metaReceita}onChange={v=>{setMetaReceita(v);setSaved(false);}}/>
          :<Field label="Meta de lucro líquido mensal"prefix="R$"placeholder="Ex: 3.000"value={metaLucro}onChange={v=>{setMetaLucro(v);setSaved(false);}}/>}
        {saved
          ?<div style={{background:C.gL,border:`1.5px solid ${C.gB}`,borderRadius:12,padding:"11px",textAlign:"center",color:C.green,fontWeight:700,fontSize:14}}>✅ Meta salva!</div>
          :<Btn onClick={save}icon={<Save size={15}/>}>Salvar meta</Btn>}
      </Card>

      {/* Análise de receita */}
      {tab===0&&metaReceita&&+metaReceita>0&&ticketMedio>0&&<>
        <div style={{background:"linear-gradient(135deg,#B3261E,#8B1A14)",borderRadius:18,padding:"18px 16px",marginBottom:12,color:"#fff"}}>
          <p style={{fontSize:11,opacity:.8,fontWeight:700,textTransform:"uppercase",letterSpacing:1,marginBottom:6}}>Para faturar {fmt(+metaReceita)}/mês</p>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            <div><p style={{fontFamily:"'Syne',sans-serif",fontSize:34,fontWeight:900,lineHeight:1}}>{pedidosPorDia}</p><p style={{fontSize:12,opacity:.8,marginTop:4}}>pedidos por dia</p></div>
            <div><p style={{fontFamily:"'Syne',sans-serif",fontSize:34,fontWeight:900,lineHeight:1}}>{fmt(receitaDiaria)}</p><p style={{fontSize:12,opacity:.8,marginTop:4}}>por dia</p></div>
          </div>
        </div>
        <Card style={{marginBottom:12}}>
          <SectionLabel>Produtos que mais ajudam</SectionLabel>
          {topProdutos.map((p,i)=>{
            const unsDia=ticketMedio>0?Math.ceil(receitaDiaria/p.precoIdeal):0;
            return<div key={p.id}style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"9px 0",borderBottom:i<topProdutos.length-1?`1px solid ${C.border}`:"none"}}>
              <div style={{flex:1}}>
                <p style={{fontSize:13,fontWeight:700,color:C.dark}}>{p.nome}</p>
                <p style={{fontSize:11,color:C.gray}}>{fmt(p.precoIdeal)}/un · Lucro {fmt(p.lucroLiquido)}</p>
              </div>
              <div style={{textAlign:"right"}}>
                <p style={{fontFamily:"'DM Mono',monospace",fontSize:15,fontWeight:700,color:"#B3261E"}}>{unsDia}/dia</p>
                <p style={{fontSize:10,color:C.gray}}>{unsDia*dias}/mês</p>
              </div>
            </div>;
          })}
        </Card>
      </>}

      {/* Análise de lucro */}
      {tab===1&&metaLucro&&+metaLucro>0&&lucroPorPedido>0&&<>
        <div style={{background:`linear-gradient(135deg,${C.green},#15803D)`,borderRadius:18,padding:"18px 16px",marginBottom:12,color:"#fff"}}>
          <p style={{fontSize:11,opacity:.8,fontWeight:700,textTransform:"uppercase",letterSpacing:1,marginBottom:6}}>Para lucrar {fmt(+metaLucro)}/mês</p>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            <div><p style={{fontFamily:"'Syne',sans-serif",fontSize:34,fontWeight:900,lineHeight:1}}>{pedidosPorDiaLucro}</p><p style={{fontSize:12,opacity:.8,marginTop:4}}>pedidos por dia</p></div>
            <div><p style={{fontFamily:"'Syne',sans-serif",fontSize:34,fontWeight:900,lineHeight:1}}>{fmt(lucroDiario)}</p><p style={{fontSize:12,opacity:.8,marginTop:4}}>lucro por dia</p></div>
          </div>
        </div>
        <Card style={{marginBottom:12}}>
          <SectionLabel>Por produto (vendendo só esse)</SectionLabel>
          {topProdutos.map((p,i)=>{
            const unsDia=p.lucroLiquido>0?Math.ceil(lucroDiario/p.lucroLiquido):"-";
            return<div key={p.id}style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"9px 0",borderBottom:i<topProdutos.length-1?`1px solid ${C.border}`:"none"}}>
              <div style={{flex:1}}>
                <p style={{fontSize:13,fontWeight:700,color:C.dark}}>{p.nome}</p>
                <p style={{fontSize:11,color:C.gray}}>Lucro {fmt(p.lucroLiquido)}/un · {fmtPct(p.margemReal)}</p>
              </div>
              <div style={{textAlign:"right"}}>
                <p style={{fontFamily:"'DM Mono',monospace",fontSize:15,fontWeight:700,color:C.green}}>{unsDia}/dia</p>
              </div>
            </div>;
          })}
        </Card>
      </>}

      {active.length===0&&<Empty emoji="🎯"title="Cadastre produtos primeiro"sub="As metas precisam de produtos calculados para funcionar."action="Calcular"onAction={()=>nav("calculator")}/>}
    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  CUSTO OPERACIONAL                                                          */
/* ══════════════════════════════════════════════════════════════════════════ */
const DEF_EXPENSES=[
  {id:"aluguel",nome:"Aluguel",valor:""},
  {id:"luz",nome:"Luz / Água / Gás",valor:""},
  {id:"funcionarios",nome:"Funcionários",valor:""},
  {id:"internet",nome:"Internet / Telefone",valor:""},
  {id:"sistema",nome:"Sistemas / Apps",valor:""},
  {id:"outros",nome:"Outros fixos",valor:""},
];

function CustoOpScreen({products,opCosts,onSaveOpCosts,nav}){
  const C=useC();
  const [expenses,setExpenses]=useState(opCosts?.expenses?.length>0?opCosts.expenses:DEF_EXPENSES.map(e=>({...e})));
  const [diasMes,setDiasMes]=useState(opCosts?.diasMes||"26");
  const [prodsPorDia,setProdsPorDia]=useState(opCosts?.prodsPorDia||"50");
  const [saved,setSaved]=useState(false);

  function updateExp(id,valor){setExpenses(ex=>ex.map(e=>e.id===id?{...e,valor}:e));setSaved(false);}

  const totalMensal=expenses.reduce((s,e)=>s+(+e.valor||0),0);
  const totalDiario=totalMensal/(+diasMes||26);
  const custoPorProd=totalDiario/(+prodsPorDia||50);

  function save(){
    const data={id:"opCosts",expenses,diasMes,prodsPorDia,custoPorProduto:+custoPorProd.toFixed(4),updatedAt:now()};
    onSaveOpCosts(data);setSaved(true);setTimeout(()=>setSaved(false),2500);
  }

  const active=products.filter(p=>!p.arquivado);
  const produtosImpactados=custoPorProd>0?active.map(p=>({
    ...p,
    novoPrecoIdeal:p.precoIdeal+(custoPorProd/(1-(+p.taxaPlataforma/100+3.5/100))),
    delta:custoPorProd/(1-(+p.taxaPlataforma/100+3.5/100)),
  })).slice(0,5):[];

  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title="Custo Operacional"sub="Distribua seus custos fixos"onBack={()=>nav("more")}/>
    <div style={{padding:14}}>
      <div style={{background:C.bL,border:`1.5px solid ${C.bB}`,borderRadius:13,padding:"12px 14px",marginBottom:14,fontSize:13,color:C.blue,lineHeight:1.6}}>
        💡 Informe seus gastos fixos mensais. Calculamos quanto cada produto precisa absorver e sugerimos o valor para usar em <strong>"Custo fixo rateado"</strong> na calculadora.
      </div>

      <Card style={{marginBottom:12}}>
        <SectionLabel>Gastos mensais fixos</SectionLabel>
        {expenses.map(e=><Field key={e.id}label={e.nome}prefix="R$"placeholder="0,00"value={e.valor}onChange={v=>updateExp(e.id,v)}/>)}
        {totalMensal>0&&<div style={{background:C.redL,border:`1.5px solid #B3261E30`,borderRadius:10,padding:"10px 14px",marginTop:4,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <span style={{fontSize:13,fontWeight:700,color:"#B3261E"}}>Total mensal</span>
          <span style={{fontFamily:"'DM Mono',monospace",fontSize:18,fontWeight:700,color:"#B3261E"}}>{fmt(totalMensal)}</span>
        </div>}
      </Card>

      <Card style={{marginBottom:12}}>
        <SectionLabel>Volume de produção</SectionLabel>
        <Field label="Dias úteis no mês"placeholder="26"value={diasMes}onChange={v=>{setDiasMes(v);setSaved(false);}}/>
        <Field label="Produtos vendidos por dia"placeholder="50"value={prodsPorDia}onChange={v=>{setProdsPorDia(v);setSaved(false);}}note="média geral"/>
      </Card>

      {totalMensal>0&&custoPorProd>0&&<>
        <div style={{background:"linear-gradient(135deg,#B3261E,#8B1A14)",borderRadius:20,padding:"22px 18px",marginBottom:12,color:"#fff",textAlign:"center"}}>
          <p style={{fontSize:11,opacity:.8,fontWeight:700,textTransform:"uppercase",letterSpacing:1,marginBottom:6}}>Custo fixo por produto</p>
          <p style={{fontFamily:"'Syne',sans-serif",fontSize:52,fontWeight:900,letterSpacing:-2,lineHeight:1}}>{fmt(custoPorProd)}</p>
          <p style={{fontSize:12,opacity:.8,marginTop:10}}>Use em "Custo fixo rateado" na calculadora</p>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginTop:16}}>
            {[["Diário",fmt(totalDiario)],["Por produto",fmt(custoPorProd)],[`${prodsPorDia} prod/dia`,fmt(custoPorProd*+prodsPorDia)]].map(([l,v])=>(
              <div key={l}style={{background:"rgba(255,255,255,.15)",borderRadius:10,padding:"10px 6px",textAlign:"center"}}>
                <p style={{fontSize:10,opacity:.75,marginBottom:3}}>{l}</p>
                <p style={{fontFamily:"'DM Mono',monospace",fontSize:13,fontWeight:600}}>{v}</p>
              </div>
            ))}
          </div>
        </div>

        {produtosImpactados.length>0&&<Card style={{marginBottom:12}}>
          <SectionLabel>Impacto nos preços (top 5)</SectionLabel>
          <p style={{fontSize:12,color:C.gray,marginBottom:10,lineHeight:1.5}}>Se você incluir esse custo na calculadora, os preços ideais ficam:</p>
          {produtosImpactados.map((p,i)=><div key={p.id}style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"9px 0",borderBottom:i<produtosImpactados.length-1?`1px solid ${C.border}`:"none"}}>
            <div style={{flex:1}}><p style={{fontSize:13,fontWeight:700,color:C.dark}}>{p.nome}</p><p style={{fontSize:11,color:C.gray}}>{fmt(p.precoIdeal)} → <strong style={{color:C.green}}>{fmt(p.novoPrecoIdeal)}</strong></p></div>
            <p style={{fontFamily:"'DM Mono',monospace",fontSize:12,fontWeight:700,color:C.yellow}}>+{fmt(p.delta)}</p>
          </div>)}
        </Card>}
      </>}

      {saved
        ?<div style={{background:C.gL,border:`1.5px solid ${C.gB}`,borderRadius:12,padding:"13px",textAlign:"center",color:C.green,fontWeight:700,fontSize:14}}>✅ Custo operacional salvo!</div>
        :<Btn onClick={save}icon={<Save size={15}/>}>Salvar custos operacionais</Btn>}
    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  DASHBOARD                                                                 */
/* ══════════════════════════════════════════════════════════════════════════ */
function Dashboard({products,combos,history,nav,settings,goals,sales,estoque}){
  const C=useC();const t=useContext(ThemeCtx);
  const dark=t==="dark";
  const active=products.filter(p=>!p.arquivado);
  const avgM=active.length?active.reduce((s,p)=>s+p.margemReal,0)/active.length:0;
  const avgMAnimated=useCountUp(parseFloat(avgM.toFixed(1)));
  const storeScore=calcScoreLoja(products,goals,sales);
  const bizScore=storeScore.total;
  const bizScoreAnimated=useCountUp(bizScore);
  const alerts=active.filter(p=>["prejuizo","muito_apertado","apertado"].includes(p.status));

  // Real sales data for current month
  const thisMonth=new Date().toISOString().slice(0,7);
  const monthlySales=(sales||[]).filter(s=>s.date&&s.date.startsWith(thisMonth));
  const receitaMes=monthlySales.reduce((s,sl)=>s+(sl.totalReceita||0),0);
  const lucroMes=monthlySales.reduce((s,sl)=>s+(sl.totalLucro||0),0);
  const metaReceita=goals?.metaReceita?+goals.metaReceita:0;
  const metaProgress=metaReceita>0?Math.min(100,(receitaMes/metaReceita)*100):0;
  const best=[...active].sort((a,b)=>b.margemReal-a.margemReal)[0];
  const worst=[...active].sort((a,b)=>a.margemReal-b.margemReal)[0];
  const belowIdeal=active.filter(p=>p.precoAtual&&+p.precoAtual<p.precoIdeal);
  const insights=generateInsights(products,history,settings);
  const insightColorMap={rred:{bg:C.rL,fg:C.rred},yellow:{bg:C.yL,fg:C.yellow},green:{bg:C.gL,fg:C.green},blue:{bg:C.bL,fg:C.blue},gray:{bg:C.lgray,fg:C.gray}};
  const bizLabel=healthLabel(bizScore);
  const bizColor=healthColor(bizScore,t==="dark");

  // Meta stats
  const ticketMedio=active.length?active.reduce((s,p)=>s+p.precoIdeal,0)/active.length:0;
  const lucroPorPedido=active.length?active.reduce((s,p)=>s+p.lucroLiquido,0)/active.length:0;
  const diasMesMeta=goals?.diasMes?+goals.diasMes:26;
  const pedidosDia=ticketMedio>0&&metaReceita>0?Math.ceil((metaReceita/diasMesMeta)/ticketMedio):0;

  // Quick Calc modal state
  const [qcOpen,setQcOpen]=useState(false);
  const [qcCusto,setQcCusto]=useState("");
  const [qcMarg,setQcMarg]=useState(settings.margemPadrao||"30");
  const [qcTaxa,setQcTaxa]=useState(settings.taxaPlataformaPadrao||"12");
  const qcResult=qcCusto&&+qcCusto>0?calcProduct({custoBase:qcCusto,embalagem:"0",outrosCustos:"0",taxaFixa:"0",custoFixoRateado:"0",comissaoInterna:"0",custoProducaoAdicional:"0",perdaEstimada:"0",taxaPlataforma:qcTaxa,taxaPagamento:"3.5",margemDesejada:qcMarg,arredondamento:"90"}):null;

  // Date greeting
  const hora=new Date().getHours();
  const saudacao=hora<12?"Bom dia":hora<18?"Boa tarde":"Boa noite";

  return<div style={{background:C.bg,minHeight:"100vh"}}>
    {/* ── HEADER HERO ── */}
    <div style={{background:"linear-gradient(145deg,#B3261E 0%,#8B1A14 60%,#5C1009 100%)",padding:"22px 18px 32px",color:"#fff",position:"relative",overflow:"hidden"}}>
      {/* decorative circles */}
      <div style={{position:"absolute",top:-30,right:-30,width:140,height:140,borderRadius:"50%",background:"rgba(255,255,255,.06)"}}/>
      <div style={{position:"absolute",bottom:-50,left:-20,width:180,height:180,borderRadius:"50%",background:"rgba(255,255,255,.04)"}}/>
      <div style={{position:"relative",zIndex:1}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
          <div>
            <p style={{fontSize:13,opacity:.8,marginBottom:3}}>{saudacao} 👋</p>
            <h1 style={{fontFamily:"'Syne',sans-serif",fontSize:settings.nomeNegocio?22:24,fontWeight:900,letterSpacing:-.8,marginBottom:2,lineHeight:1.1}}>{settings.nomeNegocio||"Rafa Lucro Delivery"}</h1>
            <p style={{fontSize:12,opacity:.65}}>{settings.tipoNegocio||"Precifique certo. Lucre de verdade."}</p>
          </div>
          {/* Offline indicator */}
          <div onClick={()=>nav("perfilNegocio")}style={{background:"rgba(255,255,255,.15)",borderRadius:10,padding:"7px 9px",cursor:"pointer",display:"flex",alignItems:"center",gap:5,flexShrink:0}}>
            <span style={{fontSize:14}}>🏪</span>
            <span style={{fontSize:10,fontWeight:700,opacity:.8}}>Perfil</span>
          </div>
        </div>
      </div>
    </div>

    <div style={{padding:"0 14px 14px",marginTop:-16}}>
      {active.length===0?(
        <div className="au"style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",minHeight:"65vh",textAlign:"center",padding:"0 20px"}}>
          <div style={{fontSize:72,marginBottom:20}}>🚀</div>
          <h2 style={{fontFamily:"'Syne',sans-serif",fontSize:26,fontWeight:900,color:C.dark,letterSpacing:-.5,marginBottom:10}}>Comece agora!</h2>
          <p style={{fontSize:15,color:C.gray,lineHeight:1.7,marginBottom:32,maxWidth:280}}>Faça seu primeiro cálculo e descubra o preço ideal para seus produtos no iFood.</p>
          <Btn onClick={()=>nav("calculator")}icon={<Calculator size={18}/>}style={{fontSize:16,maxWidth:280,width:"100%"}}>Novo cálculo</Btn>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10,marginTop:14,width:"100%",maxWidth:280}}>
            {[["Combos",()=>nav("combos"),<ShoppingBag size={14}/>],["Fichas",()=>nav("recipes"),<BookOpen size={14}/>],["Mais",()=>nav("more"),<MoreHorizontal size={14}/>]].map(([l,a,i])=>(
              <Btn key={l}variant="secondary"onClick={a}icon={i}style={{fontSize:12,padding:"10px 6px"}}>{l}</Btn>
            ))}
          </div>
        </div>
      ):(
        <>
          {/* ── BUSINESS HEALTH CARD ── */}
          <Card className="au"style={{marginBottom:10,padding:"16px 18px",cursor:"pointer"}}onClick={()=>nav("scoreLoja")}>
            <div style={{display:"flex",alignItems:"center",gap:16}}>
              <ScoreRing score={bizScore}size={60}/>
              <div style={{flex:1}}>
                <p style={{fontSize:11,fontWeight:800,color:C.gray,textTransform:"uppercase",letterSpacing:1,marginBottom:3}}>Score da loja</p>
                <p style={{fontFamily:"'Syne',sans-serif",fontSize:22,fontWeight:900,color:bizColor,lineHeight:1}}>{bizLabel}</p>
                <p style={{fontSize:12,color:C.gray,marginTop:3}}>{active.length} produto{active.length!==1?"s":""} · {combos.length} combo{combos.length!==1?"s":""}</p>
              </div>
              <div style={{textAlign:"right"}}>
                <p style={{fontSize:11,color:C.gray,fontWeight:700,marginBottom:3}}>MARGEM MÉDIA</p>
                <p style={{fontFamily:"'Syne',sans-serif",fontSize:26,fontWeight:900,color:avgM>15?C.green:avgM>0?C.yellow:C.rred,lineHeight:1}}>{avgMAnimated.toFixed(0)}<span style={{fontSize:14}}>%</span></p>
              </div>
            </div>
            {/* Mini dims preview */}
            {storeScore.dims&&storeScore.dims.length>0&&<div style={{marginTop:12,paddingTop:10,borderTop:`1px solid ${C.border}`,display:"flex",gap:6,flexWrap:"wrap"}}>
              {storeScore.dims.map(d=><div key={d.id}style={{display:"flex",alignItems:"center",gap:4,background:C.lgray,borderRadius:8,padding:"4px 8px"}}>
                <span style={{fontSize:11}}>{d.icon}</span>
                <div style={{width:36,height:4,background:C.border,borderRadius:2,overflow:"hidden"}}>
                  <div style={{width:`${Math.round((d.pts/d.max)*100)}%`,height:"100%",background:d.pts/d.max>=.7?C.green:d.pts/d.max>=.4?C.yellow:C.rred,borderRadius:2}}/>
                </div>
              </div>)}
              <div style={{marginLeft:"auto",display:"flex",alignItems:"center",gap:4}}>
                <span style={{fontSize:11,color:C.blue,fontWeight:700}}>Ver detalhes</span>
                <ChevronRight size={13}color={C.blue}/>
              </div>
            </div>}
            {/* Ação mais urgente */}
            {storeScore.acoes&&storeScore.acoes.length>0&&<div style={{marginTop:10,background:C.rL,borderRadius:10,padding:"8px 12px",display:"flex",alignItems:"center",gap:8}}>
              <span style={{fontSize:14}}>{storeScore.acoes[0].icon}</span>
              <div style={{flex:1}}>
                <p style={{fontSize:12,fontWeight:700,color:C.rred,lineHeight:1.3}}>{storeScore.acoes[0].titulo}</p>
              </div>
              <span style={{fontSize:11,color:C.rred,fontWeight:800,background:"rgba(179,38,30,.12)",padding:"2px 7px",borderRadius:8}}>+{storeScore.acoes[0].ganho}pts</span>
            </div>}
            {/* Margin distribution chart */}
            {active.length>=2&&<div style={{marginTop:10,paddingTop:10,borderTop:`1px solid ${C.border}`}}>
              <p style={{fontSize:10,fontWeight:800,color:C.gray,textTransform:"uppercase",letterSpacing:.8,marginBottom:6}}>Distribuição de margem</p>
              <MarginDistChart products={products}/>
            </div>}
          </Card>

          {/* ── IA CONSULTORA BANNER ── */}
          <div className="au"onClick={()=>nav("iaConsultora")}style={{background:"linear-gradient(135deg,#1E293B,#334155)",borderRadius:16,padding:"14px 16px",marginBottom:10,cursor:"pointer",display:"flex",alignItems:"center",gap:12,animationDelay:".02s",boxShadow:"0 4px 20px rgba(0,0,0,.15)"}}>
            <div style={{background:"#7C3AED",borderRadius:12,padding:"10px",display:"flex",flexShrink:0}}><span style={{fontSize:20}}>🤖</span></div>
            <div style={{flex:1}}>
              <p style={{fontSize:14,fontWeight:800,color:"#F1F5F9",marginBottom:2}}>IA Consultora <span style={{background:"#7C3AED",color:"#fff",fontSize:10,padding:"2px 7px",borderRadius:20,fontWeight:700}}>NOVO</span></p>
              <p style={{fontSize:12,color:"#94A3B8"}}>Pergunte qualquer coisa sobre seu negócio</p>
            </div>
            <ChevronRight size={18}color="#94A3B8"/>
          </div>

          {/* ── META PROGRESS ── */}
          {metaReceita>0&&<Card className="au"style={{marginBottom:10,padding:"14px 16px",animationDelay:".03s"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}>
              <div>
                <p style={{fontSize:11,fontWeight:800,color:C.gray,textTransform:"uppercase",letterSpacing:.8,marginBottom:2}}>Meta do Mês</p>
                <p style={{fontSize:18,fontWeight:900,color:C.dark,fontFamily:"'Syne',sans-serif"}}>{fmt(metaReceita)}</p>
              </div>
              <div style={{display:"flex",gap:6}}>
                <button onClick={()=>nav("vendas")}style={{background:C.gL,border:`1px solid ${C.gB}`,borderRadius:9,padding:"5px 11px",fontSize:11,fontWeight:700,color:C.green,cursor:"pointer",fontFamily:"inherit"}}>+ Venda</button>
                <button onClick={()=>nav("metas")}style={{background:C.bL,border:`1px solid ${C.bB}`,borderRadius:9,padding:"5px 11px",fontSize:11,fontWeight:700,color:C.blue,cursor:"pointer",fontFamily:"inherit"}}>Editar →</button>
              </div>
            </div>
            <div style={{background:C.lgray,borderRadius:8,height:8,overflow:"hidden",marginBottom:4}}>
              <div style={{width:metaProgress+"%",height:"100%",background:metaProgress>=100?"linear-gradient(90deg,#15803D,#22C55E)":metaProgress>=60?"linear-gradient(90deg,#B45309,#FBBF24)":"linear-gradient(90deg,#B3261E,#EF4444)",borderRadius:8,transition:"width .8s ease"}}/>
            </div>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:10}}>
              <span style={{fontSize:11,color:C.gray}}>{fmt(receitaMes)} arrecadado</span>
              <span style={{fontSize:11,fontWeight:700,color:metaProgress>=100?C.green:metaProgress>=60?C.yellow:C.rred}}>{metaProgress.toFixed(0)}%</span>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8}}>
              {[
                ["Lucro real",fmt(lucroMes)],
                ["Pedidos/dia",pedidosDia+"x"],
                ["Ticket médio",fmt(ticketMedio)],
              ].map(([l,v])=><div key={l}style={{background:C.lgray,borderRadius:9,padding:"8px 6px",textAlign:"center"}}>
                <p style={{fontSize:9,color:C.gray,fontWeight:700,textTransform:"uppercase",marginBottom:2}}>{l}</p>
                <p style={{fontFamily:"'DM Mono',monospace",fontSize:12,fontWeight:600,color:C.dark}}>{v}</p>
              </div>)}
            </div>
          </Card>}

          {/* ── WEEKLY REVENUE SPARKLINE ── */}
          {(()=>{
            const days=[];
            for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);days.push(d.toISOString().slice(0,10));}
            const dayData=days.map(d=>{
              const daySales=(sales||[]).filter(s=>s.date===d);
              const rec=daySales.reduce((s,v)=>s+(v.totalReceita||0),0);
              const luc=daySales.reduce((s,v)=>s+(v.totalLucro||0),0);
              const lbl=new Date(d+"T12:00:00");
              return{d,rec,luc,label:lbl.toLocaleDateString("pt-BR",{weekday:"short"}).replace(".","")};
            });
            const maxR=Math.max(1,...dayData.map(d=>d.rec));
            const totalSemana=dayData.reduce((s,d)=>s+d.rec,0);
            const lucroSemana=dayData.reduce((s,d)=>s+d.luc,0);
            if(totalSemana===0)return null;
            const W=300,H=64,pad=4;
            const barW=(W-pad*(dayData.length+1))/dayData.length;
            return<Card className="au"style={{marginBottom:10,animationDelay:".04s"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}>
                <div>
                  <p style={{fontSize:10,fontWeight:800,color:C.gray,textTransform:"uppercase",letterSpacing:.8}}>Receita 7 dias</p>
                  <p style={{fontFamily:"'Syne',sans-serif",fontSize:20,fontWeight:900,color:C.dark}}>{fmt(totalSemana)}</p>
                </div>
                <div style={{textAlign:"right"}}>
                  <p style={{fontSize:10,color:C.gray}}>Lucro</p>
                  <p style={{fontFamily:"'DM Mono',monospace",fontSize:14,fontWeight:700,color:C.green}}>{fmt(lucroSemana)}</p>
                </div>
              </div>
              <svg width="100%"viewBox={`0 0 ${W} ${H+18}`}style={{overflow:"visible"}}>
                {dayData.map((d,i)=>{
                  const x=pad+i*(barW+pad);
                  const h=Math.max(2,(d.rec/maxR)*H);
                  const isToday=i===6;
                  return<g key={d.d}>
                    <rect x={x}y={H-h}width={barW}height={h}rx={4}
                      fill={isToday?(dark?"#B3261E":"#B3261E"):(dark?"#334155":"#E5E7EB")}
                      opacity={isToday?1:.7}/>
                    {d.rec>0&&<text x={x+barW/2}y={H-h-4}textAnchor="middle"style={{fontSize:7,fill:dark?"#94A3B8":"#6B7280",fontWeight:600}}>{(d.rec/1000).toFixed(1)}k</text>}
                    <text x={x+barW/2}y={H+13}textAnchor="middle"style={{fontSize:8,fill:isToday?(dark?"#EF4444":"#B3261E"):(dark?"#64748B":"#9CA3AF"),fontWeight:isToday?700:500}}>{d.label}</text>
                  </g>;
                })}
              </svg>
            </Card>;
          })()}

          {/* ── ESTOQUE / VENCIMENTO ALERT ── */}
          {(()=>{
            const estoqueItems=(estoque||[]).map(e=>({...e,st:estoqueStatus(e)}));
            const vencidos=estoqueItems.filter(e=>["vencido","hoje"].includes(e.st.key));
            const proximos=estoqueItems.filter(e=>["critico","proximo"].includes(e.st.key));
            const totalAlerta=vencidos.length+proximos.length;
            if(totalAlerta===0)return null;
            return<div className="au"onClick={()=>nav("estoque")}style={{background:vencidos.length>0?(dark?"#3B1111":"#FEE2E2"):(dark?"#422006":"#FEF3C7"),borderRadius:14,padding:"12px 14px",marginBottom:10,cursor:"pointer",display:"flex",alignItems:"center",gap:12,border:`1.5px solid ${vencidos.length>0?"#DC262633":"#B4530933"}`,animationDelay:".045s"}}>
              <span style={{fontSize:24}}>{vencidos.length>0?"🔴":"🟡"}</span>
              <div style={{flex:1}}>
                <p style={{fontSize:13,fontWeight:800,color:vencidos.length>0?C.rred:C.yellow}}>
                  {vencidos.length>0?`${vencidos.length} item${vencidos.length>1?"ns":""} vencido${vencidos.length>1?"s":""}!`:`${proximos.length} item${proximos.length>1?"ns":""} próximo${proximos.length>1?"s":""} do vencimento`}
                </p>
                <p style={{fontSize:11,color:C.mid,marginTop:2}}>
                  {vencidos.slice(0,2).map(e=>e.nome).join(", ")}{vencidos.length>2?` +${vencidos.length-2}`:""}{vencidos.length>0&&proximos.length>0?" · ":""}
                  {vencidos.length===0?proximos.slice(0,2).map(e=>e.nome).join(", "):""}
                </p>
              </div>
              <ChevronRight size={16}color={vencidos.length>0?C.rred:C.yellow}/>
            </div>;
          })()}

          {/* ── ALERT CARDS ── */}
          <div className="au"style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:10,animationDelay:".05s"}}>
            <Card style={{padding:"13px 14px",borderLeft:`4px solid ${C.rred}`,cursor:"pointer"}}onClick={()=>nav("products")}>
              <p style={{fontSize:10,fontWeight:800,color:C.rred,textTransform:"uppercase",letterSpacing:.8,marginBottom:3}}>Em alerta</p>
              <p style={{fontFamily:"'Syne',sans-serif",fontSize:30,fontWeight:900,color:C.rred,lineHeight:1}}>{alerts.length}</p>
              <p style={{fontSize:11,color:C.gray,marginTop:3}}>precisam revisão</p>
            </Card>
            <Card style={{padding:"13px 14px",borderLeft:`4px solid ${C.yellow}`,cursor:"pointer"}}onClick={()=>nav("products")}>
              <p style={{fontSize:10,fontWeight:800,color:C.yellow,textTransform:"uppercase",letterSpacing:.8,marginBottom:3}}>Preço baixo</p>
              <p style={{fontFamily:"'Syne',sans-serif",fontSize:30,fontWeight:900,color:C.yellow,lineHeight:1}}>{belowIdeal.length}</p>
              <p style={{fontSize:11,color:C.gray,marginTop:3}}>abaixo do ideal</p>
            </Card>
          </div>

          {/* ── QUICK ACTIONS ── */}
          <Card className="au"style={{marginBottom:10,animationDelay:".07s"}}>
            <div style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:8,marginBottom:8}}>
              <Btn onClick={()=>nav("calculator")}icon={<Calculator size={16}/>}style={{fontSize:14}}>Novo cálculo</Btn>
              <Btn variant="secondary"onClick={()=>setQcOpen(true)}icon={<Zap size={15}/>}style={{fontSize:13,background:C.yL,color:C.yellow,border:`1.5px solid ${C.yB}`}}>Rápido</Btn>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:7,marginBottom:7}}>
              {[["Produtos",()=>nav("products"),<Package size={13}/>],["Combos",()=>nav("combos"),<ShoppingBag size={13}/>],["Fichas",()=>nav("recipes"),<BookOpen size={13}/>],["Metas",()=>nav("metas"),<TrendingUp size={13}/>]].map(([l,a,i])=>(
                <Btn key={l}variant="secondary"onClick={a}icon={i}style={{fontSize:11,padding:"9px 4px"}}>{l}</Btn>
              ))}
            </div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:7}}>
              {[
                ["Ações",()=>nav("centralAcoes"),"✅","#16A34A"],
                ["Comparar",()=>nav("comparadorPeriodos"),"🔄","#1D4ED8"],
                ["Lucro",()=>nav("historicoLucro"),"📈","#16A34A"],
                ["Cardápio",()=>nav("engenhariaCardapio"),"🧪","#7C3AED"],
              ].map(([l,a,e,col])=>(
                <button key={l}onClick={a}style={{background:dark?col+"18":col+"0C",border:`1px solid ${col}33`,borderRadius:10,padding:"8px 4px",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",gap:3,fontFamily:"inherit"}}>
                  <span style={{fontSize:14}}>{e}</span>
                  <span style={{fontSize:9,fontWeight:700,color:col}}>{l}</span>
                </button>
              ))}
            </div>
          </Card>

          {/* ── CENTRAL DE AÇÕES BANNER ── */}
          {(()=>{
            const scoreAcoes=storeScore.acoes||[];
            const totalAcoes=scoreAcoes.length;
            if(totalAcoes===0)return null;
            return<div className="au"onClick={()=>nav("centralAcoes")}style={{background:"linear-gradient(135deg,#15803D,#16A34A)",borderRadius:14,padding:"12px 16px",marginBottom:10,cursor:"pointer",display:"flex",alignItems:"center",gap:12,animationDelay:".08s",boxShadow:"0 3px 14px rgba(21,128,61,.2)"}}>
              <div style={{background:"rgba(255,255,255,.2)",borderRadius:10,padding:"8px",display:"flex",flexShrink:0}}><span style={{fontSize:18}}>✅</span></div>
              <div style={{flex:1}}>
                <p style={{fontSize:13,fontWeight:800,color:"#fff"}}>{totalAcoes} ação{totalAcoes>1?"ões":""} recomendada{totalAcoes>1?"s":""}</p>
                <p style={{fontSize:11,color:"rgba(255,255,255,.75)"}}>{scoreAcoes[0]?.titulo?.slice(0,45)}{(scoreAcoes[0]?.titulo||"").length>45?"...":""}</p>
              </div>
              <ChevronRight size={16}color="rgba(255,255,255,.7)"/>
            </div>;
          })()}

          {/* ── INSIGHTS ── */}
          {insights.length>0&&<div className="au"style={{animationDelay:".09s",marginBottom:10}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}>
              <div style={{display:"flex",alignItems:"center",gap:7}}>
                <Zap size={14}color={C.blue}/>
                <span style={{fontSize:11,fontWeight:800,color:C.blue,textTransform:"uppercase",letterSpacing:1}}>Insights</span>
                <span style={{background:C.bL,color:C.blue,borderRadius:20,padding:"1px 8px",fontSize:11,fontWeight:700}}>{insights.length}</span>
              </div>
              {insights.length>3&&<button onClick={()=>nav("products")}style={{background:"none",border:"none",color:C.blue,fontSize:11,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>Ver todos →</button>}
            </div>
            {insights.slice(0,3).map((ins,i)=>{
              const col=insightColorMap[ins.color]||insightColorMap.gray;
              return<div key={ins.id}className="au"style={{background:col.bg,border:`1px solid ${col.fg}22`,borderRadius:14,padding:"12px 14px",marginBottom:8,animationDelay:`${.09+i*.03}s`}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:8}}>
                  <div style={{flex:1}}>
                    <p style={{fontSize:13,fontWeight:700,color:col.fg,marginBottom:3}}>{ins.icon} {ins.title}</p>
                    <p style={{fontSize:12,color:C.mid,lineHeight:1.5}}>{ins.body}</p>
                  </div>
                  {ins.action&&ins.screen&&<button onClick={()=>nav(ins.screen)}style={{background:col.fg,border:"none",borderRadius:9,padding:"6px 11px",cursor:"pointer",color:"#fff",fontSize:11,fontWeight:700,fontFamily:"inherit",whiteSpace:"nowrap",flexShrink:0,marginTop:2}}>{ins.action}</button>}
                </div>
              </div>;
            })}
          </div>}

          {/* ── BEST / WORST ── */}
          {best&&<div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:10}}>
            <Card className="au"style={{borderLeft:`4px solid ${C.green}`,animationDelay:".12s",cursor:"pointer"}}onClick={()=>nav("products")}>
              <p style={{fontSize:10,fontWeight:800,color:C.green,textTransform:"uppercase",letterSpacing:.8,marginBottom:5}}>⭐ Melhor</p>
              <p style={{fontSize:13,fontWeight:700,color:C.dark,marginBottom:3,lineHeight:1.3,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{best.nome}</p>
              <p style={{fontFamily:"'DM Mono',monospace",fontSize:16,fontWeight:600,color:C.green}}>{fmtPct(best.margemReal)}</p>
            </Card>
            {worst&&worst.id!==best.id&&<Card className="au"style={{borderLeft:`4px solid ${C.rred}`,animationDelay:".14s",cursor:"pointer"}}onClick={()=>nav("products")}>
              <p style={{fontSize:10,fontWeight:800,color:C.rred,textTransform:"uppercase",letterSpacing:.8,marginBottom:5}}>⚠️ Atenção</p>
              <p style={{fontSize:13,fontWeight:700,color:C.dark,marginBottom:3,lineHeight:1.3,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{worst.nome}</p>
              <p style={{fontFamily:"'DM Mono',monospace",fontSize:16,fontWeight:600,color:C.rred}}>{fmtPct(worst.margemReal)}</p>
            </Card>}
          </div>}

          {/* ── LAST CALCS ── */}
          {history.length>0&&<Card className="au"style={{marginBottom:10,animationDelay:".16s"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
              <span style={{fontSize:11,fontWeight:800,color:C.gray,textTransform:"uppercase",letterSpacing:.8}}>Últimos cálculos</span>
              <button onClick={()=>nav("history")}style={{background:"none",border:"none",color:C.blue,fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>Ver todos →</button>
            </div>
            {history.slice(0,3).map((h,i)=><div key={h.id}style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 0",borderBottom:i<2?`1px solid ${C.border}`:"none"}}>
              <div><p style={{fontSize:13,fontWeight:700,color:C.dark}}>{h.nome}</p><p style={{fontSize:11,color:C.gray}}>{fmtDate(h.createdAt)}</p></div>
              <div style={{textAlign:"right"}}><p style={{fontFamily:"'DM Mono',monospace",fontSize:14,fontWeight:600,color:"#B3261E"}}>{fmt(h.precoIdeal)}</p><p style={{fontSize:11,fontWeight:700,color:h.margemReal>15?C.green:C.yellow}}>{fmtPct(h.margemReal)}</p></div>
            </div>)}
          </Card>}
        </>
      )}
    </div>

    {/* ── QUICK CALC MODAL ── */}
    {qcOpen&&<div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.55)",zIndex:200,display:"flex",alignItems:"flex-end"}}onClick={()=>setQcOpen(false)}>
      <div onClick={e=>e.stopPropagation()}style={{background:C.white,borderRadius:"22px 22px 0 0",padding:"22px 18px 36px",width:"100%",boxShadow:"0 -8px 40px rgba(0,0,0,.18)"}}>
        <div style={{width:40,height:4,background:C.border,borderRadius:2,margin:"0 auto 18px"}}/>
        <p style={{fontFamily:"'Syne',sans-serif",fontSize:18,fontWeight:900,color:C.dark,marginBottom:4}}>⚡ Calculadora Rápida</p>
        <p style={{fontSize:12,color:C.gray,marginBottom:16}}>Estimativa instantânea sem salvar</p>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:14}}>
          <div>
            <p style={{fontSize:10,fontWeight:700,color:C.mid,textTransform:"uppercase",letterSpacing:.3,marginBottom:5}}>Custo (R$)</p>
            <input autoFocus type="number"value={qcCusto}onChange={e=>setQcCusto(e.target.value)}placeholder="8.50"style={{width:"100%",border:`1.5px solid ${C.border}`,borderRadius:10,padding:"10px 10px",fontSize:15,fontFamily:"'DM Mono',monospace",color:C.dark,background:C.lgray,outline:"none"}}onFocus={e=>e.target.style.borderColor="#B3261E"}onBlur={e=>e.target.style.borderColor=C.border}/>
          </div>
          <div>
            <p style={{fontSize:10,fontWeight:700,color:C.mid,textTransform:"uppercase",letterSpacing:.3,marginBottom:5}}>Margem (%)</p>
            <input type="number"value={qcMarg}onChange={e=>setQcMarg(e.target.value)}placeholder="30"style={{width:"100%",border:`1.5px solid ${C.border}`,borderRadius:10,padding:"10px 10px",fontSize:15,fontFamily:"'DM Mono',monospace",color:C.dark,background:C.lgray,outline:"none"}}onFocus={e=>e.target.style.borderColor="#B3261E"}onBlur={e=>e.target.style.borderColor=C.border}/>
          </div>
          <div>
            <p style={{fontSize:10,fontWeight:700,color:C.mid,textTransform:"uppercase",letterSpacing:.3,marginBottom:5}}>Taxa iFood</p>
            <input type="number"value={qcTaxa}onChange={e=>setQcTaxa(e.target.value)}placeholder="12"style={{width:"100%",border:`1.5px solid ${C.border}`,borderRadius:10,padding:"10px 10px",fontSize:15,fontFamily:"'DM Mono',monospace",color:C.dark,background:C.lgray,outline:"none"}}onFocus={e=>e.target.style.borderColor="#B3261E"}onBlur={e=>e.target.style.borderColor=C.border}/>
          </div>
        </div>
        {qcResult?<div style={{background:"linear-gradient(135deg,#B3261E,#8B1A14)",borderRadius:16,padding:"16px 18px",marginBottom:14,color:"#fff",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div>
            <p style={{fontSize:11,opacity:.8,marginBottom:3}}>PREÇO IDEAL</p>
            <p style={{fontFamily:"'Syne',sans-serif",fontSize:34,fontWeight:900,letterSpacing:-1}}>{fmt(qcResult.precoIdeal)}</p>
            <p style={{fontSize:12,opacity:.8,marginTop:4}}>Sugerido: {fmt(qcResult.precoArredondado)} · Lucro: {fmt(qcResult.lucroLiquido)}</p>
          </div>
          <div style={{textAlign:"right"}}>
            <p style={{fontSize:11,opacity:.8,marginBottom:3}}>MARGEM</p>
            <p style={{fontFamily:"'Syne',sans-serif",fontSize:28,fontWeight:900}}>{qcResult.margemReal.toFixed(0)}%</p>
          </div>
        </div>:<div style={{background:C.lgray,borderRadius:16,padding:"20px",textAlign:"center",marginBottom:14}}>
          <p style={{fontSize:32,marginBottom:6}}>🧮</p>
          <p style={{fontSize:13,color:C.gray}}>Informe o custo para calcular</p>
        </div>}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          <Btn variant="secondary"onClick={()=>setQcOpen(false)}>Fechar</Btn>
          <Btn onClick={()=>{setQcOpen(false);nav("calculator");}}>Cálculo completo</Btn>
        </div>
      </div>
    </div>}
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  CALCULATOR                                                                */
/* ══════════════════════════════════════════════════════════════════════════ */
function CalcScreen({settings,initialData,recipes,allCats,onResult,nav}){
  const C=useC();
  const empty={nome:"",categoria:"Esfiha Salgada",subtipo:"Fechada",recipeId:"",custoBase:"",embalagem:settings.embalagemPadrao,outrosCustos:"0",taxaPlataforma:settings.taxaPlataformaPadrao,taxaPagamento:settings.taxaPagamentoPadrao,taxaFixa:settings.taxaFixaPadrao,margemDesejada:settings.margemPadrao,precoAtual:"",custoFixoRateado:"0",comissaoInterna:"0",perdaEstimada:"0",custoProducaoAdicional:"0",arredondamento:settings.arredondamentoPadrao||"90"};
  const [form,setForm]=useState(initialData?{...empty,...initialData,arredondamento:initialData.arredondamento||settings.arredondamentoPadrao||"90"}:empty);
  const [error,setError]=useState("");
  const [tab,setTab]=useState(0);
  const [adv,setAdv]=useState(settings.modoAvancado||false);
  const set=k=>v=>setForm(f=>({...f,[k]:v}));
  const subtypes=SUBTYPES[form.categoria]||[];
  function calc(){
    if(!form.custoBase||+form.custoBase<=0){setError("Informe o custo base do produto.");return;}
    const r=calcProduct(form);
    if(!r){setError("A soma das taxas + margem ultrapassa 100%. Reduza os valores.");return;}
    setError("");onResult(form,r);
  }
  const preview=form.custoBase&&+form.custoBase>0?calcProduct(form):null;
  const gs=useGetStatus();
  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title={initialData?"Recalcular Produto":"Nova Calculadora"}onBack={()=>nav("dashboard")}
      right={<button onClick={()=>setAdv(v=>!v)}style={{background:"rgba(255,255,255,.2)",border:"none",borderRadius:10,padding:"6px 12px",cursor:"pointer",color:"#fff",fontSize:12,fontWeight:700,fontFamily:"inherit"}}>{adv?"Simples":"Avançado"}</button>}/>
    <div style={{padding:"14px 14px 0"}}>
      <Card style={{marginBottom:10}}>
        <div style={{marginBottom:10}}>
          <label style={{fontSize:12,fontWeight:700,color:C.mid,letterSpacing:.3,textTransform:"uppercase",display:"block",marginBottom:5}}>Nome do produto</label>
          <input type="text"value={form.nome}onChange={e=>set("nome")(e.target.value)}placeholder="Ex: Esfiha de Carne"style={{width:"100%",border:"1.5px solid "+C.border,borderRadius:11,padding:"10px 13px",fontSize:14,outline:"none",color:C.dark,background:C.lgray,fontFamily:"inherit"}}onFocus={e=>e.target.style.borderColor="#B3261E"}onBlur={e=>e.target.style.borderColor=C.border}/>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          <div><label style={{fontSize:12,fontWeight:700,color:C.mid,textTransform:"uppercase",letterSpacing:.3,display:"block",marginBottom:5}}>Categoria</label>
            <select value={form.categoria}onChange={e=>set("categoria")(e.target.value)}style={{width:"100%",border:"1.5px solid "+C.border,borderRadius:11,padding:"10px 11px",fontSize:13,outline:"none",color:C.dark,background:C.lgray,cursor:"pointer",fontFamily:"inherit"}}>{(allCats||CATS).map(c=><option key={c}>{c}</option>)}</select>
          </div>
          {subtypes.length>0&&<div><label style={{fontSize:12,fontWeight:700,color:C.mid,textTransform:"uppercase",letterSpacing:.3,display:"block",marginBottom:5}}>Subtipo</label>
            <select value={form.subtipo||""}onChange={e=>set("subtipo")(e.target.value)}style={{width:"100%",border:"1.5px solid "+C.border,borderRadius:11,padding:"10px 11px",fontSize:13,outline:"none",color:C.dark,background:C.lgray,cursor:"pointer",fontFamily:"inherit"}}>{subtypes.map(s=><option key={s}>{s}</option>)}</select>
          </div>}
        </div>
      </Card>
      {recipes.length>0&&<Card style={{marginBottom:10,padding:"12px 14px"}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <BookOpen size={15}color={C.blue}style={{flexShrink:0}}/>
          <div style={{flex:1}}>
            <p style={{fontSize:11,fontWeight:700,color:C.blue,textTransform:"uppercase",letterSpacing:.5,marginBottom:3}}>Vincular ficha técnica</p>
            <select value={form.recipeId||""}onChange={e=>{const id=e.target.value;if(!id){set("recipeId")("");return;}const r=recipes.find(x=>x.id===id);if(r){set("recipeId")(id);set("custoBase")(r.custoPorUnidade.toString());}}}style={{width:"100%",border:"none",background:"transparent",fontSize:13,color:form.recipeId?C.dark:C.gray,fontFamily:"inherit",cursor:"pointer",outline:"none"}}>
              <option value="">Nenhuma (custo manual)</option>
              {recipes.map(r=><option key={r.id}value={r.id}>{r.nome} — {fmt(r.custoPorUnidade)}/un</option>)}
            </select>
          </div>
          {form.recipeId&&<button onClick={()=>{set("recipeId")("");}}style={{background:C.lgray,border:"none",borderRadius:7,padding:"4px 8px",cursor:"pointer",color:C.gray,fontSize:11,fontFamily:"inherit"}}>✕</button>}
        </div>
        {form.recipeId&&<p style={{fontSize:11,color:C.green,fontWeight:600,marginTop:6}}>✅ Custo base preenchido automaticamente da ficha</p>}
      </Card>}
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8,marginBottom:10}}>
        {PLANS.map(p=><div key={p.name}onClick={()=>set("taxaPlataforma")(p.pct)}style={{border:`2px solid ${form.taxaPlataforma===p.pct?"#B3261E":C.border}`,borderRadius:12,padding:"10px 6px",textAlign:"center",cursor:"pointer",background:form.taxaPlataforma===p.pct?C.redL:C.white,transition:"all .15s"}}>
          <p style={{fontFamily:"'Syne',sans-serif",fontSize:20,fontWeight:900,color:form.taxaPlataforma===p.pct?"#B3261E":C.dark}}>{p.pct}%</p>
          <p style={{fontSize:11,fontWeight:700,color:C.dark}}>{p.name}</p>
          <p style={{fontSize:10,color:C.gray}}>{p.desc}</p>
        </div>)}
      </div>
      <div style={{display:"flex",background:C.white,borderRadius:12,padding:3,marginBottom:10,boxShadow:"0 2px 8px rgba(0,0,0,.06)"}}>
        {["Custos","Taxas","Resultado"].map((t,i)=><button key={t}onClick={()=>setTab(i)}style={{flex:1,border:"none",borderRadius:10,padding:"9px",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",background:tab===i?"#B3261E":"transparent",color:tab===i?"#fff":C.gray,transition:"all .2s"}}>{t}</button>)}
      </div>
    </div>
    <div style={{padding:"0 14px 80px"}}>
      {tab===0&&<Card className="au">
        <SectionLabel>Custos do produto</SectionLabel>
        <Field label="Custo base *"prefix="R$"placeholder="Ex: 8,50"value={form.custoBase}onChange={set("custoBase")}note="ingredientes"/>
        <Field label="Embalagem"prefix="R$"placeholder="1,50"value={form.embalagem}onChange={set("embalagem")}/>
        <Field label="Outros custos"prefix="R$"placeholder="0,00"value={form.outrosCustos}onChange={set("outrosCustos")}note="variáveis"/>
        {adv&&<><SectionLabel>Campos avançados</SectionLabel>
          <Field label="Custo fixo rateado"prefix="R$"placeholder="0"value={form.custoFixoRateado}onChange={set("custoFixoRateado")}note="aluguel, luz..."/>
          <Field label="Comissão interna"prefix="R$"placeholder="0"value={form.comissaoInterna}onChange={set("comissaoInterna")}/>
          <Field label="Perda estimada"suffix="%"placeholder="0"value={form.perdaEstimada}onChange={set("perdaEstimada")}note="desperdício"/>
          <Field label="Custo adicional de produção"prefix="R$"placeholder="0"value={form.custoProducaoAdicional}onChange={set("custoProducaoAdicional")}/></>}
      </Card>}
      {tab===1&&<Card className="au">
        <SectionLabel>Taxas da plataforma</SectionLabel>
        <Field label="Taxa iFood %"suffix="%"placeholder="12"value={form.taxaPlataforma}onChange={set("taxaPlataforma")}/>
        <Field label="Taxa de pagamento"suffix="%"placeholder="3,5"value={form.taxaPagamento}onChange={set("taxaPagamento")}note="geralmente 3,5%"/>
        <Field label="Taxa fixa por pedido"prefix="R$"placeholder="0,99"value={form.taxaFixa}onChange={set("taxaFixa")}/>
        <SectionLabel>Lucro desejado</SectionLabel>
        <Field label="Margem desejada"suffix="%"placeholder="30"value={form.margemDesejada}onChange={set("margemDesejada")}/>
        <Field label="Preço atual de venda"prefix="R$"placeholder="opcional"value={form.precoAtual}onChange={set("precoAtual")}note="para comparação"/>
        <Field label="Arredondamento"select options={["90","99","inteiro","50"]}value={form.arredondamento}onChange={set("arredondamento")}/>
      </Card>}
      {tab===2&&(preview?(
        <div className="au">
          {/* MARGIN METER */}
          <Card style={{marginBottom:12,textAlign:"center",padding:"20px"}}>
            <p style={{fontSize:11,fontWeight:800,color:C.gray,textTransform:"uppercase",letterSpacing:1,marginBottom:12}}>Margem real</p>
            <MarginMeter value={preview.margemReal} size={140}/>
            <div style={{marginTop:8}}><StatusBadge status={gs(preview.margemReal).key}/></div>
          </Card>
          {/* PRICE RESULT */}
          <div style={{background:"linear-gradient(135deg,#B3261E,#8B1A14)",borderRadius:18,padding:"20px",marginBottom:12,color:"#fff",textAlign:"center"}}>
            <p style={{fontSize:11,opacity:.75,marginBottom:4,letterSpacing:1}}>PREÇO IDEAL DE VENDA</p>
            <p style={{fontFamily:"'Syne',sans-serif",fontSize:44,fontWeight:900,letterSpacing:-2,lineHeight:1}}>{fmt(preview.precoIdeal)}</p>
            <p style={{fontSize:13,opacity:.85,marginTop:8}}>Sugestão: <strong>{fmt(preview.precoArredondado)}</strong> · Mínimo: <strong>{fmt(preview.precoMinimo)}</strong></p>
          </div>
          {/* COST DNA */}
          <Card style={{marginBottom:12}}>
            <SectionLabel>DNA do preço</SectionLabel>
            <CostDNA custoTotal={preview.custoTotal} totalTaxas={preview.totalTaxas} lucroLiquido={preview.lucroLiquido} precoIdeal={preview.precoIdeal}/>
            <div style={{marginTop:14}}>
              {[["Custo total",fmt(preview.custoTotal),C.dark],["Total em taxas",fmt(preview.totalTaxas),C.rred],["Lucro líquido",fmt(preview.lucroLiquido),C.green]].map(([l,v,fg])=>(
                <div key={l}style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:`1px solid ${C.border}`}}>
                  <span style={{fontSize:13,color:C.gray}}>{l}</span><span style={{fontFamily:"'DM Mono',monospace",fontSize:14,fontWeight:600,color:fg}}>{v}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      ):<Card style={{textAlign:"center",padding:"36px 20px"}}><p style={{fontSize:40,marginBottom:10}}>🧮</p><p style={{fontSize:14,color:C.gray}}>Preencha os custos para ver o resultado aqui.</p></Card>)}
      {error&&<div style={{background:C.rL,border:`1.5px solid ${C.rred}44`,borderRadius:12,padding:"12px 14px",margin:"12px 0",color:C.rred,fontSize:14,fontWeight:600}}>⚠️ {error}</div>}
      <div style={{marginTop:14,display:"flex",flexDirection:"column",gap:8}}>
        <Btn onClick={calc}icon={<Calculator size={17}/>}style={{fontSize:15}}>Calcular e salvar resultado</Btn>
        <Btn variant="secondary"onClick={()=>{setForm(empty);setError("");setTab(0);}}icon={<RotateCcw size={14}/>}style={{fontSize:13}}>Limpar campos</Btn>
      </div>
    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  RESULT                                                                    */
/* ══════════════════════════════════════════════════════════════════════════ */
function ResultScreen({inputs,result,onSave,nav,onEdit,saved,goals}){
  const C=useC();const gs=useGetStatus();
  const [copied,setCopied]=useState(false);
  if(!result){nav("calculator");return null;}
  const s=gs(result.margemReal);
  const hasCurrent=inputs.precoAtual&&+inputs.precoAtual>0;
  const diff=hasCurrent?+inputs.precoAtual-result.precoIdeal:0;

  // Projection calculation
  const diasMes=goals?.diasMes?+goals.diasMes:26;
  const projVendas=[5,10,20,50];

  // Price sensitivity: what happens at ±10%
  const precoMinus10=result.precoIdeal*0.90;
  const precoPlus10=result.precoIdeal*1.10;
  const taxaOp=(+inputs.taxaPlataforma+(+inputs.taxaPagamento||3.5)+(+inputs.perdaEstimada||0))/100;
  const lucroMinus10=precoMinus10-(precoMinus10*taxaOp)-result.custoTotal;
  const lucroPlus10=precoPlus10-(precoPlus10*taxaOp)-result.custoTotal;
  const margMinus10=(lucroMinus10/precoMinus10)*100;
  const margPlus10=(lucroPlus10/precoPlus10)*100;

  // Sensitivity bar position (ideal = center = 50%)
  const minP=result.precoMinimo*0.95;
  const maxP=result.precoIdeal*1.3;
  const idPos=Math.round(((result.precoIdeal-minP)/(maxP-minP))*100);
  const arrPos=Math.round(((result.precoArredondado-minP)/(maxP-minP))*100);
  const curPos=hasCurrent?Math.round(((+inputs.precoAtual-minP)/(maxP-minP))*100):-1;

  function copyPrice(){
    const txt=fmt(result.precoArredondado||result.precoIdeal).replace(/[R$\s]/g,"").trim();
    navigator.clipboard?.writeText(txt).then(()=>{setCopied(true);setTimeout(()=>setCopied(false),2000);}).catch(()=>{});
  }
  function shareWhatsApp(){
    const nome=inputs.nome||"Produto";
    const msg=`*${nome}*\n\n`+
      `💰 Preço ideal: *${fmt(result.precoIdeal)}*\n`+
      `✅ Sugestão arredondada: *${fmt(result.precoArredondado)}*\n`+
      `📉 Preço mínimo (break-even): ${fmt(result.precoMinimo)}\n`+
      `📊 Margem de lucro: *${fmtPct(result.margemReal)}* — ${s.label}\n`+
      `💵 Lucro líquido/unidade: ${fmt(result.lucroLiquido)}\n`+
      `🏷️ Taxa iFood: ${inputs.taxaPlataforma}% + ${inputs.taxaPagamento||3.5}% pagamento\n\n`+
      `_Calculado com Rafa Lucro Delivery_ 🚀`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`,"_blank");
  }

  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title="Resultado"onBack={()=>nav("calculator")}/>
    <div style={{padding:14}}>
      {/* Main price hero */}
      <div className="ap"style={{background:"linear-gradient(145deg,#B3261E 0%,#8B1A14 60%,#5C1009 100%)",borderRadius:22,padding:"26px 22px",marginBottom:12,color:"#fff",textAlign:"center",boxShadow:"0 12px 40px #B3261E44",position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",top:-20,right:-20,width:100,height:100,borderRadius:"50%",background:"rgba(255,255,255,.06)"}}/>
        {inputs.nome&&<p style={{fontSize:13,opacity:.85,fontWeight:700,marginBottom:3,position:"relative",zIndex:1}}>{inputs.nome} · {inputs.categoria}</p>}
        <p style={{fontSize:11,opacity:.7,marginBottom:8,letterSpacing:1,position:"relative",zIndex:1}}>PREÇO IDEAL DE VENDA</p>
        <p style={{fontFamily:"'Syne',sans-serif",fontSize:52,fontWeight:900,letterSpacing:-2,lineHeight:1,position:"relative",zIndex:1}}>{fmt(result.precoIdeal)}</p>
        <div style={{background:"rgba(255,255,255,.15)",borderRadius:12,padding:"9px 18px",display:"inline-flex",alignItems:"center",gap:10,marginTop:12,flexWrap:"wrap",justifyContent:"center",position:"relative",zIndex:1}}>
          <span style={{fontSize:12,opacity:.9}}>Sugerido: <strong>{fmt(result.precoArredondado)}</strong></span>
          <span style={{opacity:.5}}>|</span>
          <span style={{fontSize:12,opacity:.9}}>Mínimo: <strong>{fmt(result.precoMinimo)}</strong></span>
        </div>
        <div style={{marginTop:12,position:"relative",zIndex:1}}><span style={{background:"rgba(255,255,255,.22)",padding:"5px 14px",borderRadius:20,fontSize:13,fontWeight:700}}>{s.icon} {s.label} — {fmtPct(result.margemReal)}</span></div>
      </div>

      {/* Status tip */}
      {/* Cost DNA visual breakdown */}
      <Card className="au"style={{marginBottom:12,animationDelay:".04s"}}>
        <SectionLabel>DNA do preço</SectionLabel>
        <CostDNA custoTotal={result.custoTotal} totalTaxas={result.totalTaxas} lucroLiquido={result.lucroLiquido} precoIdeal={result.precoIdeal}/>
      </Card>

      {/* ── Preço por canal ── */}
      {(()=>{
        const marg=+inputs.margemDesejada||30;
        const canais=CHANNELS.map(ch=>{
          const r=calcCanal(result.custoTotal,marg,ch);
          return r?{...ch,...r}:null;
        }).filter(Boolean);
        const best=canais.reduce((a,b)=>b.lucro>a.lucro?b:a,canais[0]);
        return<Card className="au"style={{marginBottom:12,animationDelay:".05s"}}>
          <SectionLabel>💳 Preço por canal de venda</SectionLabel>
          <p style={{fontSize:12,color:C.gray,marginBottom:12,lineHeight:1.5}}>Mesmo produto, preços diferentes — cada canal tem taxas distintas.</p>
          <div style={{display:"flex",flexDirection:"column",gap:8}}>
            {canais.map(ch=>{
              const isBest=ch.id===best.id;
              const isCurrent=ch.id==="ifood"+inputs.taxaPlataforma||(ch.id==="ifood12"&&+inputs.taxaPlataforma===12)||(ch.id==="ifood23"&&+inputs.taxaPlataforma===23)||(ch.id==="ifood27"&&+inputs.taxaPlataforma===27);
              return<div key={ch.id}style={{background:isBest?ch.cor+"18":C.lgray,border:`1.5px solid ${isBest?ch.cor+"55":C.border}`,borderRadius:13,padding:"11px 13px",position:"relative"}}>
                {isBest&&<span style={{position:"absolute",top:-9,right:12,background:ch.cor,color:"#fff",fontSize:9,fontWeight:800,padding:"2px 8px",borderRadius:20,letterSpacing:.5}}>MELHOR LUCRO</span>}
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                  <div style={{flex:1}}>
                    <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:3}}>
                      <span style={{fontSize:16}}>{ch.icon}</span>
                      <span style={{fontSize:14,fontWeight:800,color:C.dark}}>{ch.label}</span>
                      {isCurrent&&<span style={{background:C.bL,color:C.blue,fontSize:9,fontWeight:800,padding:"1px 7px",borderRadius:10,letterSpacing:.3}}>ATUAL</span>}
                    </div>
                    <p style={{fontSize:11,color:C.gray,marginBottom:4}}>{ch.desc}</p>
                    <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
                      <span style={{fontSize:11,fontWeight:700,color:ch.lucro>0?C.green:C.rred}}>Lucro: {fmt(ch.lucro)}</span>
                      <span style={{fontSize:11,color:C.gray}}>Margem: {ch.margemReal.toFixed(1)}%</span>
                    </div>
                  </div>
                  <div style={{textAlign:"right",flexShrink:0,paddingLeft:10}}>
                    <p style={{fontFamily:"'DM Mono',monospace",fontSize:18,fontWeight:700,color:ch.cor}}>{fmt(ch.precoIdeal)}</p>
                    <p style={{fontSize:10,color:C.gray}}>preço ideal</p>
                  </div>
                </div>
              </div>;
            })}
          </div>
          <p style={{fontSize:11,color:C.gray,marginTop:10,lineHeight:1.5}}>💡 Cobrar o mesmo preço em todos os canais significa <strong>lucro diferente</strong> em cada um.</p>
        </Card>;
      })()}

      <div className="au"style={{background:s.bg,border:`1.5px solid ${s.fg}30`,borderRadius:14,padding:"13px 16px",marginBottom:12,display:"flex",gap:10,animationDelay:".06s"}}>
        <span style={{fontSize:20}}>{s.icon}</span><div><p style={{fontSize:14,fontWeight:700,color:s.fg,marginBottom:2}}>{s.label}</p><p style={{fontSize:13,color:s.fg,opacity:.9}}>{s.tip}</p></div>
      </div>

      {/* Price sensitivity bar */}
      <Card className="au"style={{marginBottom:12,animationDelay:".07s"}}>
        <SectionLabel>Sensibilidade de preço</SectionLabel>
        <div style={{position:"relative",height:8,background:C.lgray,borderRadius:4,margin:"8px 0 24px",overflow:"visible"}}>
          {/* colored track zones */}
          <div style={{position:"absolute",left:0,right:0,height:"100%",background:`linear-gradient(90deg,${C.rred}44,${C.yellow}44,${C.green}44)`,borderRadius:4}}/>
          {/* markers */}
          {[
            {pos:Math.max(0,Math.min(100,(result.precoMinimo-minP)/(maxP-minP)*100)),label:"Mín",color:C.rred},
            {pos:Math.max(0,Math.min(100,idPos)),label:"Ideal",color:"#B3261E"},
            {pos:Math.max(0,Math.min(100,arrPos)),label:"Sug.",color:C.green},
            ...(hasCurrent&&curPos>=0?[{pos:Math.max(0,Math.min(100,curPos)),label:"Atual",color:C.blue}]:[]),
          ].map((m,i)=><div key={i}style={{position:"absolute",left:`${m.pos}%`,transform:"translateX(-50%)",display:"flex",flexDirection:"column",alignItems:"center",gap:3}}>
            <div style={{width:12,height:12,borderRadius:"50%",background:m.color,border:"2px solid #fff",boxShadow:`0 1px 4px ${m.color}66`,marginTop:-2}}/>
            <span style={{fontSize:9,fontWeight:700,color:m.color,whiteSpace:"nowrap",marginTop:6}}>{m.label}</span>
          </div>)}
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginTop:4}}>
          {[
            ["-10% do ideal",fmt(precoMinus10),lucroMinus10>0?fmtPct(margMinus10):"Prejuízo",lucroMinus10>0?C.yellow:C.rred],
            ["+10% do ideal",fmt(precoPlus10),fmtPct(margPlus10),C.green],
          ].map(([l,p,m,fg])=><div key={l}style={{background:C.lgray,borderRadius:10,padding:"10px 12px",textAlign:"center"}}>
            <p style={{fontSize:10,color:C.gray,fontWeight:700,marginBottom:4}}>{l}</p>
            <p style={{fontFamily:"'DM Mono',monospace",fontSize:14,fontWeight:700,color:C.dark}}>{p}</p>
            <p style={{fontSize:11,fontWeight:700,color:fg,marginTop:2}}>{m}</p>
          </div>)}
        </div>
      </Card>

      {/* Current price comparison */}
      {hasCurrent&&<Card className="au"style={{marginBottom:12,animationDelay:".09s"}}>
        <SectionLabel>Comparação com preço atual</SectionLabel>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:10}}>
          <div style={{background:C.lgray,borderRadius:11,padding:13,textAlign:"center"}}><p style={{fontSize:11,fontWeight:700,color:C.gray,marginBottom:3}}>SEU PREÇO ATUAL</p><p style={{fontFamily:"'DM Mono',monospace",fontSize:20,fontWeight:500,color:C.dark}}>{fmt(+inputs.precoAtual)}</p></div>
          <div style={{background:C.redL,borderRadius:11,padding:13,textAlign:"center",border:`1.5px solid #B3261E30`}}><p style={{fontSize:11,fontWeight:700,color:"#B3261E",marginBottom:3}}>PREÇO IDEAL</p><p style={{fontFamily:"'DM Mono',monospace",fontSize:20,fontWeight:500,color:"#B3261E"}}>{fmt(result.precoIdeal)}</p></div>
        </div>
        <div style={{textAlign:"center",fontSize:14,fontWeight:700,color:diff<-0.01?C.rred:C.green}}>{diff<-0.01?`⬇️ Abaixo do ideal em ${fmt(Math.abs(diff))}`:diff>0.01?`✅ Acima do ideal em ${fmt(diff)}`:"✅ Preço perfeito!"}</div>
      </Card>}

      {/* Cost breakdown */}
      <Card className="au"style={{marginBottom:12,animationDelay:".1s"}}>
        <SectionLabel>Detalhamento completo</SectionLabel>
        {[["Custo base",+inputs.custoBase],["Embalagem",+inputs.embalagem],["Outros custos",+inputs.outrosCustos],["Taxa fixa",+inputs.taxaFixa],...(+inputs.custoFixoRateado>0?[["Custo fixo rateado",+inputs.custoFixoRateado]]:[]),["Custo total",result.custoTotal],[`Taxas (${inputs.taxaPlataforma}%+${inputs.taxaPagamento}%)`,result.totalTaxas],["Lucro líquido",result.lucroLiquido]].map(([l,v],i,arr)=>(
          <div key={i}style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:`1px solid ${C.border}`}}>
            <span style={{fontSize:13,color:C.gray,flex:1}}>{l}</span>
            <span style={{fontFamily:"'DM Mono',monospace",fontSize:13,fontWeight:i>=arr.length-2?700:400,color:l.includes("Lucro")?C.green:l.includes("Taxa")||l.includes("taxa")?C.rred:C.dark}}>{fmt(v)}</span>
          </div>))}
      </Card>

      {/* Monthly projection */}
      <Card className="au"style={{marginBottom:12,animationDelay:".12s"}}>
        <SectionLabel>Projeção mensal ({diasMes} dias úteis)</SectionLabel>
        <div style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:8}}>
          {projVendas.map(qtd=>{
            const lucroMes=result.lucroLiquido*qtd*diasMes;
            const receitaMes=result.precoArredondado*qtd*diasMes;
            return<div key={qtd}style={{background:C.lgray,borderRadius:12,padding:"12px 10px",textAlign:"center"}}>
              <p style={{fontSize:11,color:C.gray,fontWeight:700,marginBottom:3}}>{qtd}/dia · {qtd*diasMes}/mês</p>
              <p style={{fontFamily:"'DM Mono',monospace",fontSize:14,fontWeight:700,color:C.green,marginBottom:1}}>{fmt(lucroMes)}</p>
              <p style={{fontSize:10,color:C.gray}}>receita: {fmt(receitaMes)}</p>
            </div>;
          })}
        </div>
        <p style={{fontSize:11,color:C.gray,marginTop:10,textAlign:"center",lineHeight:1.5}}>Baseado no preço sugerido ({fmt(result.precoArredondado)}) e lucro líquido de {fmt(result.lucroLiquido)}/un</p>
      </Card>

      {/* Actions */}
      <div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:16}}>
        {!saved?<Btn variant="green"onClick={onSave}icon={<Save size={16}/>}style={{fontSize:15}}>Salvar produto</Btn>
          :<div style={{background:C.gL,border:`1.5px solid ${C.gB}`,borderRadius:13,padding:14,textAlign:"center",color:C.green,fontWeight:700,fontSize:15}}>✅ Produto salvo!</div>}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
          <Btn variant="secondary"onClick={onEdit}icon={<Edit2 size={14}/>}style={{fontSize:13}}>Editar</Btn>
          <Btn variant="secondary"onClick={()=>nav("dashboard")}icon={<Home size={14}/>}style={{fontSize:13}}>Início</Btn>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
          <Btn variant="secondary"onClick={copyPrice}icon={<Copy size={14}/>}style={{fontSize:13,background:copied?C.gL:C.lgray,color:copied?C.green:C.dark}}>{copied?"✅ Copiado!":"Copiar preço"}</Btn>
          <Btn variant="secondary"onClick={shareWhatsApp}style={{fontSize:13,background:"#25D366",color:"#fff"}}>📲 WhatsApp</Btn>
        </div>
      </div>
    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  PRODUCTS                                                                  */
/* ══════════════════════════════════════════════════════════════════════════ */
function ProductsScreen({products,onEdit,onDelete,onDuplicate,onFavorite,onArchive,onDetail,nav}){
  const C=useC();
  const gs=useGetStatus();
  const [q,setQ]=useState("");const [cat,setCat]=useState("Todos");const [sort,setSort]=useState("recente");const [arch,setArch]=useState(false);const [statusFilter,setStatusFilter]=useState("todos");
  const base=products.filter(p=>arch?p.arquivado:!p.arquivado);
  const cats=["Todos",...new Set(base.map(p=>p.categoria))];
  let list=base
    .filter(p=>cat==="Todos"||p.categoria===cat)
    .filter(p=>statusFilter==="todos"||p.status===statusFilter)
    .filter(p=>!q||(p.nome||"").toLowerCase().includes(q.toLowerCase()));
  if(sort==="margem")list=[...list].sort((a,b)=>b.margemReal-a.margemReal);
  else if(sort==="preco")list=[...list].sort((a,b)=>b.precoIdeal-a.precoIdeal);
  else if(sort==="nome")list=[...list].sort((a,b)=>(a.nome||"").localeCompare(b.nome||""));
  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title="Produtos"sub={`${base.length} cadastrado${base.length!==1?"s":""}`}onBack={()=>nav("dashboard")}
      right={<button onClick={()=>nav("calculator")}style={{background:"rgba(255,255,255,.2)",border:"none",borderRadius:10,padding:"7px 13px",cursor:"pointer",color:"#fff",fontSize:13,fontWeight:700,fontFamily:"inherit",display:"flex",alignItems:"center",gap:5}}><Plus size={14}/>Novo</button>}/>
    <div style={{padding:14}}>
      <div style={{position:"relative",marginBottom:10}}><Search size={15}style={{position:"absolute",left:13,top:"50%",transform:"translateY(-50%)",color:C.gray}}/>
        <input value={q}onChange={e=>setQ(e.target.value)}placeholder="Buscar produto..."style={{width:"100%",border:"1.5px solid "+C.border,borderRadius:12,padding:"11px 13px 11px 36px",fontSize:14,outline:"none",background:C.white,fontFamily:"inherit",color:C.dark}}onFocus={e=>e.target.style.borderColor="#B3261E"}onBlur={e=>e.target.style.borderColor=C.border}/>
      </div>
      {cats.length>2&&<div style={{display:"flex",gap:7,overflowX:"auto",paddingBottom:10,marginBottom:6}}>
        {cats.map(c=><button key={c}onClick={()=>setCat(c)}style={{background:cat===c?"#B3261E":C.white,color:cat===c?"#fff":C.gray,border:"none",borderRadius:20,padding:"6px 13px",fontSize:12,fontWeight:700,cursor:"pointer",whiteSpace:"nowrap",fontFamily:"inherit"}}>{c}</button>)}
      </div>}
      <div style={{display:"flex",gap:7,marginBottom:8,alignItems:"center",flexWrap:"wrap"}}>
        {[["recente","Recentes"],["margem","Margem"],["preco","Preço"],["nome","A-Z"]].map(([v,l])=>(
          <button key={v}onClick={()=>setSort(v)}style={{background:sort===v?C.bL:"transparent",color:sort===v?C.blue:C.gray,border:`1px solid ${sort===v?C.bB:C.border}`,borderRadius:8,padding:"5px 11px",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>{l}</button>
        ))}
        <button onClick={()=>setArch(v=>!v)}style={{marginLeft:"auto",background:"transparent",border:"none",color:C.gray,fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>{arch?"Ver ativos":"Arquivados"}</button>
      </div>
      <div style={{display:"flex",gap:6,overflowX:"auto",paddingBottom:8,marginBottom:8}}>
        {[["todos","Todos"],["excelente","⭐ Excelente"],["saudavel","✅ Saudável"],["apertado","⚡ Apertado"],["muito_apertado","⚠️ Crítico"],["prejuizo","❌ Prejuízo"]].map(([v,l])=>(
          <button key={v}onClick={()=>setStatusFilter(v)}style={{background:statusFilter===v?"#B3261E":C.white,color:statusFilter===v?"#fff":C.gray,border:`1.5px solid ${statusFilter===v?"#B3261E":C.border}`,borderRadius:20,padding:"5px 12px",fontSize:11,fontWeight:700,cursor:"pointer",whiteSpace:"nowrap",fontFamily:"inherit",flexShrink:0}}>{l}</button>
        ))}
      </div>
      {list.length===0?<Empty emoji="📦"title={products.length===0?"Nenhum produto ainda":"Nada encontrado"}sub={products.length===0?"Faça um cálculo e salve seu primeiro produto.":"Tente outra busca ou filtro."}action={products.length===0?"Calcular agora":undefined}onAction={()=>nav("calculator")}/>:
        list.map((p,i)=>{const s=gs(p.margemReal);
          return<Card key={p.id}className="au"onClick={()=>onDetail(p)}style={{marginBottom:10,animationDelay:`${i*.03}s`,borderLeft:`4px solid ${s.fg}`,cursor:"pointer"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}>
              <div style={{flex:1,paddingRight:10}}>
                <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:4}}>
                  {p.favorito&&<Star size={13}fill={CL.yellow}color={CL.yellow}/>}
                  {p.arquivado&&<Archive size={13}color={C.gray}/>}
                  <p style={{fontSize:15,fontWeight:700,color:C.dark}}>{p.nome||"Sem nome"}</p>
                </div>
                <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                  <span style={{fontSize:11,background:C.lgray,padding:"2px 8px",borderRadius:20,color:C.gray,fontWeight:700}}>{p.categoria}</span>
                  {p.subtipo&&<span style={{fontSize:11,background:C.lgray,padding:"2px 8px",borderRadius:20,color:C.gray,fontWeight:700}}>{p.subtipo}</span>}
                  {(p.tags||[]).slice(0,1).map(t=><span key={t}style={{fontSize:11,background:C.bL,padding:"2px 8px",borderRadius:20,color:C.blue,fontWeight:700}}>{t}</span>)}
                </div>
              </div>
              <div style={{textAlign:"right"}}><p style={{fontFamily:"'DM Mono',monospace",fontSize:21,fontWeight:500,color:"#B3261E",marginBottom:3}}>{fmt(p.precoIdeal)}</p><StatusBadge status={p.status}sm/></div>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:7,marginBottom:10}}>
              {[["Custo",fmt(p.custoTotal)],["Lucro",fmt(p.lucroLiquido)],["Margem",fmtPct(p.margemReal)]].map(([l,v])=>(
                <div key={l}style={{background:C.lgray,borderRadius:9,padding:"8px 6px",textAlign:"center"}}><p style={{fontSize:10,color:C.gray,fontWeight:700,textTransform:"uppercase",letterSpacing:.5,marginBottom:2}}>{l}</p><p style={{fontFamily:"'DM Mono',monospace",fontSize:12,fontWeight:500,color:C.dark}}>{v}</p></div>
              ))}
            </div>
            {p.precoAtual&&+p.precoAtual>0&&+p.precoAtual<p.precoIdeal&&<div style={{background:C.yL,borderRadius:9,padding:"7px 12px",fontSize:12,color:C.yellow,fontWeight:600,marginBottom:10}}>⚡ Preço atual {fmt(p.precoAtual)} abaixo do ideal</div>}
            <div onClick={e=>e.stopPropagation()}style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:7}}>
              <Btn variant="blue"onClick={()=>onEdit(p)}icon={<Edit2 size={12}/>}sm style={{fontSize:11}}>Editar</Btn>
              <Btn variant="secondary"onClick={()=>onFavorite(p.id)}icon={<Star size={12}fill={p.favorito?CL.yellow:"none"}color={p.favorito?CL.yellow:C.gray}/>}sm style={{fontSize:11}}>Fav.</Btn>
              <Btn variant="secondary"onClick={()=>onArchive(p.id)}icon={<Archive size={12}/>}sm style={{fontSize:11}}>{p.arquivado?"Ativar":"Arquiv."}</Btn>
              <Btn variant="danger"onClick={()=>onDelete(p.id)}icon={<Trash2 size={12}/>}sm style={{fontSize:11}}>Excl.</Btn>
            </div>
          </Card>;
        })}
    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  PRODUCT DETAIL                                                            */
/* ══════════════════════════════════════════════════════════════════════════ */
function ProductDetailScreen({product,history,priceHistory,onEdit,onDuplicate,onFavorite,onArchive,onDelete,onSaveObs,onPromo,nav}){
  const C=useC();const gs=useGetStatus();const t=useContext(ThemeCtx);
  const [obs,setObs]=useState(product.observacoes||"");const [editObs,setEditObs]=useState(false);
  const [revisarEm,setRevisarEm]=useState(product.revisarEm||"");
  const s=gs(product.margemReal);
  const prodHistory=history.filter(h=>h.nome===product.nome).slice(0,5);
  const score=calcHealthScore(product);
  const scoreColor=healthColor(score,t==="dark");
  function toggleTag(tag){const tags=(product.tags||[]).includes(tag)?(product.tags||[]).filter(t=>t!==tag):[...(product.tags||[]),tag];onSaveObs(product.id,obs,tags,revisarEm);}
  function saveObs(){onSaveObs(product.id,obs,product.tags||[],revisarEm);setEditObs(false);}

  // Smart suggestions
  const suggestions=[];
  if(product.margemReal<15&&product.margemReal>0){
    const delta=product.precoIdeal*0.10;
    suggestions.push({icon:"💡",text:`Aumentar preço em ${fmt(delta)} (+10%) elevaria sua margem para ~${((product.lucroLiquido+delta*0.65)/product.precoIdeal*100).toFixed(1)}%`});
  }
  if(!product.precoAtual||+product.precoAtual===0)suggestions.push({icon:"📌",text:"Cadastre seu preço atual de venda para comparar com o ideal"});
  if(product.margemReal>=25&&!product.tags?.includes("Campeão de margem"))suggestions.push({icon:"⭐",text:"Este produto tem margem excelente. Considere marcá-lo como Campeão de margem"});
  if(!product.recipeId)suggestions.push({icon:"📋",text:"Vincule uma ficha técnica para calcular o custo com mais precisão"});
  if(product.margemReal<=0)suggestions.push({icon:"🚨",text:`Prejuízo de ${fmt(Math.abs(product.lucroLiquido))} por unidade. Aumente o preço para pelo menos ${fmt(product.precoMinimo)}`});
  if(!product.observacoes||product.observacoes.length<5)suggestions.push({icon:"📝",text:"Adicione observações: variações, sazonalidade, fornecedores, etc."});

  function shareWhatsApp(){
    const msg=`*${product.nome}*\n💰 Preço: *${fmt(product.precoArredondado||product.precoIdeal)}*\n📊 Margem: ${fmtPct(product.margemReal)} — ${s.label}\n💵 Lucro/un: ${fmt(product.lucroLiquido)}\n\n_Rafa Lucro Delivery_`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`,"_blank");
  }

  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title={product.nome||"Produto"}onBack={()=>nav("products")}
      right={<div style={{display:"flex",gap:8}}>
        <button onClick={()=>onFavorite(product.id)}style={{background:"rgba(255,255,255,.2)",border:"none",borderRadius:10,padding:"7px 9px",cursor:"pointer",color:"#fff",display:"flex"}}><Star size={18}fill={product.favorito?"#FDE68A":"none"}color={product.favorito?"#FDE68A":"#fff"}/></button>
        <button onClick={()=>onEdit(product)}style={{background:"rgba(255,255,255,.2)",border:"none",borderRadius:10,padding:"7px 9px",cursor:"pointer",color:"#fff",display:"flex"}}><Edit2 size={18}/></button>
      </div>}/>
    <div style={{padding:14}}>
      {/* Hero price */}
      <div className="ap"style={{background:"linear-gradient(145deg,#B3261E 0%,#8B1A14 60%,#5C1009 100%)",borderRadius:22,padding:"20px 20px",marginBottom:12,color:"#fff",position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",top:-20,right:-20,width:120,height:120,borderRadius:"50%",background:"rgba(255,255,255,.06)"}}/>
        <div style={{display:"flex",alignItems:"center",gap:16,position:"relative",zIndex:1}}>
          <div style={{flex:1,textAlign:"center"}}>
            <p style={{fontSize:12,opacity:.75,marginBottom:4}}>{product.categoria}{product.subtipo?" · "+product.subtipo:""}</p>
            <p style={{fontFamily:"'Syne',sans-serif",fontSize:42,fontWeight:900,letterSpacing:-2,lineHeight:1}}>{fmt(product.precoIdeal)}</p>
            <p style={{fontSize:12,opacity:.85,marginTop:6}}>Sug: <strong>{fmt(product.precoArredondado)}</strong> · Mín: <strong>{fmt(product.precoMinimo)}</strong></p>
            <div style={{marginTop:8}}><span style={{background:"rgba(255,255,255,.22)",padding:"4px 12px",borderRadius:20,fontSize:12,fontWeight:700}}>{s.icon} {s.label} — {fmtPct(product.margemReal)}</span></div>
          </div>
          <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:4,flexShrink:0}}>
            <ScoreRing score={score}size={58}/>
            <p style={{fontSize:10,fontWeight:700,color:"rgba(255,255,255,.75)",textTransform:"uppercase",letterSpacing:.5}}>{healthLabel(score)}</p>
          </div>
        </div>
      </div>

      {/* Status tip */}
      <div className="au"style={{background:s.bg,border:`1.5px solid ${s.fg}30`,borderRadius:14,padding:"11px 14px",marginBottom:12,display:"flex",gap:10}}>
        <span style={{fontSize:18}}>{s.icon}</span><p style={{fontSize:13,color:s.fg,fontWeight:600}}>{s.tip}</p>
      </div>

      {/* Smart suggestions */}
      {suggestions.length>0&&<Card style={{marginBottom:12,background:C.bL,border:`1px solid ${C.bB}`}}>
        <SectionLabel>💡 Sugestões inteligentes</SectionLabel>
        {suggestions.slice(0,3).map((sg,i)=><div key={i}style={{fontSize:13,color:C.mid,padding:"7px 0",borderBottom:i<Math.min(suggestions.length,3)-1?`1px solid ${C.border}`:undefined,lineHeight:1.5}}>
          <span style={{marginRight:6}}>{sg.icon}</span>{sg.text}
        </div>)}
      </Card>}

      {/* Financial detail */}
      <Card style={{marginBottom:12}}>
        <SectionLabel>Detalhamento financeiro</SectionLabel>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          {[["Custo total",fmt(product.custoTotal),C.dark],["Total em taxas",fmt(product.totalTaxas||0),C.rred],["Lucro líquido",fmt(product.lucroLiquido),C.green],["Margem real",fmtPct(product.margemReal),C.green]].map(([l,v,fg])=>(
            <div key={l}style={{background:C.lgray,borderRadius:12,padding:"12px",textAlign:"center"}}><p style={{fontSize:10,color:C.gray,fontWeight:700,textTransform:"uppercase",letterSpacing:.5,marginBottom:4}}>{l}</p><p style={{fontFamily:"'DM Mono',monospace",fontSize:16,fontWeight:600,color:fg}}>{v}</p></div>
          ))}
        </div>
        {product.precoAtual&&+product.precoAtual>0&&<div style={{marginTop:10,background:+product.precoAtual<product.precoIdeal?C.rL:C.gL,borderRadius:10,padding:"9px 13px",fontSize:13,fontWeight:700,color:+product.precoAtual<product.precoIdeal?C.rred:C.green,textAlign:"center"}}>
          {+product.precoAtual<product.precoIdeal?`⬇️ Preço atual (${fmt(+product.precoAtual)}) abaixo do ideal`:`✅ Preço atual (${fmt(+product.precoAtual)}) acima do ideal`}
        </div>}
      </Card>

      {/* Tags */}
      <Card style={{marginBottom:12}}>
        <SectionLabel>Tags</SectionLabel>
        <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
          {ALL_TAGS.map(tag=>{const on=(product.tags||[]).includes(tag);return<button key={tag}onClick={()=>toggleTag(tag)}style={{background:on?"#B3261E":C.lgray,color:on?"#fff":C.gray,border:"none",borderRadius:20,padding:"6px 13px",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit",transition:"all .15s"}}>{on?"✓ ":""}{tag}</button>;})}
        </div>
      </Card>

      {/* Observations + Review Calendar */}
      <Card style={{marginBottom:12}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
          <SectionLabel>Observações</SectionLabel>
          <button onClick={()=>editObs?saveObs():setEditObs(true)}style={{background:editObs?"#B3261E":C.lgray,border:"none",borderRadius:9,padding:"5px 12px",fontSize:12,fontWeight:700,cursor:"pointer",color:editObs?"#fff":C.gray,fontFamily:"inherit",marginBottom:12}}>{editObs?"Salvar":"Editar"}</button>
        </div>
        {editObs?<textarea value={obs}onChange={e=>setObs(e.target.value)}rows={3}style={{width:"100%",border:"1.5px solid "+C.border,borderRadius:10,padding:"10px 12px",fontSize:14,fontFamily:"inherit",color:C.dark,background:C.lgray,outline:"none",resize:"none"}}/>
          :<p style={{fontSize:14,color:obs?C.dark:C.gray,lineHeight:1.6}}>{obs||"Nenhuma observação. Toque em Editar para adicionar."}</p>}

        {/* Review calendar */}
        <div style={{marginTop:14,paddingTop:12,borderTop:`1px solid ${C.border}`}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
            <p style={{fontSize:12,fontWeight:800,color:C.gray,textTransform:"uppercase",letterSpacing:.8}}>📅 Lembrete de revisão</p>
            {revisarEm&&<button onClick={()=>{setRevisarEm("");onSaveObs(product.id,obs,product.tags||[],"")} }style={{background:"none",border:"none",fontSize:11,color:C.rred,cursor:"pointer",fontWeight:700,fontFamily:"inherit"}}>Remover</button>}
          </div>
          <div style={{display:"flex",gap:8,alignItems:"center"}}>
            <input type="date"value={revisarEm}onChange={e=>{setRevisarEm(e.target.value);}}min={new Date().toISOString().slice(0,10)}style={{flex:1,border:`1.5px solid ${revisarEm?"#B3261E":C.border}`,borderRadius:10,padding:"9px 12px",fontSize:13,fontFamily:"'DM Mono',monospace",color:C.dark,background:C.lgray,outline:"none"}}/>
            <button onClick={()=>onSaveObs(product.id,obs,product.tags||[],revisarEm)}style={{background:"#B3261E",border:"none",borderRadius:10,padding:"9px 14px",fontSize:12,fontWeight:700,color:"#fff",cursor:"pointer",fontFamily:"inherit",whiteSpace:"nowrap"}}>Definir</button>
          </div>
          {revisarEm&&<p style={{fontSize:12,color:C.green,fontWeight:600,marginTop:6}}>✅ Revisão agendada para {new Date(revisarEm+"T12:00:00").toLocaleDateString("pt-BR")}</p>}
          {!revisarEm&&<p style={{fontSize:11,color:C.gray,marginTop:6}}>Defina uma data para receber um alerta no Dashboard.</p>}
          <div style={{display:"flex",gap:7,marginTop:10,flexWrap:"wrap"}}>
            {[7,15,30,60].map(d=>{const dt=new Date();dt.setDate(dt.getDate()+d);const v=dt.toISOString().slice(0,10);return<button key={d}onClick={()=>{setRevisarEm(v);onSaveObs(product.id,obs,product.tags||[],v);}}style={{background:revisarEm===v?C.rred:C.lgray,border:`1px solid ${revisarEm===v?"#B3261E":C.border}`,borderRadius:8,padding:"5px 10px",fontSize:11,fontWeight:700,color:revisarEm===v?"#fff":C.dark,cursor:"pointer",fontFamily:"inherit"}}>+{d} dias</button>;})}
          </div>
        </div>
      </Card>

      {/* Preço por canal */}
      {product.custoTotal>0&&(()=>{
        const marg=product.margemReal>0?product.margemReal:30;
        const canais=CHANNELS.map(ch=>{const r=calcCanal(product.custoTotal,marg,ch);return r?{...ch,...r}:null;}).filter(Boolean);
        const best=canais.reduce((a,b)=>b.lucro>a.lucro?b:a,canais[0]);
        return<Card style={{marginBottom:12}}>
          <SectionLabel>💳 Preço por canal</SectionLabel>
          <div style={{display:"flex",flexDirection:"column",gap:7}}>
            {canais.map(ch=>{
              const isBest=ch.id===best.id;
              const isCurrent=(+product.taxaPlataforma===ch.taxaPlataforma&&+product.taxaPagamento===ch.taxaPagamento);
              return<div key={ch.id}style={{display:"flex",justifyContent:"space-between",alignItems:"center",background:isBest?ch.cor+"14":C.lgray,border:`1.5px solid ${isBest?ch.cor+"44":C.border}`,borderRadius:11,padding:"10px 13px"}}>
                <div>
                  <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:2}}>
                    <span style={{fontSize:14}}>{ch.icon}</span>
                    <span style={{fontSize:13,fontWeight:700,color:C.dark}}>{ch.label}</span>
                    {isCurrent&&<span style={{background:C.bL,color:C.blue,fontSize:9,fontWeight:800,padding:"1px 6px",borderRadius:8}}>ATUAL</span>}
                    {isBest&&<span style={{background:ch.cor,color:"#fff",fontSize:9,fontWeight:800,padding:"1px 6px",borderRadius:8}}>TOP</span>}
                  </div>
                  <span style={{fontSize:11,color:ch.lucro>0?C.green:C.rred,fontWeight:700}}>Lucro {fmt(ch.lucro)} · {ch.margemReal.toFixed(0)}%</span>
                </div>
                <p style={{fontFamily:"'DM Mono',monospace",fontSize:17,fontWeight:700,color:ch.cor}}>{fmt(ch.precoIdeal)}</p>
              </div>;
            })}
          </div>
          <p style={{fontSize:11,color:C.gray,marginTop:10,lineHeight:1.5}}>Baseado no custo total de {fmt(product.custoTotal)} e margem de {marg.toFixed(0)}%.</p>
        </Card>;
      })()}

      {/* Quick actions */}
      <Card style={{marginBottom:12}}>
        <SectionLabel>Ações rápidas</SectionLabel>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:9}}>
          <Btn variant="primary"onClick={()=>onEdit(product)}icon={<Edit2 size={14}/>}style={{fontSize:13}}>Recalcular</Btn>
          <Btn variant="blue"onClick={()=>onPromo(product)}icon={<Percent size={14}/>}style={{fontSize:13}}>Promoção</Btn>
          <Btn variant="secondary"onClick={()=>onDuplicate(product)}icon={<Copy size={14}/>}style={{fontSize:13}}>Duplicar</Btn>
          <Btn variant="secondary"onClick={shareWhatsApp}style={{fontSize:13,background:"#25D366",color:"#fff"}}>📲 Compartilhar</Btn>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:9,marginTop:9}}>
          <Btn variant="secondary"onClick={()=>onArchive(product.id)}icon={<Archive size={14}/>}style={{fontSize:13}}>{product.arquivado?"Reativar":"Arquivar"}</Btn>
          <Btn variant="danger"onClick={()=>onDelete(product.id)}icon={<Trash2 size={14}/>}style={{fontSize:13}}>Excluir</Btn>
        </div>
      </Card>

      {/* History */}
      {prodHistory.length>0&&<Card style={{marginBottom:12}}>
        <SectionLabel>Histórico de cálculos</SectionLabel>
        {prodHistory.map((h,i)=><div key={h.id}style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 0",borderBottom:i<prodHistory.length-1?`1px solid ${C.border}`:"none"}}>
          <p style={{fontSize:13,color:C.gray}}>{fmtDate(h.createdAt)}</p>
          <div style={{textAlign:"right"}}><p style={{fontFamily:"'DM Mono',monospace",fontSize:13,fontWeight:600,color:"#B3261E"}}>{fmt(h.precoIdeal)}</p><p style={{fontSize:11,fontWeight:700,color:h.margemReal>15?C.green:C.yellow}}>{fmtPct(h.margemReal)}</p></div>
        </div>)}
      </Card>}

      {/* Price History Chart */}
      {priceHistory&&<Card style={{marginBottom:12}}>
        <SectionLabel>📈 Evolução do preço</SectionLabel>
        <PriceHistoryChart productId={product.id} priceHistory={priceHistory}/>
      </Card>}
    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  PROMOÇÃO SEGURA                                                           */
/* ══════════════════════════════════════════════════════════════════════════ */
function PromoScreen({product,onBack}){
  const C=useC();const gs=useGetStatus();
  const [mode,setMode]=useState("pct");const [val,setVal]=useState("");const [result,setResult]=useState(null);
  function calcPromo(){
    if(!val||+val<=0)return;
    const taxaOp=(+product.taxaPlataforma+(+product.taxaPagamento))/100;
    let precoPromo=mode==="pct"?product.precoIdeal*(1-(+val/100)):product.precoIdeal-(+val);
    if(precoPromo<=0)return;
    const lucro=precoPromo-(precoPromo*taxaOp)-product.custoTotal;
    const marg=(lucro/precoPromo)*100;
    const descR=product.precoIdeal-precoPromo;
    const descPct=(descR/product.precoIdeal)*100;
    setResult({precoPromo,lucro,marg,descR,descPct,status:gs(marg).key});
  }
  const s=result?gs(result.marg):null;
  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title="Promoção Segura"sub={product.nome}onBack={onBack}/>
    <div style={{padding:14}}>
      <Card style={{marginBottom:12}}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8}}>
          {[["Preço ideal",fmt(product.precoIdeal)],["Custo total",fmt(product.custoTotal)],["Margem",fmtPct(product.margemReal)]].map(([l,v])=>(
            <div key={l}style={{background:C.lgray,borderRadius:10,padding:"10px 8px",textAlign:"center"}}><p style={{fontSize:10,color:C.gray,fontWeight:700,marginBottom:3,textTransform:"uppercase"}}>{l}</p><p style={{fontFamily:"'DM Mono',monospace",fontSize:13,fontWeight:600,color:C.dark}}>{v}</p></div>
          ))}
        </div>
      </Card>
      <Card style={{marginBottom:12}}>
        <SectionLabel>Tipo de desconto</SectionLabel>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:14}}>
          {[["pct","Desconto em %"],["val","Desconto em R$"]].map(([v,l])=>(
            <button key={v}onClick={()=>{setMode(v);setResult(null);setVal("");}}style={{background:mode===v?C.redL:C.lgray,border:`2px solid ${mode===v?"#B3261E":C.border}`,borderRadius:12,padding:"12px 8px",cursor:"pointer",fontFamily:"inherit",fontSize:13,fontWeight:700,color:mode===v?"#B3261E":C.dark}}>{l}</button>
          ))}
        </div>
        <Field label={mode==="pct"?"Desconto (%)":"Desconto (R$)"}prefix={mode==="val"?"R$":undefined}suffix={mode==="pct"?"%":undefined}placeholder={mode==="pct"?"Ex: 10":"Ex: 5,00"}value={val}onChange={v=>{setVal(v);setResult(null);}}/>
        <Btn onClick={calcPromo}disabled={!val||+val<=0}icon={<Zap size={16}/>}>Simular promoção</Btn>
      </Card>
      {result&&s&&<div className="ap">
        <div style={{background:`linear-gradient(135deg,${s.fg}22,${s.bg})`,border:`2px solid ${s.fg}33`,borderRadius:20,padding:"22px 20px",marginBottom:12,textAlign:"center"}}>
          <p style={{fontSize:12,color:s.fg,fontWeight:700,marginBottom:6,textTransform:"uppercase",letterSpacing:1}}>{s.icon} {s.label}</p>
          <p style={{fontFamily:"'Syne',sans-serif",fontSize:42,fontWeight:900,color:s.fg,lineHeight:1}}>{fmt(result.precoPromo)}</p>
          <p style={{fontSize:13,color:C.gray,marginTop:8}}>Desconto de <strong style={{color:C.dark}}>{fmt(result.descR)}</strong> ({result.descPct.toFixed(1)}%)</p>
          <p style={{marginTop:6,fontSize:14,fontWeight:700,color:result.lucro>0?C.green:C.rred}}>{result.lucro>0?`Lucro: ${fmt(result.lucro)} (${fmtPct(result.marg)})`:`Prejuízo: ${fmt(Math.abs(result.lucro))}`}</p>
        </div>
        <Card style={{marginBottom:12,background:result.marg>15?C.gL:result.marg>8?C.yL:C.rL,border:`1.5px solid ${s.fg}33`}}>
          <p style={{fontSize:15,fontWeight:700,color:s.fg,marginBottom:6}}>{result.marg>15?"✅ Promoção segura!":result.marg>8?"⚡ Promoção apertada":result.marg>0?"⚠️ Margem muito baixa":"❌ Vai ao prejuízo!"}</p>
          <p style={{fontSize:13,color:s.fg,lineHeight:1.6}}>{result.marg>15?`Com esse desconto você ainda tem ${fmtPct(result.marg)} de margem.`:result.marg>8?`Margem de ${fmtPct(result.marg)}. Cuidado com custos extras.`:result.marg>0?`Margem de apenas ${fmtPct(result.marg)}. Não recomendado.`:`Esse desconto causa prejuízo de ${fmt(Math.abs(result.lucro))} por unidade!`}</p>
        </Card>
        <Card>
          <SectionLabel>Comparação de preços</SectionLabel>
          {[["Preço ideal",fmt(product.precoIdeal),"#B3261E"],["Preço promocional",fmt(result.precoPromo),s.fg],["Preço mínimo",fmt(product.precoMinimo),C.gray]].map(([l,v,fg])=>(
            <div key={l}style={{display:"flex",justifyContent:"space-between",padding:"9px 0",borderBottom:`1px solid ${C.border}`}}>
              <span style={{fontSize:13,color:C.gray}}>{l}</span><span style={{fontFamily:"'DM Mono',monospace",fontSize:15,fontWeight:600,color:fg}}>{v}</span>
            </div>))}
        </Card>
      </div>}
    </div>
  </div>;
}

function PromoPickerScreen({products,onPick,nav}){
  const C=useC();const gs=useGetStatus();
  const active=products.filter(p=>!p.arquivado);
  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title="Promoção Segura"sub="Selecione um produto"onBack={()=>nav("more")}/>
    <div style={{padding:14}}>
      <div style={{background:C.bL,border:`1.5px solid ${C.bB}`,borderRadius:13,padding:"12px 14px",marginBottom:14,fontSize:13,color:C.blue}}>🏷️ Selecione um produto para simular descontos seguros.</div>
      {active.length===0?<Empty emoji="📦"title="Nenhum produto"sub="Cadastre produtos primeiro."action="Novo cálculo"onAction={()=>nav("calculator")}/>:
        active.map((p,i)=>{const s=gs(p.margemReal);return<div key={p.id}className="au"onClick={()=>onPick(p)}style={{display:"flex",alignItems:"center",gap:12,background:C.white,border:`1.5px solid ${C.border}`,borderRadius:14,padding:"14px",marginBottom:9,cursor:"pointer",animationDelay:`${i*.03}s`}}>
          <div style={{flex:1}}><p style={{fontSize:14,fontWeight:700,color:C.dark,marginBottom:3}}>{p.nome}</p><p style={{fontSize:12,color:C.gray}}>{p.categoria} · Margem: {fmtPct(p.margemReal)}</p></div>
          <div style={{textAlign:"right"}}><p style={{fontFamily:"'DM Mono',monospace",fontSize:16,fontWeight:600,color:"#B3261E",marginBottom:3}}>{fmt(p.precoIdeal)}</p><StatusBadge status={p.status}sm/></div>
        </div>;})}
    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  RECIPES                                                                   */
/* ══════════════════════════════════════════════════════════════════════════ */
function RecipesScreen({recipes,suppliers,onSave,onDelete,nav}){
  const C=useC();
  const [editing,setEditing]=useState(null);
  const newRecipe={id:uid(),nome:"",categoria:"Esfiha Salgada",rendimento:10,unidadeVenda:"un",observacoes:"",ingredientes:[],custoTotal:0,custoPorUnidade:0,createdAt:now(),updatedAt:now()};
  useEffect(()=>{if(editing){window.__ldBackOverride=()=>setEditing(null);}else{window.__ldBackOverride=null;}return()=>{window.__ldBackOverride=null;};},[editing]);
  if(editing)return<RecipeEditor recipe={editing}suppliers={suppliers||[]}onSave={r=>{onSave(r);setEditing(null);}}onBack={()=>setEditing(null)}/>;
  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title="Fichas Técnicas"sub={`${recipes.length} ficha${recipes.length!==1?"s":""}`}onBack={()=>nav("dashboard")}
      right={<button onClick={()=>setEditing({...newRecipe})}style={{background:"rgba(255,255,255,.2)",border:"none",borderRadius:10,padding:"7px 13px",cursor:"pointer",color:"#fff",fontSize:13,fontWeight:700,fontFamily:"inherit",display:"flex",alignItems:"center",gap:5}}><Plus size={14}/>Nova</button>}/>
    <div style={{padding:14}}>
      {recipes.length===0?<Empty emoji="📋"title="Nenhuma ficha técnica"sub="Crie fichas com ingredientes detalhados para calcular custos precisos."action="Nova ficha"onAction={()=>setEditing({...newRecipe})}/>:
        recipes.map((r,i)=><Card key={r.id}className="au"style={{marginBottom:10,animationDelay:`${i*.03}s`}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}>
            <div><p style={{fontSize:15,fontWeight:700,color:C.dark,marginBottom:4}}>{r.nome||"Sem nome"}</p><span style={{fontSize:11,background:C.lgray,padding:"2px 8px",borderRadius:20,color:C.gray,fontWeight:700}}>{r.categoria}</span></div>
            <div style={{textAlign:"right"}}><p style={{fontFamily:"'DM Mono',monospace",fontSize:18,fontWeight:500,color:"#B3261E"}}>{fmt(r.custoPorUnidade)}<span style={{fontSize:11,color:C.gray}}>/un</span></p><p style={{fontSize:11,color:C.gray}}>Rend: {r.rendimento} {r.unidadeVenda}</p></div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:10}}>
            <div style={{background:C.lgray,borderRadius:9,padding:"9px",textAlign:"center"}}><p style={{fontSize:10,color:C.gray,fontWeight:700,marginBottom:2}}>INGREDIENTES</p><p style={{fontSize:16,fontWeight:700,color:C.dark}}>{r.ingredientes.length}</p></div>
            <div style={{background:C.lgray,borderRadius:9,padding:"9px",textAlign:"center"}}><p style={{fontSize:10,color:C.gray,fontWeight:700,marginBottom:2}}>CUSTO TOTAL</p><p style={{fontFamily:"'DM Mono',monospace",fontSize:14,fontWeight:500,color:C.dark}}>{fmt(r.custoTotal)}</p></div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:7}}>
            <Btn variant="blue"onClick={()=>setEditing(r)}icon={<Edit2 size={12}/>}sm>Editar</Btn>
            <Btn variant="secondary"onClick={()=>onSave({...r,id:uid(),nome:r.nome+" (cópia)",createdAt:now(),updatedAt:now()})}icon={<Copy size={12}/>}sm>Dupl.</Btn>
            <Btn variant="danger"onClick={()=>onDelete(r.id)}icon={<Trash2 size={12}/>}sm>Excl.</Btn>
          </div>
        </Card>)}
    </div>
  </div>;
}

function RecipeEditor({recipe,suppliers,onSave,onBack}){
  const C=useC();
  const [form,setForm]=useState({...recipe});
  const set=k=>v=>setForm(f=>({...f,[k]:v}));
  function addIng(){setForm(f=>({...f,ingredientes:[...f.ingredientes,{id:uid(),nome:"",grupo:"Massa",quantidadeUsada:"",unidadeUso:"g",quantidadeComprada:"",unidadeCompra:"g",valorCompra:"",custoCalculado:0}]}));}
  function updateIng(id,k,v){setForm(f=>{const ings=f.ingredientes.map(i=>{if(i.id!==id)return i;const u={...i,[k]:v};const c=+u.quantidadeUsada>0&&+u.quantidadeComprada>0&&+u.valorCompra>0?(+u.quantidadeUsada/+u.quantidadeComprada)*(+u.valorCompra):0;return{...u,custoCalculado:+c.toFixed(4)};});const tot=ings.reduce((s,i)=>s+i.custoCalculado,0);return{...f,ingredientes:ings,custoTotal:+tot.toFixed(4),custoPorUnidade:+(tot/(+f.rendimento||1)).toFixed(4)};});}
  function removeIng(id){setForm(f=>{const ings=f.ingredientes.filter(i=>i.id!==id);const tot=ings.reduce((s,i)=>s+i.custoCalculado,0);return{...f,ingredientes:ings,custoTotal:+tot.toFixed(4),custoPorUnidade:+(tot/(+f.rendimento||1)).toFixed(4)};});}
  function save(){if(!form.nome){alert("Informe o nome da ficha.");return;}onSave({...form,updatedAt:now()});}
  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title={recipe.nome||"Nova Ficha Técnica"}onBack={onBack}/>
    <div style={{padding:"14px 14px 80px"}}>
      <Card style={{marginBottom:12}}>
        <SectionLabel>Informações</SectionLabel>
        <Field label="Nome da ficha *"type="text"placeholder="Ex: Massa de Esfiha"value={form.nome}onChange={set("nome")}/>
        <Field label="Categoria"select options={CATS}value={form.categoria}onChange={set("categoria")}/>
        {suppliers&&suppliers.length>0&&<div style={{marginBottom:10}}>
          <label style={{fontSize:12,fontWeight:700,color:C.mid,textTransform:"uppercase",letterSpacing:.3,display:"block",marginBottom:5}}>Fornecedor principal</label>
          <select value={form.fornecedorId||""}onChange={e=>set("fornecedorId")(e.target.value)}style={{width:"100%",border:`1.5px solid ${C.border}`,borderRadius:11,padding:"10px 11px",fontSize:13,outline:"none",color:C.dark,background:C.lgray,cursor:"pointer",fontFamily:"inherit"}}>
            <option value="">— Nenhum —</option>
            {suppliers.map(s=><option key={s.id}value={s.id}>{s.nome}{s.categoria?" ("+s.categoria+")":""}</option>)}
          </select>
        </div>}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          <Field label="Rendimento"placeholder="20"value={form.rendimento}onChange={v=>{set("rendimento")(v);setForm(f=>({...f,custoPorUnidade:+(f.custoTotal/(+v||1)).toFixed(4)}));}}note="qtd unidades"/>
          <Field label="Unidade"type="text"placeholder="un"value={form.unidadeVenda}onChange={set("unidadeVenda")}/>
        </div>
      </Card>
      <Card style={{marginBottom:12}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
          <span style={{fontSize:12,fontWeight:800,color:C.gray,textTransform:"uppercase",letterSpacing:1}}>Ingredientes ({form.ingredientes.length})</span>
          <button onClick={addIng}style={{background:"#B3261E",border:"none",borderRadius:8,padding:"6px 13px",cursor:"pointer",color:"#fff",fontSize:12,fontWeight:700,fontFamily:"inherit",display:"flex",alignItems:"center",gap:5}}><Plus size={13}/>Adicionar</button>
        </div>
        {form.ingredientes.length===0&&<p style={{textAlign:"center",fontSize:14,color:C.gray,padding:"14px 0"}}>Clique em "Adicionar" para inserir ingredientes.</p>}
        {form.ingredientes.map((ing,i)=><div key={ing.id}style={{background:C.lgray,borderRadius:12,padding:"12px",marginBottom:10}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
            <span style={{fontSize:12,fontWeight:700,color:C.gray}}>#{i+1}</span>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <span style={{fontFamily:"'DM Mono',monospace",fontSize:14,fontWeight:600,color:"#B3261E"}}>{fmt(ing.custoCalculado)}</span>
              <button onClick={()=>removeIng(ing.id)}style={{background:C.rL,border:"none",borderRadius:7,padding:"4px 8px",cursor:"pointer",color:C.rred}}><Trash2 size={12}/></button>
            </div>
          </div>
          <input type="text"value={ing.nome}onChange={e=>updateIng(ing.id,"nome",e.target.value)}placeholder="Nome do ingrediente"style={{width:"100%",border:"1.5px solid "+C.border,borderRadius:9,padding:"9px 11px",fontSize:14,outline:"none",background:C.white,fontFamily:"inherit",marginBottom:7,color:C.dark}}/>
          <select value={ing.grupo}onChange={e=>updateIng(ing.id,"grupo",e.target.value)}style={{width:"100%",border:"1.5px solid "+C.border,borderRadius:9,padding:"9px 11px",fontSize:14,outline:"none",background:C.white,fontFamily:"inherit",marginBottom:10,color:C.dark}}>{GROUPS.map(g=><option key={g}>{g}</option>)}</select>
          <div style={{marginBottom:8}}><p style={{fontSize:10,fontWeight:700,color:C.gray,marginBottom:4,letterSpacing:.5}}>QTD USADA</p>
            <div style={{display:"flex",gap:8}}>
              <input type="number"value={ing.quantidadeUsada}onChange={e=>updateIng(ing.id,"quantidadeUsada",e.target.value)}placeholder="100"style={{flex:1,border:"1.5px solid "+C.border,borderRadius:9,padding:"9px 10px",fontSize:14,outline:"none",background:C.white,fontFamily:"'DM Mono',monospace",color:C.dark,minWidth:0}}/>
              <select value={ing.unidadeUso}onChange={e=>updateIng(ing.id,"unidadeUso",e.target.value)}style={{width:64,border:"1.5px solid "+C.border,borderRadius:9,padding:"9px 6px",fontSize:13,outline:"none",background:C.white,fontFamily:"inherit",color:C.dark,flexShrink:0}}>{UNITS.map(u=><option key={u}>{u}</option>)}</select>
            </div>
          </div>
          <div style={{marginBottom:8}}><p style={{fontSize:10,fontWeight:700,color:C.gray,marginBottom:4,letterSpacing:.5}}>QTD COMPRADA</p>
            <div style={{display:"flex",gap:8}}>
              <input type="number"value={ing.quantidadeComprada}onChange={e=>updateIng(ing.id,"quantidadeComprada",e.target.value)}placeholder="1000"style={{flex:1,border:"1.5px solid "+C.border,borderRadius:9,padding:"9px 10px",fontSize:14,outline:"none",background:C.white,fontFamily:"'DM Mono',monospace",color:C.dark,minWidth:0}}/>
              <select value={ing.unidadeCompra}onChange={e=>updateIng(ing.id,"unidadeCompra",e.target.value)}style={{width:64,border:"1.5px solid "+C.border,borderRadius:9,padding:"9px 6px",fontSize:13,outline:"none",background:C.white,fontFamily:"inherit",color:C.dark,flexShrink:0}}>{UNITS.map(u=><option key={u}>{u}</option>)}</select>
            </div>
          </div>
          <div><p style={{fontSize:10,fontWeight:700,color:C.gray,marginBottom:4,letterSpacing:.5}}>VALOR PAGO (R$)</p>
            <input type="number"value={ing.valorCompra}onChange={e=>updateIng(ing.id,"valorCompra",e.target.value)}placeholder="0,00"style={{width:"100%",border:"1.5px solid "+C.border,borderRadius:9,padding:"9px 10px",fontSize:14,outline:"none",background:C.white,fontFamily:"'DM Mono',monospace",color:C.dark}}/>
          </div>
        </div>)}
        {form.ingredientes.length>0&&<div style={{background:C.redL,border:`1.5px solid #B3261E30`,borderRadius:12,padding:"12px 14px",marginTop:8}}>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}><span style={{fontSize:14,fontWeight:700,color:"#B3261E"}}>Custo total da ficha</span><span style={{fontFamily:"'DM Mono',monospace",fontSize:16,fontWeight:700,color:"#B3261E"}}>{fmt(form.custoTotal)}</span></div>
          <div style={{display:"flex",justifyContent:"space-between"}}><span style={{fontSize:13,color:C.gray}}>Custo por unidade ({form.rendimento} {form.unidadeVenda})</span><span style={{fontFamily:"'DM Mono',monospace",fontSize:14,fontWeight:600,color:C.dark}}>{fmt(form.custoPorUnidade)}</span></div>
        </div>}
      </Card>
      <Btn onClick={save}icon={<Save size={16}/>}style={{fontSize:15}}>Salvar ficha técnica</Btn>
    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  COMBOS                                                                    */
/* ══════════════════════════════════════════════════════════════════════════ */
function CombosScreen({combos,products,settings,onSave,onDelete,nav}){
  const C=useC();const gs=useGetStatus();
  const [editing,setEditing]=useState(null);
  const newCombo={id:uid(),nome:"",itens:[],embalagem:settings.embalagemComboPadrao||"2.00",outrosCustos:"0",taxaPlataforma:settings.taxaPlataformaPadrao,taxaPagamento:settings.taxaPagamentoPadrao,taxaFixa:settings.taxaFixaPadrao,margemDesejada:settings.margemPadrao,createdAt:now(),updatedAt:now()};
  useEffect(()=>{if(editing){window.__ldBackOverride=()=>setEditing(null);}else{window.__ldBackOverride=null;}return()=>{window.__ldBackOverride=null;};},[editing]);
  if(editing)return<ComboEditor combo={editing}products={products}settings={settings}onSave={c=>{onSave(c);setEditing(null);}}onBack={()=>setEditing(null)}/>;
  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title="Combos"sub={`${combos.length} combo${combos.length!==1?"s":""}`}onBack={()=>nav("dashboard")}
      right={<button onClick={()=>setEditing({...newCombo})}style={{background:"rgba(255,255,255,.2)",border:"none",borderRadius:10,padding:"7px 13px",cursor:"pointer",color:"#fff",fontSize:13,fontWeight:700,fontFamily:"inherit",display:"flex",alignItems:"center",gap:5}}><Plus size={14}/>Novo</button>}/>
    <div style={{padding:14,minHeight:combos.length===0?"70vh":"auto",display:combos.length===0?"flex":"block",alignItems:combos.length===0?"center":"initial"}}>
      {combos.length===0?<Empty emoji="🛍️"title="Nenhum combo ainda"sub="Monte combos inteligentes e descubra o preço ideal para cada um."action="Novo combo"onAction={()=>setEditing({...newCombo})}/>:
        combos.map((c,i)=>{const s=gs(c.margemReal);return<Card key={c.id}className="au"style={{marginBottom:10,animationDelay:`${i*.03}s`,borderLeft:`4px solid ${s.fg}`}}>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:10}}>
            <div><p style={{fontSize:15,fontWeight:700,color:C.dark,marginBottom:3}}>{c.nome||"Sem nome"}</p><p style={{fontSize:12,color:C.gray}}>{c.itens.length} item{c.itens.length!==1?"s":""}</p></div>
            <div style={{textAlign:"right"}}><p style={{fontFamily:"'DM Mono',monospace",fontSize:20,fontWeight:500,color:"#B3261E",marginBottom:3}}>{fmt(c.precoIdeal)}</p><StatusBadge status={c.status}sm/></div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:7,marginBottom:10}}>
            {[["Mínimo",fmt(c.precoMinimo)],["Lucro",fmt(c.lucroLiquido)],["Margem",fmtPct(c.margemReal)]].map(([l,v])=>(
              <div key={l}style={{background:C.lgray,borderRadius:9,padding:"7px",textAlign:"center"}}><p style={{fontSize:10,color:C.gray,fontWeight:700,marginBottom:2}}>{l}</p><p style={{fontFamily:"'DM Mono',monospace",fontSize:12,fontWeight:500,color:C.dark}}>{v}</p></div>
            ))}
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:7}}>
            <Btn variant="blue"onClick={()=>setEditing(c)}icon={<Edit2 size={12}/>}sm>Editar</Btn>
            <Btn variant="secondary"onClick={()=>onSave({...c,id:uid(),nome:c.nome+" (cópia)",createdAt:now(),updatedAt:now()})}icon={<Copy size={12}/>}sm>Dupl.</Btn>
            <Btn variant="danger"onClick={()=>onDelete(c.id)}icon={<Trash2 size={12}/>}sm>Excl.</Btn>
          </div>
        </Card>;})}
    </div>
  </div>;
}

function ComboEditor({combo,products,settings,onSave,onBack}){
  const C=useC();const gs=useGetStatus();
  const [form,setForm]=useState({...combo});
  const set=k=>v=>setForm(f=>({...f,[k]:v}));
  const active=products.filter(p=>!p.arquivado);
  const result=form.itens.length>0?calcCombo(form,products):null;
  function addItem(p){if(form.itens.find(i=>i.productId===p.id))return;setForm(f=>({...f,itens:[...f.itens,{productId:p.id,nome:p.nome,quantidade:1,custoBaseItem:p.custoTotal||p.custoBase||0,precoIdeal:p.precoArredondado||p.precoIdeal||0}]}));}
  function updateQty(pid,d){setForm(f=>({...f,itens:f.itens.map(i=>i.productId===pid?{...i,quantidade:Math.max(1,i.quantidade+d)}:i)}));}
  function removeItem(pid){setForm(f=>({...f,itens:f.itens.filter(i=>i.productId!==pid)}));}
  function save(){if(!form.nome){alert("Informe o nome do combo.");return;}if(form.itens.length===0){alert("Adicione pelo menos um produto.");return;}const r=calcCombo(form,products);if(!r){alert("Taxas+margem excedem 100%.");return;}onSave({...form,...r,updatedAt:now()});}
  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title={combo.nome||"Novo Combo"}onBack={onBack}/>
    <div style={{padding:"14px 14px 80px"}}>
      <Card style={{marginBottom:12}}>
        <Field label="Nome do combo *"type="text"placeholder="Ex: 5 Esfihas Salgadas"value={form.nome}onChange={set("nome")}/>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          <Field label="Embalagem"prefix="R$"value={form.embalagem}onChange={set("embalagem")}/>
          <Field label="Outros custos"prefix="R$"value={form.outrosCustos}onChange={set("outrosCustos")}/>
          <Field label="Taxa iFood"suffix="%"value={form.taxaPlataforma}onChange={set("taxaPlataforma")}/>
          <Field label="Taxa pagamento"suffix="%"value={form.taxaPagamento}onChange={set("taxaPagamento")}/>
          <Field label="Taxa fixa"prefix="R$"value={form.taxaFixa}onChange={set("taxaFixa")}/>
          <Field label="Margem desejada"suffix="%"value={form.margemDesejada}onChange={set("margemDesejada")}/>
        </div>
      </Card>
      <Card style={{marginBottom:12}}>
        <SectionLabel>Itens do combo ({form.itens.length})</SectionLabel>
        {form.itens.map(it=><div key={it.productId}style={{display:"flex",alignItems:"center",gap:10,padding:"9px 0",borderBottom:`1px solid ${C.border}`}}>
          <div style={{flex:1}}><p style={{fontSize:13,fontWeight:700,color:C.dark}}>{it.nome}</p><p style={{fontSize:11,color:C.gray}}>Custo: {fmt(it.custoBaseItem)}/un · <span style={{color:"#B3261E",fontWeight:700}}>Preço: {fmt(it.precoIdeal||0)}</span></p></div>
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <button onClick={()=>updateQty(it.productId,-1)}style={{background:C.lgray,border:"none",borderRadius:8,width:30,height:30,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}><Minus size={14}/></button>
            <span style={{fontFamily:"'DM Mono',monospace",fontWeight:700,fontSize:16,minWidth:24,textAlign:"center",color:C.dark}}>{it.quantidade}</span>
            <button onClick={()=>updateQty(it.productId,1)}style={{background:C.lgray,border:"none",borderRadius:8,width:30,height:30,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}><Plus size={14}/></button>
            <button onClick={()=>removeItem(it.productId)}style={{background:C.rL,border:"none",borderRadius:8,width:30,height:30,cursor:"pointer",color:C.rred,display:"flex",alignItems:"center",justifyContent:"center"}}><Trash2 size={13}/></button>
          </div>
        </div>)}
        <p style={{fontSize:12,fontWeight:700,color:C.gray,margin:"12px 0 8px",textTransform:"uppercase",letterSpacing:1}}>Adicionar produto</p>
        <div style={{maxHeight:220,overflowY:"auto",display:"flex",flexDirection:"column",gap:6}}>
          {active.filter(p=>!form.itens.find(i=>i.productId===p.id)).map(p=>(
            <button key={p.id}onClick={()=>addItem(p)}style={{display:"flex",justifyContent:"space-between",alignItems:"center",background:C.lgray,border:"1.5px solid "+C.border,borderRadius:10,padding:"10px 12px",cursor:"pointer",fontFamily:"inherit",textAlign:"left"}}>
              <div>
                <span style={{fontSize:13,fontWeight:700,color:C.dark,display:"block"}}>{p.nome}</span>
                <span style={{fontSize:11,color:C.gray}}>Custo: {fmt(p.custoTotal||p.custoBase||0)}</span>
              </div>
              <div style={{textAlign:"right",flexShrink:0,marginLeft:8}}>
                <span style={{fontSize:14,fontFamily:"'DM Mono',monospace",fontWeight:700,color:"#B3261E",display:"block"}}>{fmt(p.precoArredondado||p.precoIdeal||0)}</span>
                <span style={{fontSize:11,color:C.green,fontWeight:700}}>+ Adicionar</span>
              </div>
            </button>))}
        </div>
      </Card>
      {result&&<Card className="au"style={{marginBottom:12}}>
        <SectionLabel>Resultado do combo</SectionLabel>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          {[["Preço mínimo",fmt(result.precoMinimo)],["Preço ideal",fmt(result.precoIdeal)],["Sugerido",fmt(result.precoArredondado)],["Margem real",fmtPct(result.margemReal)]].map(([l,v])=>(
            <div key={l}style={{background:C.lgray,borderRadius:10,padding:"11px",textAlign:"center"}}><p style={{fontSize:11,color:C.gray,fontWeight:700,marginBottom:3}}>{l}</p><p style={{fontFamily:"'DM Mono',monospace",fontSize:16,fontWeight:600,color:C.dark}}>{v}</p></div>
          ))}
        </div>
        <div style={{marginTop:10,textAlign:"center"}}><StatusBadge status={result.status}/></div>
      </Card>}
      <Btn onClick={save}icon={<Save size={16}/>}style={{fontSize:15}}>Salvar combo</Btn>
    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  SIMULATOR                                                                 */
/* ══════════════════════════════════════════════════════════════════════════ */
function SimulatorScreen({products,nav}){
  const C=useC();const gs=useGetStatus();
  const active=products.filter(p=>!p.arquivado);
  const [product,setProduct]=useState(active[0]||null);
  const [mode,setMode]=useState("preco");const [val,setVal]=useState("");const [result,setResult]=useState(null);
  function simulate(){
    if(!product||!val)return;
    const taxaOp=(+product.taxaPlataforma+(+product.taxaPagamento))/100;
    if(mode==="preco"){const preco=+val;const lucro=preco-(preco*taxaOp)-product.custoBase;const marg=preco>0?(lucro/preco)*100:-999;setResult({mode,precoUsado:preco,lucro,marg});}
    else if(mode==="margem"){const marg=+val/100;if(taxaOp+marg>=1){setResult({mode,erro:"Margem impossível com essas taxas."});return;}const preco=product.custoBase/(1-taxaOp-marg);const lucro=preco-(preco*taxaOp)-product.custoBase;setResult({mode,precoIdeal:preco,precoSugerido:arredondar(preco,"90"),lucro,marg:+val});}
    else{const descPct=+val/100;const preco=product.precoIdeal*(1-descPct);const lucro=preco-(preco*taxaOp)-product.custoBase;const marg=preco>0?(lucro/preco)*100:-999;setResult({mode,precoPromocional:preco,lucro,marg,desconto:+val});}
  }
  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title="Simulador"sub="Teste cenários sem alterar produtos"onBack={()=>nav("dashboard")}/>
    <div style={{padding:14}}>
      <Card style={{marginBottom:12}}>
        <SectionLabel>Produto base</SectionLabel>
        <select value={product?.id||""}onChange={e=>setProduct(active.find(p=>p.id===e.target.value)||null)}style={{width:"100%",border:"1.5px solid "+C.border,borderRadius:11,padding:"11px 13px",fontSize:14,outline:"none",background:C.lgray,fontFamily:"inherit",color:C.dark}}>
          {active.map(p=><option key={p.id}value={p.id}>{p.nome} — Ideal: {fmt(p.precoIdeal)}</option>)}
        </select>
        {product&&<div style={{background:C.lgray,borderRadius:10,padding:"10px 12px",marginTop:10,display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8}}>
          {[["Custo",fmt(product.custoBase)],["Preço ideal",fmt(product.precoIdeal)],["Margem",fmtPct(product.margemReal)]].map(([l,v])=>(
            <div key={l}style={{textAlign:"center"}}><p style={{fontSize:10,color:C.gray,fontWeight:700,marginBottom:2}}>{l}</p><p style={{fontFamily:"'DM Mono',monospace",fontSize:13,fontWeight:500,color:C.dark}}>{v}</p></div>
          ))}
        </div>}
      </Card>
      <Card style={{marginBottom:12}}>
        <SectionLabel>Tipo de simulação</SectionLabel>
        {[["preco","💰 Se eu vender por X, quanto sobra?"],["margem","📈 Para ter X% de margem, quanto cobrar?"],["desconto","🏷️ Com desconto de X%, ainda estou no lucro?"]].map(([v,l])=>(
          <button key={v}onClick={()=>{setMode(v);setResult(null);setVal("");}}style={{display:"flex",alignItems:"center",gap:10,width:"100%",background:mode===v?C.redL:C.lgray,border:`1.5px solid ${mode===v?"#B3261E":C.border}`,borderRadius:11,padding:"11px 14px",cursor:"pointer",fontFamily:"inherit",textAlign:"left",marginBottom:7}}>
            <span style={{fontSize:14,fontWeight:700,color:mode===v?"#B3261E":C.dark}}>{l}</span>
          </button>
        ))}
        <Field label={mode==="preco"?"Preço de venda":mode==="margem"?"Margem desejada":"Desconto a aplicar"}prefix={mode==="preco"?"R$":undefined}suffix={mode!=="preco"?"%":undefined}placeholder={mode==="preco"?"Ex: 24,90":mode==="margem"?"Ex: 35":"Ex: 10"}value={val}onChange={v=>{setVal(v);setResult(null);}}/>
        <Btn onClick={simulate}disabled={!product||!val}icon={<Zap size={16}/>}>Simular agora</Btn>
      </Card>
      {result&&<Card className="ap">
        <SectionLabel>Resultado</SectionLabel>
        {result.erro?<div style={{background:C.rL,borderRadius:10,padding:"12px 14px",color:C.rred,fontWeight:700}}>{result.erro}</div>
        :result.mode==="preco"?<>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:10}}>
            <div style={{background:C.lgray,borderRadius:10,padding:12,textAlign:"center"}}><p style={{fontSize:11,color:C.gray,fontWeight:700,marginBottom:3}}>LUCRO LÍQUIDO</p><p style={{fontFamily:"'DM Mono',monospace",fontSize:18,fontWeight:600,color:result.lucro>0?C.green:C.rred}}>{fmt(result.lucro)}</p></div>
            <div style={{background:C.lgray,borderRadius:10,padding:12,textAlign:"center"}}><p style={{fontSize:11,color:C.gray,fontWeight:700,marginBottom:3}}>MARGEM REAL</p><p style={{fontFamily:"'DM Mono',monospace",fontSize:18,fontWeight:600,color:result.marg>15?C.green:result.marg>0?C.yellow:C.rred}}>{fmtPct(result.marg)}</p></div>
          </div>
          <div style={{textAlign:"center",marginBottom:10}}><StatusBadge status={gs(result.marg).key}/></div>
          <div style={{background:result.lucro>0?C.gL:C.rL,borderRadius:10,padding:"10px 13px",fontSize:13,fontWeight:700,color:result.lucro>0?C.green:C.rred,textAlign:"center"}}>{result.lucro>0?`✅ Vendendo por ${fmt(result.precoUsado)}, você lucra ${fmt(result.lucro)}.`:`❌ Vendendo por ${fmt(result.precoUsado)}, você perde ${fmt(Math.abs(result.lucro))}.`}</div>
        </>:result.mode==="margem"?<>
          <div style={{background:C.redL,border:`1.5px solid #B3261E30`,borderRadius:12,padding:"16px",textAlign:"center",marginBottom:10}}>
            <p style={{fontSize:12,color:C.gray,marginBottom:4}}>Para ter {result.marg}% de margem, cobre:</p>
            <p style={{fontFamily:"'Syne',sans-serif",fontSize:36,fontWeight:900,color:"#B3261E"}}>{fmt(result.precoIdeal)}</p>
            <p style={{fontSize:13,color:C.gray,marginTop:6}}>Sugestão: <strong style={{color:C.dark}}>{fmt(result.precoSugerido)}</strong></p>
          </div>
          <div style={{textAlign:"center"}}><StatusBadge status={gs(result.marg).key}/></div>
        </>:<>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:10}}>
            <div style={{background:C.lgray,borderRadius:10,padding:12,textAlign:"center"}}><p style={{fontSize:11,color:C.gray,fontWeight:700,marginBottom:3}}>PREÇO PROMO</p><p style={{fontFamily:"'DM Mono',monospace",fontSize:18,fontWeight:600,color:"#B3261E"}}>{fmt(result.precoPromocional)}</p></div>
            <div style={{background:C.lgray,borderRadius:10,padding:12,textAlign:"center"}}><p style={{fontSize:11,color:C.gray,fontWeight:700,marginBottom:3}}>MARGEM PROMO</p><p style={{fontFamily:"'DM Mono',monospace",fontSize:18,fontWeight:600,color:result.marg>0?C.green:C.rred}}>{fmtPct(result.marg)}</p></div>
          </div>
          <div style={{background:result.marg>8?C.gL:result.marg>0?C.yL:C.rL,borderRadius:10,padding:"10px 13px",fontSize:13,fontWeight:700,color:result.marg>8?C.green:result.marg>0?C.yellow:C.rred,textAlign:"center"}}>{result.marg>8?`✅ Promoção segura! Você lucra ${fmt(result.lucro)}.`:result.marg>0?`⚡ Margem muito baixa (${fmtPct(result.marg)}).`:`❌ Esse desconto causa prejuízo de ${fmt(Math.abs(result.lucro))}.`}</div>
        </>}
      </Card>}
    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  COMPARATOR                                                                */
/* ══════════════════════════════════════════════════════════════════════════ */
function ComparatorScreen({products,nav}){
  const C=useC();const gs=useGetStatus();
  const [selected,setSelected]=useState([]);const [sort,setSort]=useState("margemReal");
  const active=products.filter(p=>!p.arquivado);
  const ranked=[...active].sort((a,b)=>b[sort]-a[sort]);
  function toggle(id){setSelected(s=>s.includes(id)?s.filter(x=>x!==id):[...s,id].slice(0,4));}
  const comparing=active.filter(p=>selected.includes(p.id));
  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title="Comparador"sub="Compare até 4 produtos"onBack={()=>nav("dashboard")}/>
    <div style={{padding:14}}>
      <div style={{display:"flex",gap:8,marginBottom:12,overflowX:"auto",paddingBottom:4}}>
        {[["margemReal","Margem %"],["lucroLiquido","Lucro R$"],["precoIdeal","Preço"],["custoTotal","Custo"]].map(([v,l])=>(
          <button key={v}onClick={()=>setSort(v)}style={{background:sort===v?"#B3261E":C.white,color:sort===v?"#fff":C.gray,border:`1.5px solid ${sort===v?"#B3261E":C.border}`,borderRadius:20,padding:"7px 14px",fontSize:12,fontWeight:700,cursor:"pointer",whiteSpace:"nowrap",fontFamily:"inherit"}}>{l}</button>
        ))}
      </div>
      {selected.length>=2&&<Card className="ap"style={{marginBottom:14,overflow:"hidden"}}>
        <SectionLabel>Comparando {comparing.length} produtos</SectionLabel>
        <div style={{overflowX:"auto"}}>
          <table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}>
            <thead><tr style={{background:C.lgray}}><th style={{padding:"8px 10px",textAlign:"left",color:C.gray,fontWeight:700,fontSize:11}}>Produto</th>{["Preço","Custo","Lucro","Margem"].map(h=><th key={h}style={{padding:"8px 8px",textAlign:"right",color:C.gray,fontWeight:700,fontSize:11}}>{h}</th>)}</tr></thead>
            <tbody>{comparing.map(p=>{const best=comparing.reduce((b,x)=>x.margemReal>b.margemReal?x:b,comparing[0]);return<tr key={p.id}style={{borderBottom:`1px solid ${C.border}`,background:p.id===best.id?C.gL:undefined}}>
              <td style={{padding:"9px 10px",fontWeight:700,color:C.dark,fontSize:13}}>{p.nome||"—"}{p.id===best.id?" ⭐":""}</td>
              <td style={{padding:"9px 8px",textAlign:"right",fontFamily:"'DM Mono',monospace",color:"#B3261E"}}>{fmt(p.precoIdeal)}</td>
              <td style={{padding:"9px 8px",textAlign:"right",fontFamily:"'DM Mono',monospace",color:C.dark}}>{fmt(p.custoTotal)}</td>
              <td style={{padding:"9px 8px",textAlign:"right",fontFamily:"'DM Mono',monospace",color:C.green}}>{fmt(p.lucroLiquido)}</td>
              <td style={{padding:"9px 8px",textAlign:"right"}}><StatusBadge status={p.status}sm/></td>
            </tr>;})}
            </tbody>
          </table>
        </div>
      </Card>}
      <SectionLabel>Ranking — toque para comparar</SectionLabel>
      {ranked.length===0?<Empty emoji="📊"title="Nenhum produto"sub="Cadastre produtos para comparar."action="Novo cálculo"onAction={()=>nav("calculator")}/>:
        ranked.map((p,i)=>{const sel=selected.includes(p.id);const s=gs(p.margemReal);
          return<div key={p.id}onClick={()=>toggle(p.id)}className="au"style={{display:"flex",alignItems:"center",gap:12,background:sel?C.redL:C.white,border:`1.5px solid ${sel?"#B3261E":C.border}`,borderRadius:14,padding:"12px 14px",marginBottom:8,cursor:"pointer",transition:"all .15s",animationDelay:`${i*.02}s`}}>
            <div style={{fontFamily:"'Syne',sans-serif",fontSize:18,fontWeight:900,color:i<3?"#F59E0B":C.gray,minWidth:28,textAlign:"center"}}>#{i+1}</div>
            <div style={{flex:1}}><p style={{fontSize:14,fontWeight:700,color:C.dark}}>{p.nome||"—"}</p><p style={{fontSize:11,color:C.gray}}>{p.categoria}</p></div>
            <div style={{textAlign:"right"}}><p style={{fontFamily:"'DM Mono',monospace",fontSize:15,fontWeight:600,color:s.fg}}>{sort==="margemReal"?fmtPct(p.margemReal):sort==="lucroLiquido"?fmt(p.lucroLiquido):sort==="precoIdeal"?fmt(p.precoIdeal):fmt(p.custoTotal)}</p><StatusBadge status={p.status}sm/></div>
            <div style={{width:20,height:20,borderRadius:"50%",border:`2px solid ${sel?"#B3261E":C.border}`,background:sel?"#B3261E":"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>{sel&&<span style={{color:"#fff",fontSize:12}}>✓</span>}</div>
          </div>;
        })}
    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  HISTORY                                                                   */
/* ══════════════════════════════════════════════════════════════════════════ */
function HistoryScreen({history,nav}){
  const C=useC();const gs=useGetStatus();
  const [q,setQ]=useState("");
  const list=history.filter(h=>!q||(h.nome||"").toLowerCase().includes(q.toLowerCase()));
  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title="Histórico"sub={`${history.length} cálculo${history.length!==1?"s":""}`}onBack={()=>nav("dashboard")}/>
    <div style={{padding:14}}>
      <div style={{position:"relative",marginBottom:12}}><Search size={15}style={{position:"absolute",left:13,top:"50%",transform:"translateY(-50%)",color:C.gray}}/>
        <input value={q}onChange={e=>setQ(e.target.value)}placeholder="Buscar no histórico..."style={{width:"100%",border:"1.5px solid "+C.border,borderRadius:12,padding:"11px 13px 11px 36px",fontSize:14,outline:"none",background:C.white,fontFamily:"inherit",color:C.dark}}onFocus={e=>e.target.style.borderColor="#B3261E"}onBlur={e=>e.target.style.borderColor=C.border}/>
      </div>
      {list.length===0?<Empty emoji="📋"title="Histórico vazio"sub="Seus cálculos aparecerão aqui automaticamente."action="Fazer cálculo"onAction={()=>nav("calculator")}/>:
        list.map((h,i)=>{const s=gs(h.margemReal);return<Card key={h.id}className="au"style={{marginBottom:9,animationDelay:`${i*.02}s`}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
            <div style={{flex:1}}><p style={{fontSize:14,fontWeight:700,color:C.dark,marginBottom:3}}>{h.nome}</p>
              <div style={{display:"flex",gap:8,alignItems:"center"}}><span style={{fontSize:11,background:C.lgray,padding:"2px 7px",borderRadius:20,color:C.gray,fontWeight:700}}>{h.tipo||"produto"}</span><span style={{fontSize:11,color:C.gray}}>{fmtDate(h.createdAt)}</span></div>
            </div>
            <div style={{textAlign:"right"}}><p style={{fontFamily:"'DM Mono',monospace",fontSize:18,fontWeight:500,color:"#B3261E",marginBottom:3}}>{fmt(h.precoIdeal)}</p><StatusBadge status={h.status||s.key}sm/></div>
          </div>
        </Card>;})}
    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  SETTINGS                                                                  */
/* ══════════════════════════════════════════════════════════════════════════ */
function SettingsScreen({settings,onSave,nav}){
  const C=useC();
  const [form,setForm]=useState({...settings});
  const [saved,setSaved]=useState(false);
  const set=k=>v=>{setForm(f=>({...f,[k]:v}));setSaved(false);};
  function save(){onSave(form);setSaved(true);setTimeout(()=>setSaved(false),2500);}
  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title="Configurações"onBack={()=>nav("dashboard")}/>
    <div style={{padding:14}}>
      <div style={{background:C.bL,border:`1.5px solid ${C.bB}`,borderRadius:13,padding:"12px 14px",marginBottom:14,fontSize:13,color:C.blue,lineHeight:1.6}}>
        ℹ️ Valores preenchidos automaticamente na calculadora ao abrir um novo cálculo.
      </div>
      <Card style={{marginBottom:12}}>
        <SectionLabel>Plano iFood padrão</SectionLabel>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8,marginBottom:14}}>
          {PLANS.map(p=><div key={p.name}onClick={()=>set("taxaPlataformaPadrao")(p.pct)}style={{border:`2px solid ${form.taxaPlataformaPadrao===p.pct?"#B3261E":C.border}`,borderRadius:12,padding:"11px 6px",textAlign:"center",cursor:"pointer",background:form.taxaPlataformaPadrao===p.pct?C.redL:C.white,transition:"all .15s"}}>
            <p style={{fontFamily:"'Syne',sans-serif",fontSize:20,fontWeight:900,color:form.taxaPlataformaPadrao===p.pct?"#B3261E":C.dark}}>{p.pct}%</p>
            <p style={{fontSize:11,fontWeight:700,color:C.dark}}>{p.name}</p><p style={{fontSize:10,color:C.gray}}>{p.desc}</p>
          </div>)}
        </div>
        <Field label="Taxa iFood personalizada"suffix="%"value={form.taxaPlataformaPadrao}onChange={set("taxaPlataformaPadrao")}/>
        <Field label="Taxa de pagamento"suffix="%"value={form.taxaPagamentoPadrao}onChange={set("taxaPagamentoPadrao")}note="geralmente 3,5%"/>
        <Field label="Taxa fixa por pedido"prefix="R$"value={form.taxaFixaPadrao}onChange={set("taxaFixaPadrao")}/>
      </Card>
      <Card style={{marginBottom:12}}>
        <SectionLabel>Custos e lucro padrão</SectionLabel>
        <Field label="Embalagem individual"prefix="R$"value={form.embalagemPadrao}onChange={set("embalagemPadrao")}/>
        <Field label="Embalagem combo"prefix="R$"value={form.embalagemComboPadrao}onChange={set("embalagemComboPadrao")}/>
        <Field label="Custo fixo rateado"prefix="R$"value={form.custoFixoRateadoPadrao}onChange={set("custoFixoRateadoPadrao")}note="por produto"/>
        <Field label="Margem de lucro padrão"suffix="%"value={form.margemPadrao}onChange={set("margemPadrao")}/>
      </Card>
      <Card style={{marginBottom:12}}>
        <SectionLabel>Preferências</SectionLabel>
        <Field label="Arredondamento padrão"select options={["90","99","inteiro","50"]}value={form.arredondamentoPadrao}onChange={set("arredondamentoPadrao")}/>
        <Toggle label="Modo avançado padrão"sub="Campos extras na calculadora"on={!!form.modoAvancado}onChange={()=>set("modoAvancado")(!form.modoAvancado)}/>
      </Card>
      {/* ── DARK MODE CARD ── */}
      <Card style={{marginBottom:14}}>
        <SectionLabel>Aparência</SectionLabel>
        <p style={{fontSize:13,color:C.gray,marginBottom:14,lineHeight:1.6}}>Escolha o tema visual do aplicativo. A mudança é aplicada imediatamente.</p>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:14}}>
          {[["light","☀️","Claro"],["dark","🌙","Escuro"]].map(([v,emoji,l])=>(
            <div key={v}onClick={()=>set("tema")(v)}style={{border:`2px solid ${form.tema===v?"#B3261E":C.border}`,borderRadius:14,padding:"16px 12px",textAlign:"center",cursor:"pointer",background:form.tema===v?C.redL:C.lgray,transition:"all .15s"}}>
              <p style={{fontSize:28,marginBottom:6}}>{emoji}</p>
              <p style={{fontSize:13,fontWeight:700,color:C.dark}}>{l}</p>
              {form.tema===v&&<p style={{fontSize:11,color:"#B3261E",fontWeight:600,marginTop:3}}>Ativo</p>}
            </div>
          ))}
        </div>
        <Toggle label="Seguir tema do sistema"sub="Usa o modo claro/escuro do Android"on={!!form.temaAuto}onChange={()=>set("temaAuto")(!form.temaAuto)}/>
        {/* Accent color picker */}
        <div style={{marginTop:14,paddingTop:14,borderTop:`1px solid ${C.border}`}}>
          <p style={{fontSize:12,fontWeight:800,color:C.gray,textTransform:"uppercase",letterSpacing:1,marginBottom:10}}>Cor do app</p>
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8}}>
            {Object.entries(ACCENT_COLORS).map(([k,ac])=>{
              const sel=form.accentColor===k;
              return<button key={k}onClick={()=>set("accentColor")(k)}style={{border:`2.5px solid ${sel?ac.primary:C.border}`,borderRadius:12,padding:"10px 4px",textAlign:"center",cursor:"pointer",background:sel?ac.light:C.lgray,transition:"all .2s",fontFamily:"inherit"}}>
                <div style={{width:24,height:24,borderRadius:"50%",background:ac.primary,margin:"0 auto 5px",boxShadow:sel?`0 2px 8px ${ac.primary}66`:"none"}}/>
                <p style={{fontSize:10,fontWeight:700,color:sel?ac.primary:C.gray}}>{ac.name}</p>
              </button>;
            })}
          </div>
        </div>
      </Card>
      {/* ── API KEY IA CONSULTORA ── */}
      <Card style={{marginBottom:14}}>
        <SectionLabel>🤖 IA Consultora</SectionLabel>
        <div style={{background:C.bL,border:`1.5px solid ${C.bB}`,borderRadius:11,padding:"10px 13px",marginBottom:12,fontSize:12,color:C.blue,lineHeight:1.6}}>
          Para usar a IA Consultora, você precisa de uma chave de API da Anthropic. Acesse <strong>console.anthropic.com</strong>, crie uma conta gratuita e gere sua chave.
        </div>
        <label style={{fontSize:12,fontWeight:700,color:C.mid,textTransform:"uppercase",letterSpacing:.3,display:"block",marginBottom:6}}>Chave API Anthropic</label>
        <div style={{position:"relative"}}>
          <input
            type="password"
            value={form.anthropicApiKey||""}
            onChange={e=>set("anthropicApiKey")(e.target.value)}
            placeholder="sk-ant-..."
            style={{width:"100%",border:`1.5px solid ${form.anthropicApiKey?"#B3261E":C.border}`,borderRadius:11,padding:"11px 13px",fontSize:13,fontFamily:"'DM Mono',monospace",color:C.dark,background:C.lgray,outline:"none"}}
          />
        </div>
        {form.anthropicApiKey&&<p style={{fontSize:11,color:C.green,fontWeight:700,marginTop:6}}>✅ Chave configurada — IA Consultora ativada!</p>}
        {!form.anthropicApiKey&&<p style={{fontSize:11,color:C.yellow,fontWeight:600,marginTop:6}}>⚠️ Sem chave API, o bot não consegue responder.</p>}
      </Card>
      {saved?<div style={{background:C.gL,border:`1.5px solid ${C.gB}`,borderRadius:13,padding:14,textAlign:"center",color:C.green,fontWeight:700,fontSize:15}}>✅ Configurações salvas!</div>
        :<Btn onClick={save}icon={<CheckCircle size={16}/>}style={{fontSize:15}}>Salvar configurações</Btn>}
    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  BACKUP                                                                    */
/* ══════════════════════════════════════════════════════════════════════════ */
function BackupScreen({products,recipes,combos,history,settings,sales,cardapios,lotes,estoque,onImport,onClearAll,nav}){
  const C=useC();const fileRef=useRef();

  async function exportBackup(){
    const data={version:"3.3",exportedAt:now(),products,recipes,combos,history,settings,sales,cardapios,lotes,estoque};
    const json=JSON.stringify(data,null,2);
    const filename=`rafa-lucro-backup-${new Date().toISOString().slice(0,10)}.json`;
    if(window.__ELECTRON__ && window.electronAPI){
      const result=await window.electronAPI.showSaveDialog({
        title:"Salvar Backup",
        defaultPath:filename,
        filters:[{name:"JSON",extensions:["json"]}],
      });
      if(!result.canceled && result.filePath){
        await window.electronAPI.saveFile(result.filePath,json);
        window.electronAPI.showNotification("Lucro Delivery","Backup exportado com sucesso!");
      }
    } else {
      shareFile(json,filename,"application/json","Backup Lucro Delivery");
    }
  }

  function exportCSV(type){
    let rows=[],filename="";
    if(type==="products"){
      filename="produtos";
      rows=[["Nome","Categoria","Preço Ideal","Preço Mínimo","Custo Total","Margem Real %","Lucro Líquido","Status","Atualizado em"]];
      products.forEach(p=>rows.push([p.nome||"",p.categoria||"",p.precoIdeal?.toFixed(2)||"",p.precoMinimo?.toFixed(2)||"",p.custoTotal?.toFixed(2)||"",p.margemReal?.toFixed(1)||"",p.lucroLiquido?.toFixed(2)||"",p.status||"",p.updatedAt?.slice(0,10)||""]));
    } else if(type==="history"){
      filename="historico";
      rows=[["Data","Nome","Categoria","Custo Total","Preço Ideal","Margem Real %","Status"]];
      history.forEach(h=>rows.push([h.createdAt?.slice(0,10)||"",h.nome||"",h.categoria||"",h.custoTotal?.toFixed(2)||"",h.precoIdeal?.toFixed(2)||"",h.margemReal?.toFixed(1)||"",h.status||""]));
    } else if(type==="combos"){
      filename="combos";
      rows=[["Nome","Preço Ideal","Custo Total","Margem Real %","Lucro Líquido"]];
      combos.forEach(c=>rows.push([c.nome||"",c.precoIdeal?.toFixed(2)||"",c.custoTotal?.toFixed(2)||"",c.margemReal?.toFixed(1)||"",c.lucroLiquido?.toFixed(2)||""]));
    } else if(type==="sales"){
      filename="vendas";
      rows=[["Data","Receita Total","Lucro Total","Custo Total","Itens Vendidos"]];
      sales.forEach(s=>rows.push([s.date||"",s.totalReceita?.toFixed(2)||"",s.totalLucro?.toFixed(2)||"",s.totalCusto?.toFixed(2)||"",s.totalItens||""]));
    }
    const csv=rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(",")).join("\n");
    const BOM="\uFEFF";
    shareFile(BOM+csv,`rafa-lucro-${filename}-${new Date().toISOString().slice(0,10)}.csv`,"text/csv","Exportar "+filename);
  }

  function handleImport(e){
    const file=e.target.files[0];if(!file)return;
    const r=new FileReader();
    r.onload=ev=>{try{const d=JSON.parse(ev.target.result);if(!d.products&&!d.recipes)throw new Error("Formato inválido");onImport(d);}catch(err){alert("Arquivo inválido: "+err.message);}};
    r.readAsText(file);
  }

  async function abrirBackupElectron(){
    if(window.__ELECTRON__ && window.electronAPI){
      const result=await window.electronAPI.showOpenDialog({
        title:"Abrir Backup",
        filters:[{name:"JSON",extensions:["json"]}],
        properties:["openFile"],
      });
      if(!result.canceled && result.filePaths.length>0){
        try{
          const content=await window.electronAPI.readFile(result.filePaths[0]);
          const d=JSON.parse(content);
          if(!d.products&&!d.recipes)throw new Error("Formato inválido");
          onImport(d);
        }catch(err){alert("Arquivo inválido: "+err.message);}
      }
    }
  }

  const csvOptions=[
    {key:"products",label:"Produtos",icon:"📦",count:products.length},
    {key:"history",label:"Histórico",icon:"🕐",count:history.length},
    {key:"combos",label:"Combos",icon:"🛍️",count:combos.length},
    {key:"sales",label:"Vendas",icon:"💰",count:sales?.length||0},
  ];

  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title="Backup & Exportar"sub="Seus dados em segurança"onBack={()=>nav("dashboard")}/>
    <div style={{padding:14}}>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:14}}>
        {[[products.length,"Produtos","📦"],[recipes.length,"Fichas","📋"],[combos.length,"Combos","🛍️"]].map(([n,l,e])=>(
          <Card key={l}style={{padding:"14px",textAlign:"center"}}><p style={{fontSize:24,marginBottom:4}}>{e}</p><p style={{fontFamily:"'Syne',sans-serif",fontSize:22,fontWeight:900,color:C.dark,lineHeight:1}}>{n}</p><p style={{fontSize:11,color:C.gray}}>{l}</p></Card>
        ))}
      </div>

      {/* JSON Backup */}
      <Card style={{marginBottom:12}}>
        <SectionLabel>💾 Backup completo (JSON)</SectionLabel>
        <p style={{fontSize:13,color:C.gray,marginBottom:14,lineHeight:1.6}}>Salva <strong>todos</strong> os dados em um arquivo JSON. Use para transferir ou guardar como segurança.</p>
        <Btn onClick={exportBackup}icon={<Download size={16}/>}variant="green"style={{fontSize:15}}>Exportar backup JSON</Btn>
      </Card>

      {/* CSV Export */}
      <Card style={{marginBottom:12}}>
        <SectionLabel>📊 Exportar para planilha (CSV)</SectionLabel>
        <p style={{fontSize:13,color:C.gray,marginBottom:14,lineHeight:1.6}}>Abre no Excel, Google Sheets e qualquer planilha. Ideal para analisar fora do app.</p>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
          {csvOptions.map(o=>(
            <button key={o.key}onClick={()=>exportCSV(o.key)}style={{background:C.lgray,border:`1.5px solid ${C.border}`,borderRadius:12,padding:"12px 10px",cursor:"pointer",fontFamily:"inherit",display:"flex",flexDirection:"column",alignItems:"center",gap:4}}>
              <span style={{fontSize:24}}>{o.icon}</span>
              <span style={{fontSize:13,fontWeight:700,color:C.dark}}>{o.label}</span>
              <span style={{fontSize:11,color:C.gray}}>{o.count} registros</span>
              <span style={{fontSize:11,color:C.blue,fontWeight:700,marginTop:2}}>↓ CSV</span>
            </button>
          ))}
        </div>
      </Card>

      {/* Import */}
      <Card style={{marginBottom:12}}>
        <SectionLabel>📥 Importar backup</SectionLabel>
        <div style={{background:C.yL,border:`1.5px solid ${C.yB}`,borderRadius:12,padding:"12px 14px",marginBottom:14,fontSize:13,color:C.yellow,lineHeight:1.6}}>⚠️ A importação substitui os dados existentes com o mesmo ID.</div>
        <input ref={fileRef}id="backup-file-input"type="file"accept=".json"onChange={handleImport}style={{display:"none"}}/>
        <Btn onClick={window.__ELECTRON__ ? abrirBackupElectron : ()=>fileRef.current.click()}icon={<Upload size={16}/>}variant="secondary"style={{fontSize:15}}>Importar arquivo JSON</Btn>
      </Card>

      {/* Danger zone */}
      <Card style={{background:C.rL,border:`1.5px solid #FECACA`}}>
        <SectionLabel>Zona de perigo</SectionLabel>
        <p style={{fontSize:14,color:C.rred,marginBottom:12,lineHeight:1.6}}>Apaga <strong>permanentemente</strong> todos os dados. Faça um backup antes!</p>
        <Btn variant="danger"icon={<Trash2 size={15}/>}onClick={()=>{if(window.confirm("⚠️ APAGAR TUDO?\n\nIsso é irreversível. Confirma?"))onClearAll();}}style={{fontSize:14}}>Apagar todos os dados</Btn>
      </Card>
    </div>
  </div>;
}
/* ══════════════════════════════════════════════════════════════════════════ */
/*  MORE MENU                                                                 */
/* ══════════════════════════════════════════════════════════════════════════ */
function MoreMenu({nav,settings,onToggleTheme}){
  const C=useC();
  const items=[
    {id:"scoreLoja",label:"Score da Loja",sub:"Avaliação geral do seu cardápio em 5 dimensões",icon:"🏆",color:"#B3261E"},
    {id:"engenhariaCardapio",label:"Engenharia de Cardápio 🆕",sub:"Matriz BCG: Estrela, Cavalo, Interrogação e Abacaxi",icon:"🧪",color:"#7C3AED"},
    {id:"multiCardapio",label:"Multi-cardápio 🆕",sub:"Gerencie cardápios por turno, dia ou ocasião",icon:"📑",color:"#0891B2"},
    {id:"producaoLote",label:"Produção por Lote 🆕",sub:"Controle de produção com fichas técnicas",icon:"🏭",color:"#7C3AED"},
    {id:"centralAcoes",label:"Central de Ações 🆕",sub:"Tarefas recomendadas para melhorar seu negócio",icon:"✅",color:"#16A34A"},
    {id:"impactoInsumo",label:"Impacto de Insumo 🆕",sub:"Simule aumento de ingrediente e veja produtos afetados",icon:"📊",color:"#EA580C"},
    {id:"estoque",label:"Controle de Validade 🆕",sub:"Registre compras e receba alertas de vencimento",icon:"📅",color:"#DC2626"},
    {id:"relatorio",label:"Relatório do Negócio 🆕",sub:"Gere relatório completo em HTML para baixar ou compartilhar",icon:"📑",color:"#1D4ED8"},
    {id:"historicoLucro",label:"Histórico de Lucro 🆕",sub:"Evolução do lucro diário, semanal e mensal em gráficos",icon:"📈",color:"#16A34A"},
    {id:"comparadorPeriodos",label:"Comparador de Períodos 🆕",sub:"Compare mês a mês: faturamento, CMV e margem",icon:"🔄",color:"#1D4ED8"},
    {id:"perfilNegocio",label:"Perfil do Negócio 🆕",sub:"Nome, tipo, endereço e dados do seu estabelecimento",icon:"🏪",color:"#7C3AED"},
    {id:"resumoSemanal",label:"Resumo Semanal 🆕",sub:"Destaques automáticos da sua semana",icon:"📋",color:"#0891B2"},
    {id:"iaConsultora",label:"IA Consultora",sub:"Claude analisa seu negócio e responde suas perguntas",icon:"🤖",color:"#7C3AED"},
    {id:"vendas",label:"Controle de Vendas",sub:"Registre vendas do dia e acompanhe o faturamento real",icon:"💰",color:C.green},
    {id:"cardapio",label:"Modo Cardápio",sub:"Tela linda para mostrar produtos aos clientes",icon:"🖥️",color:"#0891B2"},
    {id:"anuncio",label:"Calcular Anúncio iFood",sub:"Descubra se o anúncio vale a pena antes de pagar",icon:"📣",color:"#EA580C"},
    {id:"listaCompras",label:"Lista de Compras",sub:"Gere lista de ingredientes a partir das fichas técnicas",icon:"🛒",color:"#16A34A"},
    {id:"fornecedores",label:"Fornecedores",sub:"Cadastre fornecedores e histórico de preço de compra",icon:"🏪",color:"#0891B2"},
    {id:"categorias",label:"Categorias Personalizadas",sub:"Crie suas próprias categorias de produto",icon:"🏷️",color:"#7C3AED"},
    {id:"cmv",label:"CMV — Custo da Mercadoria",sub:"Visão gerencial do custo sobre o faturamento",icon:"📉",color:"#B45309"},
    {id:"precoCanais",label:"Preço por Canal",sub:"Compare preços para balcão, WhatsApp, iFood e mais",icon:"💳",color:"#0891B2"},
    {id:"analise",label:"Análise do Cardápio",sub:"Score, distribuição e plano de ação do portfólio",icon:"📊",color:C.blue},
    {id:"reajuste",label:"Reajuste de Custos",sub:"Fornecedor subiu o preço? Atualize tudo de uma vez",icon:"📈",color:C.yellow},
    {id:"custoOp",label:"Custo Operacional",sub:"Distribua aluguel, luz e salários nos preços",icon:"🏭",color:C.yellow},
    {id:"recipes",label:"Fichas Técnicas",sub:"Ingredientes e custos detalhados",icon:"📋",color:C.blue},
    {id:"simulator",label:"Simulador",sub:"Teste cenários de preço",icon:"🔬",color:"#7C3AED"},
    {id:"comparator",label:"Comparador",sub:"Analise e compare produtos",icon:"📊",color:C.green},
    {id:"promo",label:"Promoção Segura",sub:"Crie ofertas sem prejuízo",icon:"🏷️",color:"#0891B2"},
    {id:"bulkRecalc",label:"Recálculo em Massa",sub:"Atualize todos os preços de uma vez",icon:"🔄",color:"#7C3AED"},
    {id:"menuExport",label:"Exportar Cardápio",sub:"Gere arquivo para compartilhar",icon:"📄",color:C.green},
    {id:"history",label:"Histórico",sub:"Seus cálculos anteriores",icon:"🕐",color:C.yellow},
    {id:"settings",label:"Configurações",sub:"Taxas, margem e preferências",icon:"⚙️",color:C.gray},
    {id:"backup",label:"Backup",sub:"Exportar e importar dados",icon:"💾",color:C.mid},
  ];
  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title="Mais opções"/>
    <div style={{padding:14}}>
      {/* Theme quick toggle */}
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",background:C.white,borderRadius:16,padding:"14px 16px",marginBottom:14,boxShadow:"0 2px 10px rgba(0,0,0,.06)"}}>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <div style={{background:settings.tema==="dark"?"#1E293B":"#FEF3C7",borderRadius:12,padding:10,display:"flex"}}>{settings.tema==="dark"?<Moon size={20}color="#60A5FA"/>:<Sun size={20}color="#B45309"/>}</div>
          <div><p style={{fontSize:14,fontWeight:700,color:C.dark}}>Tema {settings.tema==="dark"?"Escuro":"Claro"}</p><p style={{fontSize:12,color:C.gray}}>Toque para alternar</p></div>
        </div>
        <div onClick={onToggleTheme}style={{width:48,height:26,background:settings.tema==="dark"?"#B3261E":C.border,borderRadius:13,cursor:"pointer",position:"relative",transition:"background .2s",flexShrink:0}}>
          <div style={{position:"absolute",width:18,height:18,background:"#fff",borderRadius:"50%",top:4,left:settings.tema==="dark"?26:4,transition:"left .2s",boxShadow:"0 1px 4px rgba(0,0,0,.2)"}}/>
        </div>
      </div>
      <div style={{background:`linear-gradient(135deg,${C.redL},${C.yL})`,borderRadius:16,padding:"16px 18px",marginBottom:16,display:"flex",alignItems:"center",gap:12}}>
        <div style={{background:"#B3261E",borderRadius:12,padding:"10px",display:"flex"}}><TrendingUp size={22}color="#fff"/></div>
        <div><p style={{fontSize:15,fontWeight:800,color:C.dark}}>Rafa Lucro Delivery</p><p style={{fontSize:12,color:C.gray}}>Precifique certo. Lucre de verdade.</p></div>
      </div>
      {items.map((item,i)=>(
        <div key={item.id}className="au"onClick={()=>nav(item.id)}style={{display:"flex",alignItems:"center",gap:14,background:C.white,borderRadius:16,padding:"16px 14px",marginBottom:10,cursor:"pointer",boxShadow:"0 2px 10px rgba(0,0,0,.05)",animationDelay:`${i*.04}s`}}>
          <div style={{width:46,height:46,borderRadius:14,background:`${item.color}18`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,flexShrink:0}}>{item.icon}</div>
          <div style={{flex:1}}><p style={{fontSize:15,fontWeight:700,color:C.dark}}>{item.label}</p><p style={{fontSize:12,color:C.gray}}>{item.sub}</p></div>
          <ChevronRight size={18}color={C.gray}/>
        </div>
      ))}
    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  IA CONSULTORA — Claude analisa seu negócio                               */
/* ══════════════════════════════════════════════════════════════════════════ */
function IAConsultoraScreen({products,settings,goals,sales,estoque,nav}){
  const C=useC();const A=useAccent();
  const active=products.filter(p=>!p.arquivado);
  const [messages,setMessages]=useState([]);
  const [input,setInput]=useState("");
  const [loading,setLoading]=useState(false);
  const bottomRef=useRef();
  const inputRef=useRef();

  // Contexto do negócio para o sistema — ENRIQUECIDO
  const buildContext=()=>{
    const avgM=active.length?active.reduce((s,p)=>s+p.margemReal,0)/active.length:0;
    const alerts=active.filter(p=>p.margemReal<=0||p.margemReal<8).length;
    const best=[...active].sort((a,b)=>b.margemReal-a.margemReal)[0];
    const worst=[...active].sort((a,b)=>a.margemReal-b.margemReal)[0];
    const catMap={};active.forEach(p=>{catMap[p.categoria]=(catMap[p.categoria]||0)+1;});
    const meta=goals?.metaReceita?`Meta de faturamento mensal: R$${goals.metaReceita}`:"Nenhuma meta definida";
    // Vendas
    const thisMonth=new Date().toISOString().slice(0,7);
    const mesVendas=(sales||[]).filter(s=>s.date?.startsWith(thisMonth));
    const mesReceita=mesVendas.reduce((s,v)=>s+(v.totalReceita||0),0);
    const mesLucro=mesVendas.reduce((s,v)=>s+(v.totalLucro||0),0);
    const mesCusto=mesVendas.reduce((s,v)=>s+(v.totalCusto||0),0);
    const cmv=mesReceita>0?(mesCusto/mesReceita*100).toFixed(1):0;
    // Estoque vencimentos
    const estItems=(estoque||[]).map(e=>({...e,st:estoqueStatus(e)}));
    const vencidos=estItems.filter(e=>["vencido","hoje","critico"].includes(e.st.key));
    // Popular products by sales
    const popMap={};(sales||[]).forEach(s=>{(s.items||[]).forEach(it=>{popMap[it.nome]=(popMap[it.nome]||0)+it.qtd;});});
    const topSellers=Object.entries(popMap).sort((a,b)=>b[1]-a[1]).slice(0,5);

    let ctx=`Você é a IA Consultora do Rafa Lucro Delivery, um app de precificação para restaurantes e lanchonetes no iFood. Responda SEMPRE em português brasileiro, de forma direta, prática e amigável. Use emojis com moderação. Foque em conselhos acionáveis.

DADOS DO NEGÓCIO:
- ${settings.nomeNegocio?`Nome: ${settings.nomeNegocio}`:"Negócio não nomeado"}${settings.tipoNegocio?` (${settings.tipoNegocio})`:""}
- Produtos ativos: ${active.length}
- Margem média: ${avgM.toFixed(1)}%
- Produtos em alerta (margem <8%): ${alerts}
- Taxa iFood: ${settings.taxaPlataformaPadrao||"12"}%
- ${meta}`;

    if(mesVendas.length>0)ctx+=`\n\nVENDAS DO MÊS:
- Receita: R$${mesReceita.toFixed(2)}
- Lucro: R$${mesLucro.toFixed(2)}
- CMV: ${cmv}%
- ${mesVendas.length} registros de venda
${goals?.metaReceita?`- Progresso da meta: ${(mesReceita/+goals.metaReceita*100).toFixed(0)}%`:""}`;

    if(topSellers.length>0)ctx+=`\n\nPRODUTOS MAIS VENDIDOS:\n${topSellers.map(([n,q])=>`• ${n}: ${q} un`).join("\n")}`;

    if(best)ctx+=`\n\nMelhor produto: "${best.nome}" (${best.margemReal.toFixed(1)}% margem)`;
    if(worst&&worst.id!==best?.id)ctx+=`\nPior produto: "${worst.nome}" (${worst.margemReal.toFixed(1)}% margem)`;
    if(Object.keys(catMap).length>0)ctx+=`\nCategorias: ${Object.entries(catMap).map(([k,v])=>`${k}(${v})`).join(", ")}`;
    if(vencidos.length>0)ctx+=`\n\n⚠️ ESTOQUE: ${vencidos.length} item(ns) vencido(s) ou próximo(s) do vencimento: ${vencidos.slice(0,3).map(e=>e.nome).join(", ")}`;

    ctx+=`\n\nPRODUTOS DETALHADOS:\n`;
    active.slice(0,25).forEach(p=>{
      ctx+=`• ${p.nome} | Cat: ${p.categoria} | Preço: R$${p.precoIdeal.toFixed(2)} | Custo: R$${p.custoTotal.toFixed(2)} | Margem: ${p.margemReal.toFixed(1)}% | Status: ${p.status}\n`;
    });
    if(active.length>25)ctx+=`...e mais ${active.length-25} produtos.\n`;
    ctx+=`\nResponda de forma concisa (máx 3 parágrafos). Dê orientações concretas com valores em R$.`;
    return ctx;
  };

  // Sugestões contextuais baseadas nos dados reais
  const dynSugestoes=[];
  const avgM=active.length?active.reduce((s,p)=>s+p.margemReal,0)/active.length:0;
  if(avgM<20)dynSugestoes.push("Minha margem está baixa, como melhorar?");
  const emPrejuizo=active.filter(p=>p.status==="prejuizo");
  if(emPrejuizo.length>0)dynSugestoes.push(`Tenho ${emPrejuizo.length} produto(s) no prejuízo. O que fazer?`);
  const thisMonth=new Date().toISOString().slice(0,7);
  const mesVendas=(sales||[]).filter(s=>s.date?.startsWith(thisMonth));
  if(mesVendas.length>0)dynSugestoes.push("Como está meu faturamento este mês?");
  const estVenc=(estoque||[]).filter(e=>{const st=estoqueStatus(e);return["vencido","hoje","critico"].includes(st.key);});
  if(estVenc.length>0)dynSugestoes.push(`Tenho ${estVenc.length} item(ns) vencendo. Como evitar desperdício?`);

  const SUGESTOES=[
    ...dynSugestoes,
    "Qual produto devo promover este fim de semana?",
    "Como posso aumentar o lucro sem perder clientes?",
    "Qual categoria é mais lucrativa?",
    "Como precificar combos de forma estratégica?",
    "Devo aumentar os preços agora?",
    "Minha margem média está boa?",
  ].slice(0,7);

  async function enviar(texto){
    const txt=(texto||input).trim();
    if(!txt||loading)return;
    setInput("");
    const userMsg={role:"user",content:txt,id:uid()};
    setMessages(m=>[...m,userMsg]);
    setLoading(true);
    setTimeout(()=>bottomRef.current?.scrollIntoView({behavior:"smooth"}),50);
    try{
      const res=await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST",
        headers:{
          "Content-Type":"application/json",
          "x-api-key": settings.anthropicApiKey||"",
          "anthropic-version":"2023-06-01",
          "anthropic-dangerous-direct-browser-access":"true"
        },
        body:JSON.stringify({
          model:"claude-sonnet-4-20250514",
          max_tokens:1000,
          system:buildContext(),
          messages:[
            ...messages.filter(m=>m.role!=="system").map(m=>({role:m.role,content:m.content})),
            {role:"user",content:txt}
          ]
        })
      });
      const data=await res.json();
      if(!res.ok){
        const errMsg=data?.error?.message||"Erro desconhecido";
        const isAuth=res.status===401;
        setMessages(m=>[...m,{role:"assistant",content:isAuth?"🔑 Chave API inválida. Vá em Mais → Configurações e verifique sua chave Anthropic.":"❌ Erro da API: "+errMsg,id:uid()}]);
      } else {
        const reply=data.content?.[0]?.text||"Não consegui processar. Tente novamente.";
        setMessages(m=>[...m,{role:"assistant",content:reply,id:uid()}]);
      }
    }catch(e){
      setMessages(m=>[...m,{role:"assistant",content:"❌ Sem conexão com a internet. Verifique sua rede e tente novamente.",id:uid()}]);
    }
    setLoading(false);
    setTimeout(()=>bottomRef.current?.scrollIntoView({behavior:"smooth"}),50);
  }

  const isEmpty=messages.length===0;

  return<div style={{background:C.bg,minHeight:"100vh",display:"flex",flexDirection:"column"}}>
    <Header title="IA Consultora"sub="Pergunte qualquer coisa sobre seu negócio"onBack={()=>nav("more")}
      right={messages.length>0?<button onClick={()=>setMessages([])}style={{background:"rgba(255,255,255,.2)",border:"none",borderRadius:10,padding:"6px 12px",cursor:"pointer",color:"#fff",fontSize:12,fontWeight:700,fontFamily:"inherit"}}>Limpar</button>:null}/>

    <div style={{flex:1,overflowY:"auto",padding:"14px 14px 0"}}>
      {isEmpty&&<div className="au">
        {/* Hero */}
        <div style={{background:"linear-gradient(135deg,#1E293B,#0F172A)",borderRadius:22,padding:"24px 20px",marginBottom:16,textAlign:"center",border:`1px solid ${C.border}`}}>
          <div style={{fontSize:52,marginBottom:12}}>🤖</div>
          <h2 style={{fontFamily:"'Syne',sans-serif",fontSize:20,fontWeight:900,color:"#F1F5F9",marginBottom:8}}>IA Consultora</h2>
          <p style={{fontSize:13,color:"#94A3B8",lineHeight:1.7,marginBottom:0}}>Conheço todos os seus produtos, custos e margens. Pergunte qualquer coisa sobre seu negócio no iFood.</p>
        </div>

        {active.length===0&&<div style={{background:C.yL,border:`1.5px solid ${C.yB}`,borderRadius:14,padding:"12px 14px",marginBottom:16,fontSize:13,color:C.yellow,fontWeight:600}}>
          ⚠️ Cadastre produtos primeiro para obter análises personalizadas.
        </div>}

        {!settings.anthropicApiKey&&<div style={{background:C.rL,border:`1.5px solid ${C.rred}44`,borderRadius:14,padding:"13px 14px",marginBottom:16}}>
          <p style={{fontSize:13,fontWeight:800,color:C.rred,marginBottom:4}}>🔑 Chave API não configurada</p>
          <p style={{fontSize:12,color:C.rred,lineHeight:1.6,marginBottom:10,opacity:.9}}>Para usar a IA, você precisa de uma chave da Anthropic. É gratuito para começar.</p>
          <button onClick={()=>nav("settings")}style={{background:"#B3261E",border:"none",borderRadius:10,padding:"9px 16px",fontSize:13,fontWeight:700,color:"#fff",cursor:"pointer",fontFamily:"inherit",width:"100%"}}>⚙️ Configurar agora</button>
        </div>}

        {active.length>0&&settings.anthropicApiKey&&<div style={{background:C.gL,border:`1.5px solid ${C.gB}`,borderRadius:14,padding:"12px 14px",marginBottom:16}}>
          <p style={{fontSize:12,fontWeight:700,color:C.green,marginBottom:4}}>✅ {active.length} produtos carregados</p>
          <p style={{fontSize:12,color:C.green,opacity:.9}}>Margem média: {(active.reduce((s,p)=>s+p.margemReal,0)/active.length).toFixed(1)}% · Pronto para análise</p>
        </div>}

        {/* Sugestões */}
        <p style={{fontSize:11,fontWeight:800,color:C.gray,textTransform:"uppercase",letterSpacing:1.2,marginBottom:12}}>Sugestões de perguntas</p>
        {SUGESTOES.map((s,i)=>{
          const disabled=active.length===0||!settings.anthropicApiKey;
          return<button key={i}onClick={()=>!disabled&&enviar(s)}disabled={disabled}style={{width:"100%",background:C.white,border:`1.5px solid ${C.border}`,borderRadius:14,padding:"13px 16px",marginBottom:8,textAlign:"left",cursor:disabled?"not-allowed":"pointer",fontFamily:"inherit",fontSize:14,color:C.dark,fontWeight:500,display:"flex",alignItems:"center",gap:10,opacity:disabled?.4:1}}>
            <span style={{fontSize:18}}>💬</span>{s}
          </button>;
        })}
      </div>}

      {/* Chat messages */}
      {messages.map((m)=>(
        <div key={m.id}className="au"style={{display:"flex",justifyContent:m.role==="user"?"flex-end":"flex-start",marginBottom:12}}>
          {m.role==="assistant"&&<div style={{width:32,height:32,borderRadius:10,background:"linear-gradient(135deg,#1E293B,#0F172A)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,flexShrink:0,marginRight:8,alignSelf:"flex-end"}}>🤖</div>}
          <div style={{
            maxWidth:"82%",
            background:m.role==="user"?"linear-gradient(135deg,#B3261E,#8B1A14)":C.white,
            color:m.role==="user"?"#fff":C.dark,
            borderRadius:m.role==="user"?"18px 18px 4px 18px":"18px 18px 18px 4px",
            padding:"12px 16px",
            fontSize:14,lineHeight:1.65,fontWeight:m.role==="user"?600:400,
            boxShadow:"0 2px 12px rgba(0,0,0,.08)",
            border:m.role==="assistant"?`1px solid ${C.border}`:"none",
            whiteSpace:"pre-wrap",wordBreak:"break-word"
          }}>{m.content}</div>
          {m.role==="user"&&<div style={{width:32,height:32,borderRadius:10,background:"linear-gradient(135deg,#B3261E,#8B1A14)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,flexShrink:0,marginLeft:8,alignSelf:"flex-end"}}>👤</div>}
        </div>
      ))}

      {loading&&<div className="au"style={{display:"flex",gap:12,marginBottom:12}}>
        <div style={{width:32,height:32,borderRadius:10,background:"linear-gradient(135deg,#1E293B,#0F172A)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,flexShrink:0}}>🤖</div>
        <div style={{background:C.white,borderRadius:"18px 18px 18px 4px",padding:"14px 18px",border:`1px solid ${C.border}`,boxShadow:"0 2px 12px rgba(0,0,0,.08)"}}>
          <div style={{display:"flex",gap:6,alignItems:"center"}}>
            {[0,1,2].map(i=><div key={i}style={{width:8,height:8,borderRadius:"50%",background:C.gray,animation:`fadeIn .6s ${i*.2}s infinite alternate`}}/>)}
            <span style={{fontSize:12,color:C.gray,marginLeft:4}}>Analisando seu negócio...</span>
          </div>
        </div>
      </div>}
      <div ref={bottomRef}style={{height:8}}/>
    </div>

    {/* Input */}
    <div style={{background:C.white,borderTop:`1px solid ${C.border}`,padding:"12px 14px",paddingBottom:"calc(12px + env(safe-area-inset-bottom,0px))"}}>
      {!isEmpty&&SUGESTOES.slice(0,3).map((s,i)=>(
        <button key={i}onClick={()=>enviar(s)}disabled={loading}style={{background:C.lgray,border:"none",borderRadius:20,padding:"5px 12px",fontSize:12,fontWeight:600,color:C.dark,cursor:"pointer",fontFamily:"inherit",marginBottom:8,marginRight:6,whiteSpace:"nowrap"}}>{s}</button>
      ))}
      <div style={{display:"flex",gap:10,alignItems:"flex-end"}}>
        <textarea
          ref={inputRef}
          value={input}
          onChange={e=>setInput(e.target.value)}
          onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();enviar();}}}
          placeholder={active.length===0?"Cadastre produtos para usar a IA...":"Pergunte sobre seu negócio..."}
          disabled={loading||active.length===0}
          rows={1}
          style={{flex:1,border:`1.5px solid ${C.border}`,borderRadius:14,padding:"11px 14px",fontSize:14,fontFamily:"inherit",resize:"none",outline:"none",background:C.lgray,color:C.dark,maxHeight:96,lineHeight:1.5}}
          onFocus={e=>e.target.style.borderColor="#B3261E"}
          onBlur={e=>e.target.style.borderColor=C.border}
        />
        <button onClick={()=>enviar()}disabled={!input.trim()||loading||active.length===0}style={{background:(!input.trim()||loading||active.length===0)?"#9CA3AF":"#B3261E",border:"none",borderRadius:14,padding:"12px 16px",cursor:"pointer",color:"#fff",fontSize:16,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,transition:"background .15s"}}>
          {loading?"⏳":"➤"}
        </button>
      </div>
    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  💰 VENDAS — Controle de Vendas Diário                                    */
/* ══════════════════════════════════════════════════════════════════════════ */
function VendasScreen({products,sales,goals,onAddSale,onDeleteSale,nav}){
  const C=useC();
  const active=products.filter(p=>!p.arquivado);
  const today=new Date().toISOString().slice(0,10);
  const [selectedDate,setSelectedDate]=useState(today);
  const [tab,setTab]=useState(0); // 0=registrar 1=historico
  const [items,setItems]=useState([]); // [{productId,nome,qtd,precoVenda,lucroUnit}]
  const [searchQ,setSearchQ]=useState("");
  const [confirmId,setConfirmId]=useState(null);

  const filteredProducts=active.filter(p=>p.nome.toLowerCase().includes(searchQ.toLowerCase()));

  const totalReceita=items.reduce((s,i)=>s+i.precoVenda*i.qtd,0);
  const totalLucro=items.reduce((s,i)=>s+i.lucroUnit*i.qtd,0);
  const totalCusto=items.reduce((s,i)=>s+i.custoTotal*i.qtd,0);
  const totalItens=items.reduce((s,i)=>s+i.qtd,0);

  function addItem(p){
    setItems(prev=>{
      const ex=prev.find(x=>x.productId===p.id);
      if(ex)return prev.map(x=>x.productId===p.id?{...x,qtd:x.qtd+1}:x);
      return[...prev,{productId:p.id,nome:p.nome,categoria:p.categoria,precoVenda:p.precoArredondado||p.precoIdeal,lucroUnit:p.lucroLiquido,custoTotal:p.custoTotal,qtd:1}];
    });
    setSearchQ("");
  }
  function removeItem(id){setItems(prev=>prev.filter(x=>x.productId!==id));}
  function changeQtd(id,delta){
    setItems(prev=>prev.map(x=>x.productId===id?{...x,qtd:Math.max(1,x.qtd+delta)}:x).filter(x=>x.qtd>0));
  }
  function changePreco(id,v){setItems(prev=>prev.map(x=>x.productId===id?{...x,precoVenda:+v||x.precoVenda}:x));}

  function salvar(){
    if(items.length===0)return;
    const sale={id:uid(),date:selectedDate,items:[...items],totalReceita,totalLucro,totalCusto,totalItens,createdAt:now()};
    onAddSale(sale);
    setItems([]);
  }

  // Sales grouped by date for history
  const byDate={};
  (sales||[]).forEach(s=>{if(!byDate[s.date])byDate[s.date]=[];byDate[s.date].push(s);});
  const sortedDates=Object.keys(byDate).sort((a,b)=>b.localeCompare(a));

  // Monthly totals
  const thisMonth=new Date().toISOString().slice(0,7);
  const monthSales=(sales||[]).filter(s=>s.date&&s.date.startsWith(thisMonth));
  const metaReceita=goals?.metaReceita?+goals.metaReceita:0;
  const monthReceita=monthSales.reduce((s,sl)=>s+(sl.totalReceita||0),0);
  const monthLucro=monthSales.reduce((s,sl)=>s+(sl.totalLucro||0),0);
  const metaProgress=metaReceita>0?Math.min(100,(monthReceita/metaReceita)*100):0;

  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title="💰 Controle de Vendas"onBack={()=>nav("more")}sub="Registre o que vendeu hoje"/>

    {/* Monthly summary strip */}
    <div style={{background:"linear-gradient(135deg,#15803D,#16A34A)",padding:"14px 16px 18px",color:"#fff"}}>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:metaReceita>0?10:0}}>
        {[["Receita mês",fmt(monthReceita),"💵"],["Lucro mês",fmt(monthLucro),"💚"],["Pedidos",monthSales.reduce((s,sl)=>s+(sl.totalItens||0),0)+"","📦"]].map(([l,v,e])=>(
          <div key={l}style={{textAlign:"center"}}>
            <p style={{fontSize:18}}>{ e}</p>
            <p style={{fontFamily:"'Syne',sans-serif",fontSize:14,fontWeight:900,lineHeight:1.1}}>{v}</p>
            <p style={{fontSize:10,opacity:.8}}>{l}</p>
          </div>
        ))}
      </div>
      {metaReceita>0&&<>
        <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
          <span style={{fontSize:11,opacity:.9}}>Meta: {fmt(metaReceita)}</span>
          <span style={{fontSize:11,fontWeight:700}}>{metaProgress.toFixed(0)}%</span>
        </div>
        <div style={{background:"rgba(255,255,255,.25)",borderRadius:6,height:6,overflow:"hidden"}}>
          <div style={{width:metaProgress+"%",height:"100%",background:"#fff",borderRadius:6,transition:"width .8s ease"}}/>
        </div>
      </>}
    </div>

    {/* Tabs */}
    <div style={{display:"flex",background:C.white,borderBottom:`1px solid ${C.border}`}}>
      {["Registrar","Histórico"].map((t,i)=>(
        <button key={t}onClick={()=>setTab(i)}style={{flex:1,border:"none",borderBottom:`3px solid ${tab===i?"#B3261E":"transparent"}`,background:"transparent",padding:"13px",fontSize:14,fontWeight:700,cursor:"pointer",color:tab===i?"#B3261E":C.gray,fontFamily:"inherit",transition:"all .2s"}}>{t}</button>
      ))}
    </div>

    {tab===0&&<div style={{padding:14}}>
      {/* Date selector */}
      <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:14}}>
        <label style={{fontSize:12,fontWeight:700,color:C.mid,textTransform:"uppercase",letterSpacing:.3}}>Data:</label>
        <input type="date"value={selectedDate}onChange={e=>setSelectedDate(e.target.value)}max={today}style={{border:`1.5px solid ${C.border}`,borderRadius:10,padding:"8px 12px",fontSize:14,fontFamily:"'DM Mono',monospace",color:C.dark,background:C.lgray,outline:"none",flex:1}}/>
        <button onClick={()=>setSelectedDate(today)}style={{background:C.redL,border:"none",borderRadius:10,padding:"8px 12px",fontSize:12,fontWeight:700,color:"#B3261E",cursor:"pointer",fontFamily:"inherit",whiteSpace:"nowrap"}}>Hoje</button>
      </div>

      {/* Product search */}
      <Card style={{marginBottom:12,padding:"12px 14px"}}>
        <p style={{fontSize:12,fontWeight:800,color:C.gray,textTransform:"uppercase",letterSpacing:.8,marginBottom:8}}>Adicionar produto</p>
        <div style={{display:"flex",alignItems:"center",background:C.lgray,borderRadius:12,padding:"0 12px",marginBottom:10,border:`1.5px solid ${C.border}`}}>
          <Search size={15}color={C.gray}style={{flexShrink:0}}/>
          <input value={searchQ}onChange={e=>setSearchQ(e.target.value)}placeholder="Buscar produto..."style={{flex:1,border:"none",background:"transparent",padding:"10px 10px",fontSize:14,color:C.dark,outline:"none",fontFamily:"inherit"}}/>
        </div>
        {searchQ&&filteredProducts.slice(0,6).map(p=>(
          <div key={p.id}onClick={()=>addItem(p)}style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"9px 10px",borderRadius:10,marginBottom:4,background:C.lgray,cursor:"pointer"}}>
            <div>
              <p style={{fontSize:13,fontWeight:700,color:C.dark}}>{p.nome}</p>
              <p style={{fontSize:11,color:C.gray}}>{p.categoria} · Lucro: {fmt(p.lucroLiquido)}</p>
            </div>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <span style={{fontFamily:"'DM Mono',monospace",fontSize:13,fontWeight:700,color:"#B3261E"}}>{fmt(p.precoArredondado||p.precoIdeal)}</span>
              <div style={{background:"#B3261E",borderRadius:8,width:28,height:28,display:"flex",alignItems:"center",justifyContent:"center"}}><Plus size={16}color="#fff"/></div>
            </div>
          </div>
        ))}
        {!searchQ&&active.length>0&&<p style={{fontSize:12,color:C.gray,textAlign:"center",padding:"6px 0"}}>Digite para buscar · {active.length} produtos disponíveis</p>}
        {active.length===0&&<p style={{fontSize:13,color:C.gray,textAlign:"center",padding:"8px 0"}}>Cadastre produtos primeiro para registrar vendas.</p>}
      </Card>

      {/* Cart */}
      {items.length>0&&<>
        <SectionLabel>Itens da venda</SectionLabel>
        {items.map(item=>(
          <Card key={item.productId}style={{marginBottom:8,padding:"12px 14px"}}>
            <div style={{display:"flex",alignItems:"center",gap:10}}>
              <div style={{flex:1,minWidth:0}}>
                <p style={{fontSize:14,fontWeight:700,color:C.dark,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{item.nome}</p>
                <div style={{display:"flex",gap:8,marginTop:3,alignItems:"center"}}>
                  <span style={{fontSize:11,color:C.gray}}>Preço:</span>
                  <input type="number"value={item.precoVenda}onChange={e=>changePreco(item.productId,e.target.value)}style={{width:72,border:`1px solid ${C.border}`,borderRadius:7,padding:"3px 7px",fontSize:12,fontFamily:"'DM Mono',monospace",color:C.dark,background:C.lgray,outline:"none"}}/>
                  <span style={{fontSize:11,color:C.green,fontWeight:600}}>Lucro: {fmt(item.lucroUnit)}</span>
                </div>
              </div>
              <div style={{display:"flex",alignItems:"center",gap:8,flexShrink:0}}>
                <button onClick={()=>changeQtd(item.productId,-1)}style={{width:30,height:30,borderRadius:8,border:`1.5px solid ${C.border}`,background:C.lgray,cursor:"pointer",fontSize:16,display:"flex",alignItems:"center",justifyContent:"center",color:C.dark}}>−</button>
                <span style={{fontFamily:"'Syne',sans-serif",fontSize:18,fontWeight:900,color:C.dark,minWidth:24,textAlign:"center"}}>{item.qtd}</span>
                <button onClick={()=>changeQtd(item.productId,1)}style={{width:30,height:30,borderRadius:8,border:"none",background:"#B3261E",cursor:"pointer",fontSize:16,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff"}}><Plus size={14}/></button>
                <button onClick={()=>removeItem(item.productId)}style={{width:30,height:30,borderRadius:8,border:"none",background:C.rL,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}><Trash2 size={14}color={C.rred}/></button>
              </div>
            </div>
          </Card>
        ))}

        {/* Totals */}
        <div style={{background:"linear-gradient(135deg,#B3261E,#8B1A14)",borderRadius:18,padding:"18px 20px",margin:"12px 0",color:"#fff"}}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:10}}>
            <div><p style={{fontSize:11,opacity:.8,marginBottom:3}}>RECEITA TOTAL</p><p style={{fontFamily:"'Syne',sans-serif",fontSize:28,fontWeight:900,letterSpacing:-1}}>{fmt(totalReceita)}</p></div>
            <div><p style={{fontSize:11,opacity:.8,marginBottom:3}}>LUCRO LÍQUIDO</p><p style={{fontFamily:"'Syne',sans-serif",fontSize:28,fontWeight:900,letterSpacing:-1,color:"#86EFAC"}}>{fmt(totalLucro)}</p></div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8,paddingTop:10,borderTop:"1px solid rgba(255,255,255,.2)"}}>
            {[["Itens",totalItens],["Custo",fmt(totalCusto)],["Margem",totalReceita>0?(totalLucro/totalReceita*100).toFixed(0)+"%":"—"]].map(([l,v])=>(
              <div key={l}style={{textAlign:"center"}}><p style={{fontSize:10,opacity:.7,marginBottom:2}}>{l}</p><p style={{fontSize:13,fontWeight:700}}>{v}</p></div>
            ))}
          </div>
        </div>
        <Btn onClick={salvar}icon={<Save size={16}/>}style={{fontSize:15}}>Salvar venda do dia</Btn>
      </>}

      {items.length===0&&active.length>0&&<div style={{textAlign:"center",padding:"32px 20px"}}>
        <p style={{fontSize:48,marginBottom:10}}>🛍️</p>
        <p style={{fontSize:15,fontWeight:700,color:C.dark,marginBottom:6}}>Nenhum item adicionado</p>
        <p style={{fontSize:13,color:C.gray}}>Busque um produto acima para registrar a venda.</p>
      </div>}
    </div>}

    {tab===1&&<div style={{padding:14}}>
      {sortedDates.length===0&&<Empty emoji="📭"title="Nenhuma venda registrada"sub="Registre sua primeira venda na aba acima."/>}
      {sortedDates.map(date=>{
        const daySales=byDate[date];
        const dayReceita=daySales.reduce((s,sl)=>s+(sl.totalReceita||0),0);
        const dayLucro=daySales.reduce((s,sl)=>s+(sl.totalLucro||0),0);
        const [yyyy,mm,dd]=date.split("-");
        const dateLabel=`${dd}/${mm}/${yyyy}`;
        return<div key={date}style={{marginBottom:14}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
            <span style={{fontSize:12,fontWeight:800,color:C.gray,textTransform:"uppercase",letterSpacing:.8}}>{dateLabel}</span>
            <span style={{fontSize:12,fontWeight:700,color:C.green}}>{fmt(dayLucro)} de lucro</span>
          </div>
          {daySales.map(sale=>(
            <Card key={sale.id}style={{marginBottom:8,padding:"12px 14px"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                <div style={{flex:1}}>
                  <div style={{display:"flex",gap:6,marginBottom:6,flexWrap:"wrap"}}>
                    {sale.items?.slice(0,3).map((it,i)=><span key={i}style={{background:C.lgray,borderRadius:8,padding:"2px 9px",fontSize:12,fontWeight:600,color:C.dark}}>{it.nome} ×{it.qtd}</span>)}
                    {(sale.items?.length||0)>3&&<span style={{background:C.lgray,borderRadius:8,padding:"2px 9px",fontSize:12,color:C.gray}}>+{sale.items.length-3} mais</span>}
                  </div>
                  <div style={{display:"flex",gap:12}}>
                    <span style={{fontSize:13,fontFamily:"'DM Mono',monospace",fontWeight:700,color:"#B3261E"}}>{fmt(sale.totalReceita)}</span>
                    <span style={{fontSize:13,fontWeight:700,color:C.green}}>{fmt(sale.totalLucro)} lucro</span>
                    <span style={{fontSize:12,color:C.gray}}>{sale.totalItens} item{sale.totalItens!==1?"s":""}</span>
                  </div>
                </div>
                {confirmId===sale.id
                  ?<div style={{display:"flex",gap:6}}>
                      <button onClick={()=>{onDeleteSale(sale.id);setConfirmId(null);}}style={{background:C.rL,border:"none",borderRadius:8,padding:"5px 10px",fontSize:11,fontWeight:700,color:C.rred,cursor:"pointer",fontFamily:"inherit"}}>Confirmar</button>
                      <button onClick={()=>setConfirmId(null)}style={{background:C.lgray,border:"none",borderRadius:8,padding:"5px 10px",fontSize:11,fontWeight:700,color:C.gray,cursor:"pointer",fontFamily:"inherit"}}>Cancelar</button>
                    </div>
                  :<button onClick={()=>setConfirmId(sale.id)}style={{background:"none",border:"none",padding:"4px",cursor:"pointer"}}><Trash2 size={16}color={C.gray}/></button>
                }
              </div>
            </Card>
          ))}
          <div style={{display:"flex",justifyContent:"space-between",background:C.lgray,borderRadius:10,padding:"8px 12px"}}>
            <span style={{fontSize:12,color:C.gray,fontWeight:600}}>Total do dia</span>
            <div style={{display:"flex",gap:12}}>
              <span style={{fontFamily:"'DM Mono',monospace",fontSize:12,fontWeight:700,color:"#B3261E"}}>{fmt(dayReceita)}</span>
              <span style={{fontSize:12,fontWeight:700,color:C.green}}>{fmt(dayLucro)}</span>
            </div>
          </div>
        </div>;
      })}
    </div>}
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  📣 ANÚNCIO — Calculadora de Anúncio iFood                                */
/* ══════════════════════════════════════════════════════════════════════════ */
function AnuncioScreen({products,settings,nav}){
  const C=useC();
  const active=products.filter(p=>!p.arquivado&&p.lucroLiquido>0);
  const [selectedId,setSelectedId]=useState(active[0]?.id||"");
  const [custoAnuncio,setCustoAnuncio]=useState("50");
  const [diasAnuncio,setDiasAnuncio]=useState("7");
  const [extraPorDia,setExtraPorDia]=useState("5");
  const [aumentoPercent,setAumentoPercent]=useState("20");

  const product=active.find(p=>p.id===selectedId)||active[0];
  const custo=+custoAnuncio||0;
  const dias=+diasAnuncio||7;
  const extra=+extraPorDia||0;
  const aumento=+aumentoPercent||0;

  const lucroUnit=product?.lucroLiquido||0;
  const precoUnit=product?.precoArredondado||product?.precoIdeal||0;

  // Scenario 1: More units sold
  const totalExtra=extra*dias;
  const lucroExtra=totalExtra*lucroUnit;
  const roi1=custo>0?((lucroExtra-custo)/custo)*100:0;
  const breakEvenQtd=custo>0&&lucroUnit>0?Math.ceil(custo/lucroUnit):0;
  const breakEvenDia=dias>0?Math.ceil(breakEvenQtd/dias):0;
  const rentavel1=lucroExtra>custo;

  // Scenario 2: Higher visibility → price increase
  const novoPreco=precoUnit*(1+aumento/100);
  const taxaOp=((+settings.taxaPlataformaPadrao||12)+(+settings.taxaPagamentoPadrao||3.5))/100;
  const novoLucroUnit=novoPreco-(novoPreco*taxaOp)-(product?.custoTotal||0);
  const ganhoExtra=novoLucroUnit-lucroUnit;
  const roi2=custo>0&&extra>0&&dias>0?((ganhoExtra*extra*dias-custo)/custo)*100:0;

  const ROIColor=(r)=>r>=50?C.green:r>=0?C.yellow:C.rred;
  const ROILabel=(r)=>r>=100?"🔥 Excelente ROI":r>=50?"✅ Vale a pena":r>=0?"⚡ Empatado":r>=-30?"⚠️ Arriscado":"❌ Não recomendado";

  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title="📣 Anúncio iFood"sub="Descubra se vale a pena antes de pagar"onBack={()=>nav("more")}/>
    <div style={{padding:14}}>
      {active.length===0&&<Empty emoji="📦"title="Nenhum produto cadastrado"sub="Cadastre produtos para simular o retorno de um anúncio."/>}
      {active.length>0&&<>
        {/* Product picker */}
        <Card style={{marginBottom:12,padding:"12px 14px"}}>
          <p style={{fontSize:12,fontWeight:800,color:C.gray,textTransform:"uppercase",letterSpacing:.8,marginBottom:8}}>Produto a anunciar</p>
          <select value={selectedId}onChange={e=>setSelectedId(e.target.value)}style={{width:"100%",border:`1.5px solid ${C.border}`,borderRadius:11,padding:"10px 12px",fontSize:14,color:C.dark,background:C.lgray,fontFamily:"inherit",outline:"none",cursor:"pointer"}}>
            {active.map(p=><option key={p.id}value={p.id}>{p.nome} · {fmt(p.precoArredondado||p.precoIdeal)} · Lucro {fmt(p.lucroLiquido)}</option>)}
          </select>
          {product&&<div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8,marginTop:10}}>
            {[["Preço",fmt(product.precoArredondado||product.precoIdeal),"#B3261E"],["Custo",fmt(product.custoTotal),C.gray],["Lucro/un",fmt(product.lucroLiquido),C.green]].map(([l,v,fg])=>(
              <div key={l}style={{background:C.lgray,borderRadius:9,padding:"8px 6px",textAlign:"center"}}><p style={{fontSize:9,color:C.gray,fontWeight:700,textTransform:"uppercase",marginBottom:2}}>{l}</p><p style={{fontFamily:"'DM Mono',monospace",fontSize:12,fontWeight:700,color:fg}}>{v}</p></div>
            ))}
          </div>}
        </Card>

        {/* Inputs */}
        <Card style={{marginBottom:12}}>
          <SectionLabel>Parâmetros do anúncio</SectionLabel>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
            <Field label="Custo do anúncio"prefix="R$"placeholder="50"value={custoAnuncio}onChange={setCustoAnuncio}/>
            <Field label="Dias do anúncio"suffix="dias"placeholder="7"value={diasAnuncio}onChange={setDiasAnuncio}/>
          </div>
          <SectionLabel>Estimativa de resultado</SectionLabel>
          <Field label="Vendas extras por dia"suffix="un/dia"placeholder="5"value={extraPorDia}onChange={setExtraPorDia}note="por causa do anúncio"/>
          <Field label="Aumento médio no preço"suffix="%"placeholder="20"value={aumentoPercent}onChange={setAumentoPercent}note="visibilidade premium"/>
        </Card>

        {/* Result Cards */}
        <SectionLabel>Cenário 1 — mais pedidos</SectionLabel>
        <Card style={{marginBottom:12,border:`2px solid ${rentavel1?C.green:C.rred}30`}}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:12}}>
            <div style={{background:C.lgray,borderRadius:10,padding:"12px",textAlign:"center"}}>
              <p style={{fontSize:10,color:C.gray,fontWeight:700,marginBottom:4}}>VENDAS EXTRAS</p>
              <p style={{fontFamily:"'Syne',sans-serif",fontSize:24,fontWeight:900,color:C.dark}}>{totalExtra}</p>
              <p style={{fontSize:11,color:C.gray}}>unidades em {dias} dias</p>
            </div>
            <div style={{background:rentavel1?C.gL:C.rL,borderRadius:10,padding:"12px",textAlign:"center",border:`1.5px solid ${rentavel1?C.gB:C.rred}44`}}>
              <p style={{fontSize:10,color:rentavel1?C.green:C.rred,fontWeight:700,marginBottom:4}}>ROI</p>
              <p style={{fontFamily:"'Syne',sans-serif",fontSize:24,fontWeight:900,color:rentavel1?C.green:C.rred}}>{roi1.toFixed(0)}%</p>
              <p style={{fontSize:11,color:rentavel1?C.green:C.rred,fontWeight:600}}>{ROILabel(roi1)}</p>
            </div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8}}>
            {[["Investimento",fmt(custo),C.gray],["Lucro extra",fmt(lucroExtra),C.green],["Saldo",fmt(lucroExtra-custo),lucroExtra-custo>=0?C.green:C.rred]].map(([l,v,fg])=>(
              <div key={l}style={{background:C.lgray,borderRadius:9,padding:"8px 6px",textAlign:"center"}}><p style={{fontSize:9,color:C.gray,fontWeight:700,textTransform:"uppercase",marginBottom:2}}>{l}</p><p style={{fontFamily:"'DM Mono',monospace",fontSize:12,fontWeight:700,color:fg}}>{v}</p></div>
            ))}
          </div>
          {breakEvenQtd>0&&<div style={{marginTop:10,background:C.lgray,borderRadius:10,padding:"10px 12px",textAlign:"center"}}>
            <p style={{fontSize:13,color:C.mid,fontWeight:600}}>Ponto de equilíbrio: <strong style={{color:C.dark}}>{breakEvenQtd} vendas</strong> ({breakEvenDia}/dia)</p>
          </div>}
        </Card>

        <SectionLabel>Cenário 2 — preço maior</SectionLabel>
        <Card style={{marginBottom:14}}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:10}}>
            <div style={{background:C.lgray,borderRadius:10,padding:"12px",textAlign:"center"}}>
              <p style={{fontSize:10,color:C.gray,fontWeight:700,marginBottom:4}}>NOVO PREÇO</p>
              <p style={{fontFamily:"'Syne',sans-serif",fontSize:22,fontWeight:900,color:"#B3261E"}}>{fmt(novoPreco)}</p>
              <p style={{fontSize:11,color:C.gray}}>+{aumento}% sobre atual</p>
            </div>
            <div style={{background:novoLucroUnit>lucroUnit?C.gL:C.rL,borderRadius:10,padding:"12px",textAlign:"center"}}>
              <p style={{fontSize:10,color:novoLucroUnit>lucroUnit?C.green:C.rred,fontWeight:700,marginBottom:4}}>NOVO LUCRO/UN</p>
              <p style={{fontFamily:"'Syne',sans-serif",fontSize:22,fontWeight:900,color:novoLucroUnit>lucroUnit?C.green:C.rred}}>{fmt(novoLucroUnit)}</p>
              <p style={{fontSize:11,color:novoLucroUnit>lucroUnit?C.green:C.rred,fontWeight:600}}>+{fmt(ganhoExtra)}/un</p>
            </div>
          </div>
          <div style={{background:C.lgray,borderRadius:10,padding:"10px 12px",textAlign:"center"}}>
            <p style={{fontSize:13,color:C.mid,fontWeight:600}}>Com {extra} vendas/dia em {dias} dias: ROI <strong style={{color:ROIColor(roi2)}}>{roi2.toFixed(0)}%</strong> — {ROILabel(roi2)}</p>
          </div>
        </Card>

        {/* Recommendation */}
        <Card style={{background:"linear-gradient(135deg,#1E293B,#0F172A)",border:"none"}}>
          <p style={{fontSize:12,fontWeight:800,color:"#94A3B8",textTransform:"uppercase",letterSpacing:.8,marginBottom:8}}>💡 Recomendação</p>
          <p style={{fontSize:14,color:"#F1F5F9",lineHeight:1.7}}>
            {rentavel1
              ?`Anunciar vale a pena se você conseguir pelo menos ${breakEvenDia} vendas extras por dia. Com ${extra} vendas/dia, seu retorno seria de ${roi1.toFixed(0)}% sobre o investimento.`
              :`Com ${extra} vendas extras por dia, o anúncio não cobre seu investimento de ${fmt(custo)}. Tente aumentar a estimativa de vendas ou reduzir o custo do anúncio.`}
          </p>
        </Card>
      </>}
    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  🛒 LISTA DE COMPRAS — Ingredientes das Fichas Técnicas                   */
/* ══════════════════════════════════════════════════════════════════════════ */
function ListaComprasScreen({products,recipes,nav}){
  const C=useC();
  const [quantities,setQuantities]=useState({}); // {productId: qtd}
  const [checked,setChecked]=useState({});

  const productsWithRecipe=products.filter(p=>!p.arquivado&&p.recipeId&&recipes.find(r=>r.id===p.recipeId));

  function setQty(id,v){setQuantities(q=>({...q,[id]:Math.max(0,+v||0)}));}

  // Build shopping list
  const ingredMap={};
  productsWithRecipe.forEach(p=>{
    const qty=quantities[p.id]||0;
    if(qty===0)return;
    const recipe=recipes.find(r=>r.id===p.recipeId);
    if(!recipe?.ingredientes)return;
    recipe.ingredientes.forEach(ing=>{
      const key=ing.nome.toLowerCase().trim();
      if(!ingredMap[key])ingredMap[key]={nome:ing.nome,totalQty:0,unit:ing.unidade||"",custoUnit:ing.custoPorUnidade||0,totalCusto:0};
      const neededPerUnit=ing.quantidade||0;
      ingredMap[key].totalQty+=(neededPerUnit*qty);
      ingredMap[key].totalCusto+=(ing.custoPorUnidade||0)*(neededPerUnit*qty);
    });
  });
  const ingredList=Object.values(ingredMap).sort((a,b)=>a.nome.localeCompare(b.nome));
  const totalCustoCompra=ingredList.reduce((s,i)=>s+i.totalCusto,0);
  const totalChecked=ingredList.filter(i=>checked[i.nome.toLowerCase().trim()]).length;

  function toggleCheck(key){setChecked(c=>({...c,[key]:!c[key]}));}

  function exportar(){
    const lines=["🛒 LISTA DE COMPRAS — Rafa Lucro Delivery","",""];
    productsWithRecipe.filter(p=>quantities[p.id]>0).forEach(p=>{
      lines.push(`▪ ${p.nome}: ${quantities[p.id]} un`);
    });
    lines.push("","─────────────────────────","INGREDIENTES:","");
    ingredList.forEach(i=>{lines.push(`□ ${i.nome}: ${i.totalQty.toFixed(2)} ${i.unit} — ${fmt(i.totalCusto)}`);});
    lines.push("","─────────────────────────",`CUSTO TOTAL: ${fmt(totalCustoCompra)}`,"","_Gerado pelo Rafa Lucro Delivery_");
    navigator.clipboard?.writeText(lines.join("\n")).catch(()=>{});
    shareFile(lines.join("\n"),`lista-compras-${new Date().toISOString().slice(0,10)}.txt`,"text/plain","Lista de Compras");
  }

  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title="🛒 Lista de Compras"sub="Baseada nas suas fichas técnicas"onBack={()=>nav("more")}/>
    <div style={{padding:14}}>
      {recipes.length===0&&<Empty emoji="📋"title="Nenhuma ficha técnica"sub="Cadastre fichas técnicas em Mais → Fichas Técnicas para usar este recurso."action="Criar ficha"onAction={()=>nav("recipes")}/>}
      {recipes.length>0&&productsWithRecipe.length===0&&<Empty emoji="🔗"title="Nenhum produto com ficha"sub="Vincule uma ficha técnica a um produto ao calcular para usar este recurso."/>}

      {productsWithRecipe.length>0&&<>
        <Card style={{marginBottom:12}}>
          <SectionLabel>Quantas unidades vai produzir?</SectionLabel>
          {productsWithRecipe.map(p=>(
            <div key={p.id}style={{display:"flex",alignItems:"center",gap:12,marginBottom:10}}>
              <div style={{flex:1,minWidth:0}}>
                <p style={{fontSize:14,fontWeight:700,color:C.dark,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{p.nome}</p>
                <p style={{fontSize:11,color:C.gray}}>{recipes.find(r=>r.id===p.recipeId)?.nome||"ficha"}</p>
              </div>
              <div style={{display:"flex",alignItems:"center",gap:6,flexShrink:0}}>
                <button onClick={()=>setQty(p.id,(quantities[p.id]||0)-1)}style={{width:30,height:30,borderRadius:8,border:`1.5px solid ${C.border}`,background:C.lgray,cursor:"pointer",fontSize:16,display:"flex",alignItems:"center",justifyContent:"center",color:C.dark}}>−</button>
                <input type="number"value={quantities[p.id]||""}onChange={e=>setQty(p.id,e.target.value)}placeholder="0"style={{width:52,textAlign:"center",border:`1.5px solid ${C.border}`,borderRadius:9,padding:"6px",fontSize:14,fontFamily:"'DM Mono',monospace",color:C.dark,background:C.lgray,outline:"none"}}/>
                <button onClick={()=>setQty(p.id,(quantities[p.id]||0)+1)}style={{width:30,height:30,borderRadius:8,border:"none",background:"#B3261E",cursor:"pointer",fontSize:16,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff"}}><Plus size={14}/></button>
              </div>
            </div>
          ))}
          {[10,20,50,100].map(v=>(
            <button key={v}onClick={()=>productsWithRecipe.forEach(p=>setQty(p.id,v))}style={{background:C.lgray,border:"none",borderRadius:8,padding:"6px 12px",fontSize:12,fontWeight:600,color:C.dark,cursor:"pointer",fontFamily:"inherit",marginRight:6,marginTop:4}}>{v} de cada</button>
          ))}
        </Card>

        {ingredList.length>0&&<>
          {/* Summary */}
          <div style={{background:"linear-gradient(135deg,#16A34A,#15803D)",borderRadius:16,padding:"16px 18px",marginBottom:12,color:"#fff",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <div>
              <p style={{fontSize:11,opacity:.8,marginBottom:3}}>CUSTO TOTAL DA COMPRA</p>
              <p style={{fontFamily:"'Syne',sans-serif",fontSize:32,fontWeight:900,letterSpacing:-1}}>{fmt(totalCustoCompra)}</p>
            </div>
            <div style={{textAlign:"right"}}>
              <p style={{fontSize:11,opacity:.8,marginBottom:3}}>ITENS</p>
              <p style={{fontSize:24,fontWeight:900}}>{ingredList.length}</p>
              <p style={{fontSize:12,opacity:.8}}>{totalChecked}/{ingredList.length} marcados</p>
            </div>
          </div>

          {/* Ingredient checklist */}
          <SectionLabel>Lista de ingredientes</SectionLabel>
          {ingredList.map(ing=>{
            const key=ing.nome.toLowerCase().trim();
            const isChecked=checked[key];
            return<div key={key}onClick={()=>toggleCheck(key)}style={{display:"flex",alignItems:"center",gap:12,background:isChecked?C.gL:C.white,borderRadius:14,padding:"13px 14px",marginBottom:6,cursor:"pointer",border:`1.5px solid ${isChecked?C.gB:C.border}`,transition:"all .15s"}}>
              <div style={{width:22,height:22,borderRadius:7,border:`2px solid ${isChecked?C.green:C.border}`,background:isChecked?"#22C55E":"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,transition:"all .15s"}}>
                {isChecked&&<span style={{color:"#fff",fontSize:13,fontWeight:900}}>✓</span>}
              </div>
              <div style={{flex:1}}>
                <p style={{fontSize:14,fontWeight:700,color:isChecked?C.green:C.dark,textDecoration:isChecked?"line-through":"none"}}>{ing.nome}</p>
                <p style={{fontSize:12,color:C.gray}}>{ing.totalQty.toFixed(2)} {ing.unit}</p>
              </div>
              <span style={{fontFamily:"'DM Mono',monospace",fontSize:12,fontWeight:700,color:isChecked?C.green:C.gray}}>{fmt(ing.totalCusto)}</span>
            </div>;
          })}

          <div style={{display:"flex",gap:8,marginTop:14}}>
            <Btn variant="secondary"onClick={()=>setChecked({})}style={{fontSize:13}}>Desmarcar tudo</Btn>
            <Btn onClick={exportar}icon={<Download size={15}/>}style={{fontSize:13}}>Exportar lista</Btn>
          </div>
        </>}

        {ingredList.length===0&&Object.values(quantities).some(v=>v>0)&&
          <Empty emoji="🔍"title="Sem ingredientes"sub="As fichas vinculadas não têm ingredientes cadastrados."/>
        }
        {!Object.values(quantities).some(v=>v>0)&&
          <div style={{textAlign:"center",padding:"24px 20px"}}>
            <p style={{fontSize:36,marginBottom:8}}>👆</p>
            <p style={{fontSize:14,color:C.gray}}>Informe as quantidades acima para gerar a lista.</p>
          </div>
        }
      </>}
    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  📈 HISTÓRICO DE PREÇOS — por produto                                     */
/* ══════════════════════════════════════════════════════════════════════════ */
function PriceHistoryChart({productId,priceHistory}){
  const C=useC();
  const data=(priceHistory||[]).filter(h=>h.productId===productId).sort((a,b)=>a.createdAt.localeCompare(b.createdAt)).slice(-12);
  if(data.length<2)return<div style={{textAlign:"center",padding:"16px 0"}}><p style={{fontSize:12,color:C.gray}}>Recalcule o produto para ver o histórico de preços aqui.</p></div>;
  const prices=data.map(d=>d.precoIdeal);
  const margins=data.map(d=>d.margemReal);
  const minP=Math.min(...prices)*0.95;
  const maxP=Math.max(...prices)*1.05;
  const h=80,w=300;
  const xStep=w/(data.length-1);
  const yScale=(v)=>h-(((v-minP)/(maxP-minP))*h);
  const points=data.map((d,i)=>`${i*xStep},${yScale(d.precoIdeal)}`).join(" ");
  const first=data[0],last=data[data.length-1];
  const delta=last.precoIdeal-first.precoIdeal;
  const deltaM=last.margemReal-first.margemReal;
  return<div>
    <div style={{display:"flex",justifyContent:"space-between",marginBottom:10}}>
      <div><p style={{fontSize:11,color:C.gray,fontWeight:700,marginBottom:2}}>PRIMEIRO PREÇO</p><p style={{fontFamily:"'DM Mono',monospace",fontSize:15,fontWeight:700,color:C.dark}}>{fmt(first.precoIdeal)}</p></div>
      <div style={{textAlign:"center"}}><p style={{fontSize:11,color:C.gray,fontWeight:700,marginBottom:2}}>VARIAÇÃO</p><p style={{fontFamily:"'DM Mono',monospace",fontSize:15,fontWeight:700,color:delta>=0?C.green:C.rred}}>{delta>=0?"+":""}{fmt(delta)}</p></div>
      <div style={{textAlign:"right"}}><p style={{fontSize:11,color:C.gray,fontWeight:700,marginBottom:2}}>PREÇO ATUAL</p><p style={{fontFamily:"'DM Mono',monospace",fontSize:15,fontWeight:700,color:"#B3261E"}}>{fmt(last.precoIdeal)}</p></div>
    </div>
    <svg viewBox={`0 0 ${w} ${h+4}`}style={{width:"100%",height:h+4,overflow:"visible"}}>
      <defs><linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#B3261E" stopOpacity=".25"/><stop offset="100%" stopColor="#B3261E" stopOpacity="0"/></linearGradient></defs>
      <polygon points={`0,${h} ${points} ${(data.length-1)*xStep},${h}`}fill="url(#pg)"/>
      <polyline points={points}fill="none"stroke="#B3261E"strokeWidth={2.5}strokeLinejoin="round"strokeLinecap="round"/>
      {data.map((d,i)=><circle key={i}cx={i*xStep}cy={yScale(d.precoIdeal)}r={4}fill="#B3261E"stroke="#fff"strokeWidth={2}/>)}
    </svg>
    <div style={{display:"flex",justifyContent:"space-between",marginTop:6}}>
      <p style={{fontSize:10,color:C.gray}}>{first.date}</p>
      <p style={{fontSize:10,color:delta>=0?C.green:C.rred,fontWeight:700}}>{data.length} cálculos registrados</p>
      <p style={{fontSize:10,color:C.gray}}>{last.date}</p>
    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  🖥️ CARDÁPIO — Modo tela cheia para clientes                              */
/* ══════════════════════════════════════════════════════════════════════════ */
function CardapioScreen({products,settings,nav}){
  const C=useC();
  const active=products.filter(p=>!p.arquivado&&p.precoIdeal>0);
  const [catFilter,setCatFilter]=useState("Todos");
  const [showPrices,setShowPrices]=useState(true);
  const [nomeEstab,setNomeEstab]=useState(settings.nomeEstabelecimento||"");
  const [modoExib,setModoExib]=useState(false);
  useEffect(()=>{if(modoExib){window.__ldBackOverride=()=>setModoExib(false);}else{window.__ldBackOverride=null;}return()=>{window.__ldBackOverride=null;};},[modoExib]);

  const cats=["Todos",...[...new Set(active.map(p=>p.categoria))].sort()];
  const filtered=catFilter==="Todos"?active:active.filter(p=>p.categoria===catFilter);

  // Emoji map by category
  const catEmoji={
    "Esfiha Salgada":"🥙","Esfiha Doce":"🍮","Pizza":"🍕","Hambúrguer":"🍔","Frango":"🍗",
    "Bebida":"🥤","Sobremesa":"🍰","Salada":"🥗","Combo":"🎁","Lanche":"🥪",
    "Açaí":"🍧","Pastel":"🥟","Coxinha":"🍳","Salgado":"🧆","Doce":"🍬",
    "Prato":"🍽️","Massa":"🍝","default":"🍴"
  };
  const getEmoji=(cat)=>catEmoji[cat]||catEmoji.default;

  if(modoExib)return(
    <div style={{background:"#111",minHeight:"100vh",color:"#fff",fontFamily:"'Syne',sans-serif"}}>
      {/* Full screen menu */}
      <div style={{background:"linear-gradient(135deg,#B3261E,#8B1A14)",padding:"28px 20px 22px",textAlign:"center",position:"sticky",top:0,zIndex:50}}>
        {nomeEstab&&<p style={{fontSize:22,fontWeight:900,letterSpacing:-.5,marginBottom:4}}>{nomeEstab}</p>}
        <p style={{fontSize:13,opacity:.8,marginBottom:14}}>Cardápio Digital · Peça pelo iFood</p>
        <div style={{display:"flex",gap:8,overflowX:"auto",justifyContent:"center",flexWrap:"wrap"}}>
          {cats.map(c=>(
            <button key={c}onClick={()=>setCatFilter(c)}style={{background:catFilter===c?"rgba(255,255,255,.95)":"rgba(255,255,255,.18)",border:"none",borderRadius:20,padding:"6px 14px",fontSize:12,fontWeight:700,color:catFilter===c?"#B3261E":"#fff",cursor:"pointer",fontFamily:"inherit",whiteSpace:"nowrap"}}>{c}</button>
          ))}
        </div>
      </div>
      <div style={{padding:"16px 14px 100px"}}>
        {filtered.map(p=>(
          <div key={p.id}style={{display:"flex",alignItems:"center",gap:14,background:"#1a1a1a",borderRadius:16,padding:"16px",marginBottom:10,border:"1px solid #2a2a2a"}}>
            <div style={{width:56,height:56,borderRadius:14,background:"linear-gradient(135deg,#B3261E,#8B1A14)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:28,flexShrink:0}}>{getEmoji(p.categoria)}</div>
            <div style={{flex:1,minWidth:0}}>
              <p style={{fontSize:16,fontWeight:800,color:"#F1F5F9",marginBottom:3}}>{p.nome}</p>
              <p style={{fontSize:12,color:"#6B7280"}}>{p.categoria}{p.subtipo?" · "+p.subtipo:""}</p>
              {p.observacoes&&<p style={{fontSize:11,color:"#94A3B8",marginTop:3,lineHeight:1.4}}>{p.observacoes}</p>}
            </div>
            {showPrices&&<div style={{textAlign:"right",flexShrink:0}}>
              <p style={{fontFamily:"'DM Mono',monospace",fontSize:20,fontWeight:900,color:"#fff"}}>{fmt(p.precoArredondado||p.precoIdeal)}</p>
            </div>}
          </div>
        ))}
      </div>
      <div style={{position:"fixed",bottom:24,left:"50%",transform:"translateX(-50%)",display:"flex",gap:10,zIndex:100}}>
        <button onClick={()=>setShowPrices(v=>!v)}style={{background:"rgba(30,30,30,.95)",border:"1px solid #333",borderRadius:14,padding:"10px 18px",fontSize:13,fontWeight:700,color:"#fff",cursor:"pointer",fontFamily:"inherit",backdropFilter:"blur(8px)"}}>{showPrices?"Ocultar preços":"Mostrar preços"}</button>
        <button onClick={()=>setModoExib(false)}style={{background:"#B3261E",border:"none",borderRadius:14,padding:"10px 18px",fontSize:13,fontWeight:700,color:"#fff",cursor:"pointer",fontFamily:"inherit"}}>← Sair</button>
      </div>
    </div>
  );

  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title="🖥️ Modo Cardápio"sub="Exibição para clientes"onBack={()=>nav("more")}/>
    <div style={{padding:14}}>
      {active.length===0&&<Empty emoji="🍽️"title="Nenhum produto cadastrado"sub="Cadastre produtos para exibir o cardápio digital."/>}
      {active.length>0&&<>
        <Card style={{marginBottom:12}}>
          <SectionLabel>Configurar exibição</SectionLabel>
          <div style={{marginBottom:12}}>
            <label style={{fontSize:12,fontWeight:700,color:C.mid,textTransform:"uppercase",letterSpacing:.3,display:"block",marginBottom:5}}>Nome do estabelecimento</label>
            <input value={nomeEstab}onChange={e=>setNomeEstab(e.target.value)}placeholder="Ex: Esfihas da Rafa"style={{width:"100%",border:`1.5px solid ${C.border}`,borderRadius:11,padding:"10px 13px",fontSize:14,color:C.dark,background:C.lgray,fontFamily:"inherit",outline:"none"}}/>
          </div>
          <Toggle on={showPrices}onChange={()=>setShowPrices(v=>!v)}label="Mostrar preços"sub="Exibir valor de cada item"/>
        </Card>

        {/* Preview */}
        <SectionLabel>Pré-visualização</SectionLabel>
        <div style={{display:"flex",gap:8,overflowX:"auto",paddingBottom:8,marginBottom:10}}>
          {cats.map(c=>(
            <button key={c}onClick={()=>setCatFilter(c)}style={{background:catFilter===c?"#B3261E":C.white,border:`1.5px solid ${catFilter===c?"#B3261E":C.border}`,borderRadius:20,padding:"7px 14px",fontSize:12,fontWeight:700,color:catFilter===c?"#fff":C.dark,cursor:"pointer",fontFamily:"inherit",whiteSpace:"nowrap",flexShrink:0}}>{c}</button>
          ))}
        </div>
        {filtered.map(p=>(
          <div key={p.id}style={{display:"flex",alignItems:"center",gap:12,background:C.white,borderRadius:14,padding:"13px 14px",marginBottom:8,border:`1px solid ${C.border}`}}>
            <div style={{width:46,height:46,borderRadius:12,background:"linear-gradient(135deg,#B3261E,#8B1A14)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,flexShrink:0}}>{getEmoji(p.categoria)}</div>
            <div style={{flex:1,minWidth:0}}>
              <p style={{fontSize:14,fontWeight:700,color:C.dark}}>{p.nome}</p>
              <p style={{fontSize:11,color:C.gray}}>{p.categoria}</p>
            </div>
            {showPrices&&<span style={{fontFamily:"'DM Mono',monospace",fontSize:15,fontWeight:700,color:"#B3261E",flexShrink:0}}>{fmt(p.precoArredondado||p.precoIdeal)}</span>}
          </div>
        ))}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginTop:14}}>
          <div style={{background:C.lgray,borderRadius:12,padding:"12px",textAlign:"center"}}>
            <p style={{fontSize:24,marginBottom:4}}>📋</p>
            <p style={{fontSize:12,fontWeight:700,color:C.dark,marginBottom:2}}>{active.length} produtos</p>
            <p style={{fontSize:11,color:C.gray}}>disponíveis</p>
          </div>
          <Btn onClick={()=>setModoExib(true)}style={{fontSize:14,height:"100%"}}>🖥️ Tela cheia</Btn>
        </div>
      </>}
    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  🏪 FORNECEDORES                                                           */
/* ══════════════════════════════════════════════════════════════════════════ */
function FornecedoresScreen({suppliers,recipes,onSave,onDelete,nav}){
  const C=useC();
  const [editing,setEditing]=useState(null);
  const [form,setForm]=useState({nome:"",contato:"",categoria:"",observacoes:"",historico:[]});
  const [showForm,setShowForm]=useState(false);
  const [novoPreco,setNovoPreco]=useState("");
  const [novoItem,setNovoItem]=useState("");

  function openNew(){setEditing(null);setForm({nome:"",contato:"",categoria:"",observacoes:"",historico:[]});setShowForm(true);}
  function openEdit(s){setEditing(s);setForm({...s});setShowForm(true);}
  function set(k){return v=>setForm(f=>({...f,[k]:v}));}

  function addHistorico(){
    if(!novoPreco||!novoItem)return;
    const entry={item:novoItem,preco:+novoPreco,data:new Date().toISOString().slice(0,10)};
    setForm(f=>({...f,historico:[entry,...(f.historico||[])].slice(0,20)}));
    setNovoPreco("");setNovoItem("");
  }

  function salvar(){
    if(!form.nome.trim()){alert("Nome obrigatório.");return;}
    const sup={...form,id:editing?editing.id:uid(),updatedAt:now()};
    onSave(sup);setShowForm(false);
  }

  // How many recipes use each supplier
  const recipeCount=(supId)=>(recipes||[]).filter(r=>r.fornecedorId===supId).length;

  if(showForm)return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title={editing?"Editar Fornecedor":"Novo Fornecedor"}onBack={()=>setShowForm(false)}/>
    <div style={{padding:14}}>
      <Card style={{marginBottom:12}}>
        <Field label="Nome do fornecedor *"type="text"placeholder="Ex: Distribuidora do João"value={form.nome}onChange={set("nome")}/>
        <Field label="Contato (WhatsApp / telefone)"type="text"placeholder="(11) 99999-9999"value={form.contato}onChange={set("contato")}/>
        <Field label="Categoria"type="text"placeholder="Ex: Carnes, Laticínios, Embalagens"value={form.categoria}onChange={set("categoria")}/>
        <Field label="Observações"type="text"placeholder="Dias de entrega, mínimo de pedido..."value={form.observacoes}onChange={set("observacoes")}/>
      </Card>

      <Card style={{marginBottom:12}}>
        <SectionLabel>📈 Histórico de preços</SectionLabel>
        <p style={{fontSize:12,color:C.gray,marginBottom:10,lineHeight:1.5}}>Registre o preço de cada produto deste fornecedor ao longo do tempo para acompanhar variações.</p>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr auto",gap:8,marginBottom:10,alignItems:"flex-end"}}>
          <div>
            <label style={{fontSize:11,fontWeight:700,color:C.mid,textTransform:"uppercase",letterSpacing:.3,display:"block",marginBottom:4}}>Item</label>
            <input value={novoItem}onChange={e=>setNovoItem(e.target.value)}placeholder="Ex: Queijo muçarela"style={{width:"100%",border:`1.5px solid ${C.border}`,borderRadius:10,padding:"9px 11px",fontSize:13,color:C.dark,background:C.lgray,outline:"none",fontFamily:"inherit"}}/>
          </div>
          <div>
            <label style={{fontSize:11,fontWeight:700,color:C.mid,textTransform:"uppercase",letterSpacing:.3,display:"block",marginBottom:4}}>Preço (R$)</label>
            <input type="number"value={novoPreco}onChange={e=>setNovoPreco(e.target.value)}placeholder="0,00"style={{width:"100%",border:`1.5px solid ${C.border}`,borderRadius:10,padding:"9px 11px",fontSize:13,color:C.dark,background:C.lgray,outline:"none",fontFamily:"'DM Mono',monospace"}}/>
          </div>
          <button onClick={addHistorico}style={{background:"#B3261E",border:"none",borderRadius:10,padding:"9px 14px",color:"#fff",cursor:"pointer",fontWeight:700,fontSize:13,fontFamily:"inherit",whiteSpace:"nowrap"}}>+ Add</button>
        </div>
        {(form.historico||[]).length===0&&<p style={{fontSize:12,color:C.gray,textAlign:"center",padding:"10px 0"}}>Nenhum preço registrado ainda.</p>}
        {(form.historico||[]).map((h,i)=>(
          <div key={i}style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 10px",background:C.lgray,borderRadius:10,marginBottom:6}}>
            <div><p style={{fontSize:13,fontWeight:700,color:C.dark}}>{h.item}</p><p style={{fontSize:11,color:C.gray}}>{h.data}</p></div>
            <span style={{fontFamily:"'DM Mono',monospace",fontSize:14,fontWeight:700,color:"#B3261E"}}>{fmt(h.preco)}</span>
          </div>
        ))}
      </Card>
      <Btn onClick={salvar}icon={<Save size={16}/>}style={{fontSize:15}}>Salvar fornecedor</Btn>
    </div>
  </div>;

  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title="🏪 Fornecedores"sub="Parceiros e histórico de preços"onBack={()=>nav("more")}
      right={<button onClick={openNew}style={{background:"rgba(255,255,255,.2)",border:"none",borderRadius:10,padding:"6px 12px",cursor:"pointer",color:"#fff",fontSize:13,fontWeight:700,fontFamily:"inherit"}}>+ Novo</button>}/>
    <div style={{padding:14}}>
      {suppliers.length===0&&<Empty emoji="🏪"title="Nenhum fornecedor"sub="Cadastre seus fornecedores para acompanhar histórico de preços."action="Novo fornecedor"onAction={openNew}/>}
      {suppliers.map(s=>(
        <Card key={s.id}style={{marginBottom:10,padding:"14px 16px"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
            <div style={{flex:1,minWidth:0}}>
              <p style={{fontSize:16,fontWeight:800,color:C.dark,marginBottom:3}}>{s.nome}</p>
              <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:4}}>
                {s.categoria&&<span style={{background:C.bL,color:C.blue,borderRadius:20,padding:"2px 9px",fontSize:11,fontWeight:700}}>{s.categoria}</span>}
                {recipeCount(s.id)>0&&<span style={{background:C.gL,color:C.green,borderRadius:20,padding:"2px 9px",fontSize:11,fontWeight:700}}>{recipeCount(s.id)} ficha{recipeCount(s.id)>1?"s":""}</span>}
              </div>
              {s.contato&&<p style={{fontSize:12,color:C.gray}}>📞 {s.contato}</p>}
              {s.observacoes&&<p style={{fontSize:12,color:C.gray,marginTop:2}}>{s.observacoes}</p>}
            </div>
            <div style={{display:"flex",gap:6,marginLeft:10}}>
              <button onClick={()=>openEdit(s)}style={{background:C.lgray,border:"none",borderRadius:9,padding:"6px 10px",cursor:"pointer",fontSize:12,fontWeight:700,color:C.dark,fontFamily:"inherit"}}>✏️</button>
              <button onClick={()=>onDelete(s.id)}style={{background:C.rL,border:"none",borderRadius:9,padding:"6px 10px",cursor:"pointer"}}><Trash2 size={14}color={C.rred}/></button>
            </div>
          </div>
          {(s.historico||[]).length>0&&<>
            <div style={{marginTop:10,paddingTop:10,borderTop:`1px solid ${C.border}`}}>
              <p style={{fontSize:10,fontWeight:800,color:C.gray,textTransform:"uppercase",letterSpacing:.8,marginBottom:8}}>Últimos preços registrados</p>
              <div style={{display:"flex",flexDirection:"column",gap:5}}>
                {s.historico.slice(0,3).map((h,i)=>(
                  <div key={i}style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                    <span style={{fontSize:13,color:C.dark,fontWeight:600}}>{h.item}</span>
                    <div style={{textAlign:"right"}}>
                      <span style={{fontFamily:"'DM Mono',monospace",fontSize:13,fontWeight:700,color:"#B3261E"}}>{fmt(h.preco)}</span>
                      <span style={{fontSize:10,color:C.gray,marginLeft:6}}>{h.data}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>}
        </Card>
      ))}
    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  🏷️ CATEGORIAS PERSONALIZADAS                                              */
/* ══════════════════════════════════════════════════════════════════════════ */
function CategoriasScreen({customCategories,onSave,onDelete,nav}){
  const C=useC();
  const [nome,setNome]=useState("");
  const [emoji,setEmoji]=useState("");
  const emojis=["🍕","🍔","🥙","🌮","🥗","🍜","🍝","🍛","🍣","🥩","🍗","🥚","🧀","🥐","🍰","🧁","🍫","☕","🧃","🥤","🍺","🎁","🛍️","⭐","🔥","💚"];

  function salvar(){
    if(!nome.trim())return;
    if(CATS.includes(nome.trim())){alert("Essa categoria já existe por padrão.");return;}
    if(customCategories.find(c=>c.nome===nome.trim())){alert("Categoria já cadastrada.");return;}
    onSave({id:uid(),nome:nome.trim(),emoji:emoji||"🍴",createdAt:now()});
    setNome("");setEmoji("");
  }

  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title="🏷️ Categorias"sub="Crie suas próprias categorias"onBack={()=>nav("more")}/>
    <div style={{padding:14}}>
      {/* Default categories info */}
      <Card style={{marginBottom:12}}>
        <SectionLabel>Categorias padrão do app</SectionLabel>
        <div style={{display:"flex",flexWrap:"wrap",gap:7}}>
          {CATS.map(c=><span key={c}style={{background:C.lgray,borderRadius:20,padding:"5px 12px",fontSize:12,fontWeight:600,color:C.mid}}>{c}</span>)}
        </div>
      </Card>

      {/* Create new */}
      <Card style={{marginBottom:12}}>
        <SectionLabel>Nova categoria personalizada</SectionLabel>
        <div style={{display:"flex",gap:10,marginBottom:12,alignItems:"flex-end"}}>
          <div style={{flex:1}}>
            <label style={{fontSize:11,fontWeight:700,color:C.mid,textTransform:"uppercase",letterSpacing:.3,display:"block",marginBottom:5}}>Nome da categoria</label>
            <input value={nome}onChange={e=>setNome(e.target.value)}placeholder="Ex: Açaí, Sushi, Tapioca..."onKeyDown={e=>e.key==="Enter"&&salvar()}style={{width:"100%",border:`1.5px solid ${nome?C.rred:C.border}`,borderRadius:11,padding:"11px 13px",fontSize:14,color:C.dark,background:C.lgray,fontFamily:"inherit",outline:"none"}}/>
          </div>
        </div>
        <p style={{fontSize:11,fontWeight:700,color:C.mid,textTransform:"uppercase",letterSpacing:.3,marginBottom:8}}>Emoji (opcional)</p>
        <div style={{display:"flex",flexWrap:"wrap",gap:7,marginBottom:14}}>
          {emojis.map(e=><button key={e}onClick={()=>setEmoji(e===emoji?"":e)}style={{width:38,height:38,borderRadius:10,border:`2px solid ${emoji===e?"#B3261E":C.border}`,background:emoji===e?C.redL:"transparent",cursor:"pointer",fontSize:20,display:"flex",alignItems:"center",justifyContent:"center"}}>{e}</button>)}
        </div>
        {nome.trim()&&<Btn onClick={salvar}icon={<Plus size={15}/>}>Criar categoria "{nome}"</Btn>}
        {!nome.trim()&&<div style={{background:C.lgray,borderRadius:12,padding:"12px",textAlign:"center"}}><p style={{fontSize:13,color:C.gray}}>Digite o nome acima para criar</p></div>}
      </Card>

      {/* Custom list */}
      {customCategories.length>0&&<>
        <SectionLabel>Suas categorias ({customCategories.length})</SectionLabel>
        {customCategories.map(cat=>(
          <Card key={cat.id}style={{marginBottom:8,padding:"12px 16px"}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
              <div style={{display:"flex",alignItems:"center",gap:12}}>
                <span style={{fontSize:28}}>{cat.emoji||"🍴"}</span>
                <div>
                  <p style={{fontSize:15,fontWeight:700,color:C.dark}}>{cat.nome}</p>
                  <p style={{fontSize:11,color:C.gray}}>Criada em {cat.createdAt?.slice(0,10)}</p>
                </div>
              </div>
              <button onClick={()=>{if(window.confirm(`Excluir categoria "${cat.nome}"?`))onDelete(cat.id);}}style={{background:C.rL,border:"none",borderRadius:9,padding:"7px 10px",cursor:"pointer"}}><Trash2 size={15}color={C.rred}/></button>
            </div>
          </Card>
        ))}
      </>}
      {customCategories.length===0&&<div style={{textAlign:"center",padding:"20px"}}>
        <p style={{fontSize:36,marginBottom:8}}>🏷️</p>
        <p style={{fontSize:13,color:C.gray}}>Nenhuma categoria personalizada ainda. Crie a primeira acima!</p>
      </div>}
    </div>
  </div>;
}
/* ══════════════════════════════════════════════════════════════════════════ */
/* ══════════════════════════════════════════════════════════════════════════ */
/*  ✅ CENTRAL DE AÇÕES RECOMENDADAS                                          */
/* ══════════════════════════════════════════════════════════════════════════ */
function CentralAcoesScreen({products,goals,sales,history,settings,recipes,nav}){
  const C=useC();const t=useContext(ThemeCtx);
  const dark=t==="dark";
  const active=products.filter(p=>!p.arquivado);
  const [filtro,setFiltro]=useState("todas"); // todas | urgente | melhoria | bom
  const [done,setDone]=useState([]); // ids of dismissed actions

  // Reunir ações de todas as fontes
  const scoreData=calcScoreLoja(products,goals,sales);
  const insights=generateInsights(products,history,settings);

  // Gerar ações extras além das existentes
  const extraAcoes=[];

  // Produtos sem preço de venda
  const semPreco=active.filter(p=>!p.precoAtual||+p.precoAtual===0);
  if(semPreco.length>0)extraAcoes.push({id:"sem-preco",icon:"🏷️",prioridade:2,titulo:`${semPreco.length} produto${semPreco.length>1?"s":""} sem preço de venda`,
    detalhe:"Informe o preço cobrado para comparar com o ideal e receber alertas automáticos.",
    ganho:4,screen:"products",nivel:"urgente"});

  // CMV alto
  const thisMonth=new Date().toISOString().slice(0,7);
  const mesVendas=(sales||[]).filter(s=>s.date?.startsWith(thisMonth));
  const mesReceita=mesVendas.reduce((s,v)=>s+(v.totalReceita||0),0);
  const mesCusto=mesVendas.reduce((s,v)=>s+(v.totalCusto||0),0);
  const cmv=mesReceita>0?(mesCusto/mesReceita)*100:0;
  if(cmv>45&&mesVendas.length>0)extraAcoes.push({id:"cmv-alto",icon:"📉",prioridade:2,titulo:`CMV alto: ${cmv.toFixed(0)}% do faturamento vai para custos`,
    detalhe:"O ideal é abaixo de 35%. Revise fichas técnicas e negocie com fornecedores.",
    ganho:6,screen:"cmv",nivel:"urgente"});

  // Sem vendas registradas
  if((sales||[]).length===0)extraAcoes.push({id:"sem-vendas",icon:"💰",prioridade:3,titulo:"Registre suas vendas diárias",
    detalhe:"Com vendas registradas, o app calcula CMV, engenharia de cardápio e progresso da meta.",
    ganho:5,screen:"vendas",nivel:"melhoria"});

  // Sem fichas técnicas
  const semFicha=active.filter(p=>!p.recipeId);
  if(semFicha.length>=3)extraAcoes.push({id:"sem-fichas",icon:"📋",prioridade:4,titulo:`${semFicha.length} produtos sem ficha técnica`,
    detalhe:"Fichas técnicas calculam o custo real com ingredientes. Sem elas, o custo pode estar impreciso.",
    ganho:4,screen:"recipes",nivel:"melhoria"});

  // Sem meta definida
  if(!goals?.metaReceita)extraAcoes.push({id:"sem-meta",icon:"🎯",prioridade:5,titulo:"Defina uma meta de receita mensal",
    detalhe:"Metas ajudam a acompanhar o progresso e tomar decisões com mais clareza.",
    ganho:3,screen:"metas",nivel:"melhoria"});

  // Todos os produtos saudáveis — elogio
  const saudaveis=active.filter(p=>p.margemReal>=15).length;
  const pctSaud=active.length>0?(saudaveis/active.length)*100:0;
  if(pctSaud>=80&&active.length>=3)extraAcoes.push({id:"cardapio-top",icon:"🏆",prioridade:10,titulo:`${pctSaud.toFixed(0)}% do cardápio com margem saudável`,
    detalhe:"Excelente! Continue monitorando conforme os custos de insumos mudem.",
    ganho:0,nivel:"bom"});

  // Meta progresso bom
  if(goals?.metaReceita&&mesReceita>0){
    const prog=(mesReceita/+goals.metaReceita)*100;
    if(prog>=80)extraAcoes.push({id:"meta-progresso",icon:"🚀",prioridade:10,titulo:`Meta ${prog.toFixed(0)}% concluída este mês`,
      detalhe:`Faturamento: ${fmt(mesReceita)} de ${fmt(+goals.metaReceita)}.`,ganho:0,nivel:"bom"});
  }

  // Combinar ações do score + extras (evitar duplicatas por id)
  const scoreAcoes=(scoreData.acoes||[]).map(a=>({...a,id:a.titulo.slice(0,20),nivel:a.prioridade<=2?"urgente":"melhoria"}));
  const allIds=new Set();
  const todasAcoes=[...scoreAcoes,...extraAcoes,...insights.map(ins=>({
    id:ins.id,icon:ins.icon,prioridade:ins.priority,titulo:ins.title,detalhe:ins.body,
    ganho:0,screen:ins.screen,nivel:ins.priority<=2?"urgente":ins.priority<=5?"melhoria":"bom",
  }))].filter(a=>{if(allIds.has(a.id)||done.includes(a.id))return false;allIds.add(a.id);return true;})
    .sort((a,b)=>a.prioridade-b.prioridade);

  // Filtrar
  const filtered=filtro==="todas"?todasAcoes:todasAcoes.filter(a=>a.nivel===filtro);

  const countByNivel={urgente:todasAcoes.filter(a=>a.nivel==="urgente").length,melhoria:todasAcoes.filter(a=>a.nivel==="melhoria").length,bom:todasAcoes.filter(a=>a.nivel==="bom").length};
  const nivelColor={urgente:C.rred,melhoria:C.yellow,bom:C.green};
  const nivelLabel={urgente:"Urgente",melhoria:"Melhoria",bom:"Positivo"};

  // Progresso: % de ações resolvidas
  const totalPossivel=todasAcoes.length+done.length;
  const pctDone=totalPossivel>0?(done.length/totalPossivel)*100:100;

  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title="✅ Central de Ações"sub={`${todasAcoes.length} ação${todasAcoes.length!==1?"ões":""} pendente${todasAcoes.length!==1?"s":""}`}onBack={()=>nav("more")}/>
    <div style={{padding:14}}>

      {/* Progresso card */}
      <Card style={{marginBottom:12,background:`linear-gradient(145deg,${pctDone>=80?C.green:pctDone>=50?C.yellow:C.rred}15,transparent)`}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
          <div>
            <p style={{fontSize:11,fontWeight:800,color:C.gray,textTransform:"uppercase",letterSpacing:1}}>Saúde do negócio</p>
            <p style={{fontFamily:"'Syne',sans-serif",fontSize:28,fontWeight:900,color:pctDone>=80?C.green:pctDone>=50?C.yellow:C.rred}}>{pctDone.toFixed(0)}%</p>
          </div>
          <div style={{textAlign:"right"}}>
            <p style={{fontSize:12,color:C.mid,fontWeight:600}}>{done.length} resolvida{done.length!==1?"s":""}</p>
            <p style={{fontSize:11,color:C.gray}}>{todasAcoes.length} pendente{todasAcoes.length!==1?"s":""}</p>
          </div>
        </div>
        <div style={{height:8,borderRadius:4,background:C.lgray,overflow:"hidden"}}>
          <div style={{width:pctDone+"%",height:"100%",background:pctDone>=80?C.green:pctDone>=50?C.yellow:C.rred,borderRadius:4,transition:"width .6s"}}/>
        </div>
      </Card>

      {/* Filtros */}
      <div style={{display:"flex",gap:6,marginBottom:14}}>
        {["todas","urgente","melhoria","bom"].map(f=>(
          <button key={f}onClick={()=>setFiltro(f)}style={{flex:1,border:`1.5px solid ${filtro===f?(nivelColor[f]||"#B3261E")+"55":C.border}`,borderRadius:10,padding:"8px 4px",fontSize:11,fontWeight:700,background:filtro===f?(dark?(nivelColor[f]||"#B3261E")+"22":(nivelColor[f]||"#B3261E")+"12"):C.lgray,color:filtro===f?(nivelColor[f]||"#B3261E"):C.gray,cursor:"pointer",fontFamily:"inherit",textAlign:"center"}}>
            {f==="todas"?"Todas":nivelLabel[f]} {f==="todas"?todasAcoes.length:countByNivel[f]||0}
          </button>
        ))}
      </div>

      {/* Lista de ações */}
      {filtered.length===0?<div style={{textAlign:"center",padding:"40px 20px"}}>
        <p style={{fontSize:48,marginBottom:8}}>🎉</p>
        <p style={{fontSize:16,fontWeight:800,color:C.dark,marginBottom:4}}>Tudo em dia!</p>
        <p style={{fontSize:13,color:C.gray}}>Nenhuma ação pendente neste filtro.</p>
      </div>:
      filtered.map((acao,i)=>{
        const cor=nivelColor[acao.nivel]||C.gray;
        return<Card key={acao.id||i}className="au"style={{marginBottom:10,borderLeft:`4px solid ${cor}`,animationDelay:`${i*.04}s`}}>
          <div style={{display:"flex",gap:12,alignItems:"flex-start"}}>
            <span style={{fontSize:22,flexShrink:0,marginTop:2}}>{acao.icon}</span>
            <div style={{flex:1,minWidth:0}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:8,marginBottom:4}}>
                <p style={{fontSize:13,fontWeight:800,color:C.dark,lineHeight:1.3}}>{acao.titulo}</p>
                <span style={{background:dark?cor+"22":cor+"14",color:cor,padding:"2px 8px",borderRadius:6,fontSize:9,fontWeight:700,whiteSpace:"nowrap",flexShrink:0}}>{nivelLabel[acao.nivel]||""}</span>
              </div>
              <p style={{fontSize:12,color:C.mid,lineHeight:1.5,marginBottom:8}}>{acao.detalhe}</p>
              <div style={{display:"flex",gap:6}}>
                {acao.screen&&<button onClick={()=>nav(acao.screen)}style={{border:`1.5px solid ${cor}55`,borderRadius:8,padding:"6px 12px",fontSize:11,fontWeight:700,color:cor,background:dark?cor+"18":cor+"0C",cursor:"pointer",fontFamily:"inherit"}}>{acao.screen==="products"?"Ver produtos":acao.screen==="recipes"?"Ver fichas":acao.screen==="vendas"?"Ir para vendas":acao.screen==="metas"?"Definir meta":acao.screen==="cmv"?"Ver CMV":acao.screen==="bulkRecalc"?"Recalcular":acao.screen==="calculator"?"Novo cálculo":"Abrir"}</button>}
                <button onClick={()=>setDone(d=>[...d,acao.id])}style={{border:`1.5px solid ${C.border}`,borderRadius:8,padding:"6px 12px",fontSize:11,fontWeight:700,color:C.gray,background:C.lgray,cursor:"pointer",fontFamily:"inherit"}}>Dispensar</button>
              </div>
            </div>
          </div>
          {acao.ganho>0&&<div style={{marginTop:8,textAlign:"right"}}>
            <span style={{fontSize:10,color:C.green,fontWeight:700}}>+{acao.ganho} pts no score se resolver</span>
          </div>}
        </Card>;
      })}

      {done.length>0&&<button onClick={()=>setDone([])}style={{width:"100%",border:`1.5px solid ${C.border}`,borderRadius:12,padding:"12px",fontSize:12,fontWeight:700,color:C.gray,background:C.lgray,cursor:"pointer",fontFamily:"inherit",marginTop:8}}>🔄 Restaurar {done.length} ação{done.length>1?"ões":""} dispensada{done.length>1?"s":""}</button>}
    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  📊 IMPACTO DE AUMENTO DE INSUMO                                          */
/* ══════════════════════════════════════════════════════════════════════════ */
function ImpactoInsumoScreen({products,recipes,nav}){
  const C=useC();const t=useContext(ThemeCtx);
  const dark=t==="dark";
  const active=products.filter(p=>!p.arquivado);

  // Levantar todos os ingredientes únicos de todas as fichas
  const allIngs={};
  (recipes||[]).forEach(r=>{
    (r.ingredientes||[]).forEach(ing=>{
      const nome=(ing.nome||"").trim().toLowerCase();
      if(!nome)return;
      if(!allIngs[nome])allIngs[nome]={nome:ing.nome,recipeIds:new Set(),custoRef:0};
      allIngs[nome].recipeIds.add(r.id);
      allIngs[nome].custoRef=Math.max(allIngs[nome].custoRef,+ing.valorCompra||0);
    });
  });
  const ingList=Object.values(allIngs).map(i=>({...i,recipeIds:[...i.recipeIds]})).sort((a,b)=>b.recipeIds.length-a.recipeIds.length);

  const [selectedIng,setSelectedIng]=useState("");
  const [aumento,setAumento]=useState("15");

  // Simular impacto
  const aumPct=(+aumento||0)/100;
  const ingNorm=selectedIng.toLowerCase().trim();
  const affectedRecipes=(recipes||[]).filter(r=>(r.ingredientes||[]).some(i=>(i.nome||"").toLowerCase().trim()===ingNorm));

  const simResults=affectedRecipes.map(r=>{
    const oldTotal=r.custoTotal||0;
    const oldPorUn=r.custoPorUnidade||0;
    // Calcular novo custo: achar o ingrediente e aumentar seu valor de compra
    let deltaTotal=0;
    (r.ingredientes||[]).forEach(ing=>{
      if((ing.nome||"").toLowerCase().trim()===ingNorm){
        deltaTotal+=ing.custoCalculado*aumPct;
      }
    });
    const newTotal=oldTotal+deltaTotal;
    const newPorUn=newTotal/(+r.rendimento||1);
    // Achar produtos que usam esta ficha
    const linkedProds=active.filter(p=>p.recipeId===r.id);
    const prodsImpacto=linkedProds.map(p=>{
      const novoCusto=p.custoTotal+(newPorUn-oldPorUn);
      const inp={...p,custoBase:""+novoCusto};
      const res=calcProduct(inp);
      if(!res)return{...p,novoCusto,novoPreco:0,novaMargem:0,mudouStatus:false};
      return{...p,novoCusto,novoPreco:res.precoIdeal,novaMargem:res.margemReal,novoStatus:res.status,
        mudouStatus:res.status!==p.status,deltaPreco:res.precoIdeal-p.precoIdeal,deltaLucro:res.lucroLiquido-p.lucroLiquido};
    });
    return{recipe:r,oldTotal,newTotal,deltaTotal,oldPorUn,newPorUn,prodsImpacto};
  });

  const totalProdutos=simResults.reduce((s,r)=>s+r.prodsImpacto.length,0);
  const prodsMudamStatus=simResults.reduce((s,r)=>s+r.prodsImpacto.filter(p=>p.mudouStatus).length,0);

  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title="📊 Impacto de Insumo"sub="Simule aumento de preço de ingrediente"onBack={()=>nav("more")}/>
    <div style={{padding:14}}>

      {ingList.length===0?<Empty emoji="📋"title="Sem fichas técnicas"sub="Cadastre fichas técnicas com ingredientes para usar esta simulação."action="Criar ficha"onAction={()=>nav("recipes")}/>:<>

      {/* Seletor de ingrediente */}
      <Card style={{marginBottom:12}}>
        <SectionLabel>Selecionar ingrediente</SectionLabel>
        <select value={selectedIng}onChange={e=>setSelectedIng(e.target.value)}style={{width:"100%",border:`1.5px solid ${C.border}`,borderRadius:12,padding:"11px 14px",fontSize:14,background:C.lgray,color:selectedIng?C.dark:C.gray,fontFamily:"inherit",outline:"none",cursor:"pointer",marginBottom:10}}>
          <option value="">Selecione um ingrediente</option>
          {ingList.map(i=><option key={i.nome}value={i.nome}>{i.nome} (em {i.recipeIds.length} ficha{i.recipeIds.length>1?"s":""})</option>)}
        </select>

        <div style={{marginBottom:8}}>
          <label style={{fontSize:12,fontWeight:700,color:C.mid,textTransform:"uppercase",letterSpacing:.3,display:"block",marginBottom:5}}>Aumento percentual</label>
          <div style={{display:"flex",gap:8,alignItems:"center"}}>
            <button onClick={()=>setAumento(a=>""+(Math.max(1,+a-5)))}style={{width:40,height:40,borderRadius:10,border:`1.5px solid ${C.border}`,background:C.lgray,cursor:"pointer",fontSize:18,color:C.dark,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center"}}>−</button>
            <input type="number"value={aumento}onChange={e=>setAumento(e.target.value)}style={{flex:1,border:`1.5px solid ${C.border}`,borderRadius:12,padding:"10px 14px",fontSize:20,fontFamily:"'DM Mono',monospace",fontWeight:700,textAlign:"center",background:C.lgray,color:+aumento>0?C.rred:C.dark,outline:"none"}}/>
            <span style={{fontSize:16,fontWeight:700,color:C.gray}}>%</span>
            <button onClick={()=>setAumento(a=>""+(+a+5))}style={{width:40,height:40,borderRadius:10,border:`1.5px solid ${C.border}`,background:C.lgray,cursor:"pointer",fontSize:18,color:C.dark,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center"}}>+</button>
          </div>
          <div style={{display:"flex",gap:6,marginTop:8}}>
            {[5,10,15,20,30,50].map(v=>(
              <button key={v}onClick={()=>setAumento(""+v)}style={{flex:1,border:`1.5px solid ${+aumento===v?C.rred+"55":C.border}`,borderRadius:8,padding:"6px",fontSize:11,fontFamily:"'DM Mono',monospace",fontWeight:700,background:+aumento===v?C.rL:C.lgray,color:+aumento===v?C.rred:C.gray,cursor:"pointer"}}>{v}%</button>
            ))}
          </div>
        </div>
      </Card>

      {/* Resultados */}
      {selectedIng&&<>
        {/* Summary */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:12}}>
          {[
            ["Fichas afetadas",affectedRecipes.length,"📋"],
            ["Produtos afetados",totalProdutos,"📦"],
            ["Mudam de status",prodsMudamStatus,"⚠️"],
          ].map(([l,v,e])=>(
            <Card key={l}style={{padding:"10px 8px",textAlign:"center"}}>
              <p style={{fontSize:16,marginBottom:2}}>{e}</p>
              <p style={{fontFamily:"'Syne',sans-serif",fontSize:18,fontWeight:900,color:v>0&&l==="Mudam de status"?C.rred:C.dark}}>{v}</p>
              <p style={{fontSize:9,color:C.gray}}>{l}</p>
            </Card>
          ))}
        </div>

        {simResults.length===0&&<div style={{textAlign:"center",padding:"30px 20px",color:C.gray}}>
          <p style={{fontSize:13}}>Nenhuma ficha usa "{selectedIng}".</p>
        </div>}

        {simResults.map(sim=>(
          <Card key={sim.recipe.id}style={{marginBottom:12}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
              <div>
                <p style={{fontSize:14,fontWeight:800,color:C.dark}}>{sim.recipe.nome}</p>
                <p style={{fontSize:11,color:C.gray}}>{sim.recipe.rendimento} {sim.recipe.unidadeVenda}</p>
              </div>
              <div style={{textAlign:"right"}}>
                <p style={{fontSize:10,color:C.gray}}>Custo da ficha</p>
                <p style={{fontFamily:"'DM Mono',monospace",fontSize:13,color:C.dark}}>
                  <span style={{textDecoration:"line-through",opacity:.5}}>{fmt(sim.oldTotal)}</span>
                  <span style={{color:C.rred,fontWeight:700,marginLeft:6}}>{fmt(sim.newTotal)}</span>
                </p>
              </div>
            </div>
            <div style={{background:dark?C.rL:C.rL,borderRadius:10,padding:"8px 12px",marginBottom:10,display:"flex",justifyContent:"space-between"}}>
              <span style={{fontSize:12,color:C.rred,fontWeight:600}}>Custo/un: {fmt(sim.oldPorUn)} → {fmt(sim.newPorUn)}</span>
              <span style={{fontSize:12,color:C.rred,fontWeight:700}}>+{fmt(sim.deltaTotal)} total</span>
            </div>
            {sim.prodsImpacto.length>0&&<>
              <p style={{fontSize:10,fontWeight:800,color:C.gray,textTransform:"uppercase",letterSpacing:1,marginBottom:6}}>Produtos afetados</p>
              {sim.prodsImpacto.map(p=>(
                <div key={p.id}style={{display:"flex",alignItems:"center",gap:10,padding:"8px 0",borderBottom:`1px solid ${C.border}`}}>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{display:"flex",alignItems:"center",gap:6}}>
                      <p style={{fontSize:13,fontWeight:700,color:C.dark}}>{p.nome}</p>
                      {p.mudouStatus&&<span style={{background:C.rL,color:C.rred,padding:"1px 6px",borderRadius:6,fontSize:9,fontWeight:700}}>⚠️ muda status</span>}
                    </div>
                    <p style={{fontSize:11,color:C.gray}}>
                      Margem: {p.margemReal.toFixed(1)}% → <span style={{color:p.novaMargem<p.margemReal?C.rred:C.green,fontWeight:700}}>{p.novaMargem.toFixed(1)}%</span>
                    </p>
                  </div>
                  <div style={{textAlign:"right",flexShrink:0}}>
                    <p style={{fontFamily:"'DM Mono',monospace",fontSize:12,fontWeight:700,color:C.rred}}>+{fmt(p.deltaPreco||0)}</p>
                    <p style={{fontSize:10,color:C.gray}}>novo: {fmt(p.novoPreco)}</p>
                  </div>
                </div>
              ))}
            </>}
            {sim.prodsImpacto.length===0&&<p style={{fontSize:12,color:C.gray,fontStyle:"italic"}}>Nenhum produto vinculado a esta ficha.</p>}
          </Card>
        ))}

        {/* Dica */}
        <Card>
          <SectionLabel>💡 O que fazer</SectionLabel>
          <div style={{display:"grid",gap:8}}>
            {[
              ["🔄","Recalcule os preços","Use 'Recálculo em Massa' para atualizar todos os preços de uma vez."],
              ["📞","Negocie com fornecedor","Antes de repassar o aumento, tente negociar compras maiores ou prazo."],
              ["📋","Revise a ficha técnica","Veja se algum ingrediente pode ser substituído por alternativa mais barata."],
              ["📉","Monitore o CMV","Acompanhe o CMV mensal para ver se o aumento impactou a operação."],
            ].map(([e,t,s])=>(
              <div key={t}style={{display:"flex",gap:8,alignItems:"flex-start"}}>
                <span style={{fontSize:16,flexShrink:0}}>{e}</span>
                <div><p style={{fontSize:12,fontWeight:700,color:C.dark}}>{t}</p><p style={{fontSize:11,color:C.gray,lineHeight:1.5}}>{s}</p></div>
              </div>
            ))}
          </div>
        </Card>
      </>}
      </>}
    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  📅 CONTROLE DE VALIDADE / ESTOQUE                                         */
/* ══════════════════════════════════════════════════════════════════════════ */
function estoqueStatus(item){
  if(!item.dataVencimento)return{key:"sem_data",label:"Sem data",color:"#6B7280",bg:"#F3F4F6",bgD:"#1E293B",emoji:"❔"};
  const hoje=new Date();hoje.setHours(0,0,0,0);
  const venc=new Date(item.dataVencimento+"T00:00:00");
  const diff=Math.ceil((venc-hoje)/(864e5));
  if(diff<0)return{key:"vencido",label:`Vencido há ${Math.abs(diff)}d`,color:"#DC2626",bg:"#FEE2E2",bgD:"#3B1111",emoji:"🔴"};
  if(diff===0)return{key:"hoje",label:"Vence hoje!",color:"#DC2626",bg:"#FEE2E2",bgD:"#3B1111",emoji:"🔴"};
  if(diff<=3)return{key:"critico",label:`Vence em ${diff}d`,color:"#EA580C",bg:"#FFF7ED",bgD:"#431407",emoji:"🟠"};
  if(diff<=7)return{key:"proximo",label:`Vence em ${diff}d`,color:"#B45309",bg:"#FEF3C7",bgD:"#422006",emoji:"🟡"};
  return{key:"ok",label:`${diff} dias restantes`,color:"#16A34A",bg:"#DCFCE7",bgD:"#052E16",emoji:"🟢"};
}

// ── Notification badge counter ────────────────────────────────────────────
function calcNotifications(products,estoque,goals,sales){
  const active=products.filter(p=>!p.arquivado);
  let dashboard=0,productsN=0,moreN=0;
  // Products at risk (prejuízo or muito_apertado)
  const emRisco=active.filter(p=>["prejuizo","muito_apertado"].includes(p.status)).length;
  productsN+=emRisco;
  // Products with overdue review
  const hoje=new Date().toISOString().slice(0,10);
  const revisaoVenc=active.filter(p=>p.revisarEm&&p.revisarEm<hoje).length;
  productsN+=revisaoVenc;
  // Estoque alerts
  const estItems=(estoque||[]).map(e=>estoqueStatus(e));
  const vencidos=estItems.filter(e=>["vencido","hoje","critico"].includes(e.key)).length;
  moreN+=vencidos;
  // Meta not reached and month ending (after day 20)
  if(goals?.metaReceita&&+goals.metaReceita>0){
    const dia=new Date().getDate();
    if(dia>=20){
      const thisMonth=new Date().toISOString().slice(0,7);
      const rec=(sales||[]).filter(s=>s.date?.startsWith(thisMonth)).reduce((s,v)=>s+(v.totalReceita||0),0);
      const prog=rec/+goals.metaReceita;
      if(prog<0.7)dashboard++;
    }
  }
  // Sum for dashboard
  dashboard+=emRisco>0?1:0;
  dashboard+=vencidos>0?1:0;
  return{dashboard,products:productsN,more:moreN,total:dashboard+productsN+moreN};
}

function EstoqueScreen({estoque,onSave,onDelete,nav}){
  const C=useC();const t=useContext(ThemeCtx);
  const dark=t==="dark";
  const [view,setView]=useState("list"); // list | form
  const [editItem,setEditItem]=useState(null);
  const [filtro,setFiltro]=useState("todos");
  const [searchQ,setSearchQ]=useState("");
  // Form state
  const [fNome,setFNome]=useState("");
  const [fCat,setFCat]=useState("Ingrediente");
  const [fQtd,setFQtd]=useState("");
  const [fUnidade,setFUnidade]=useState("un");
  const [fDataCompra,setFDataCompra]=useState(new Date().toISOString().slice(0,10));
  const [fDataVenc,setFDataVenc]=useState("");
  const [fCusto,setFCusto]=useState("");
  const [fObs,setFObs]=useState("");
  useEffect(()=>{if(view!=="list"){window.__ldBackOverride=()=>{setView("list");setEditItem(null);};}else{window.__ldBackOverride=null;}return()=>{window.__ldBackOverride=null;};},[view]);

  const estoqueCats=["Ingrediente","Embalagem","Bebida","Descartável","Tempero","Molho","Laticínio","Proteína","Outro"];

  function openNew(){
    setEditItem(null);setFNome("");setFCat("Ingrediente");setFQtd("");setFUnidade("un");setFDataCompra(new Date().toISOString().slice(0,10));setFDataVenc("");setFCusto("");setFObs("");setView("form");
  }
  function openEdit(item){
    setEditItem(item);setFNome(item.nome||"");setFCat(item.categoria||"Ingrediente");setFQtd(item.quantidade?.toString()||"");setFUnidade(item.unidade||"un");setFDataCompra(item.dataCompra||"");setFDataVenc(item.dataVencimento||"");setFCusto(item.custo?.toString()||"");setFObs(item.observacoes||"");setView("form");
  }
  function salvar(){
    if(!fNome.trim()){alert("Informe o nome do item.");return;}
    const item={id:editItem?.id||uid(),nome:fNome.trim(),categoria:fCat,quantidade:+fQtd||0,unidade:fUnidade,
      dataCompra:fDataCompra,dataVencimento:fDataVenc,custo:+fCusto||0,observacoes:fObs.trim(),
      createdAt:editItem?.createdAt||now(),updatedAt:now()};
    onSave(item);setView("list");setEditItem(null);
  }

  // Group and filter
  const items=(estoque||[]).map(e=>({...e,st:estoqueStatus(e)}));
  const searched=searchQ?items.filter(e=>e.nome.toLowerCase().includes(searchQ.toLowerCase())):items;
  const filtered=filtro==="todos"?searched:filtro==="alerta"?searched.filter(e=>["vencido","hoje","critico","proximo"].includes(e.st.key)):searched.filter(e=>e.st.key===filtro);
  const sorted=[...filtered].sort((a,b)=>{
    const order={vencido:0,hoje:1,critico:2,proximo:3,ok:4,sem_data:5};
    return(order[a.st.key]||5)-(order[b.st.key]||5);
  });

  const countVencido=items.filter(e=>["vencido","hoje"].includes(e.st.key)).length;
  const countProximo=items.filter(e=>["critico","proximo"].includes(e.st.key)).length;
  const countOk=items.filter(e=>e.st.key==="ok").length;

  if(view==="form")return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title={editItem?"✏️ Editar item":"➕ Novo item"}onBack={()=>{setView("list");setEditItem(null);}}
      right={<button onClick={salvar}style={{background:"rgba(255,255,255,.2)",border:"none",borderRadius:10,padding:"8px 14px",fontSize:13,fontWeight:700,color:"#fff",cursor:"pointer",fontFamily:"inherit"}}><Save size={14}style={{marginRight:4,verticalAlign:"middle"}}/>Salvar</button>}/>
    <div style={{padding:14}}>
      <Card style={{marginBottom:12}}>
        <SectionLabel>Informações do item</SectionLabel>
        <Field label="Nome *"type="text"value={fNome}onChange={setFNome}placeholder="Ex: Muçarela Fatiada"/>
        <Field label="Categoria"select options={estoqueCats}value={fCat}onChange={setFCat}/>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          <Field label="Quantidade"value={fQtd}onChange={setFQtd}placeholder="5"/>
          <Field label="Unidade"type="text"value={fUnidade}onChange={setFUnidade}placeholder="kg"/>
        </div>
        <Field label="Custo (R$)"prefix="R$"value={fCusto}onChange={setFCusto}placeholder="0,00"/>
      </Card>
      <Card style={{marginBottom:12}}>
        <SectionLabel>Datas</SectionLabel>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          <div style={{marginBottom:12}}>
            <label style={{fontSize:12,fontWeight:700,color:C.mid,textTransform:"uppercase",letterSpacing:.3,display:"block",marginBottom:5}}>Data da compra</label>
            <input type="date"value={fDataCompra}onChange={e=>setFDataCompra(e.target.value)}style={{width:"100%",border:`1.5px solid ${C.border}`,borderRadius:11,padding:"10px 12px",fontSize:13,fontFamily:"'DM Mono',monospace",color:C.dark,background:C.lgray,outline:"none"}}/>
          </div>
          <div style={{marginBottom:12}}>
            <label style={{fontSize:12,fontWeight:700,color:C.mid,textTransform:"uppercase",letterSpacing:.3,display:"block",marginBottom:5}}>Data de validade *</label>
            <input type="date"value={fDataVenc}onChange={e=>setFDataVenc(e.target.value)}style={{width:"100%",border:`1.5px solid ${fDataVenc?C.border:C.rred+"55"}`,borderRadius:11,padding:"10px 12px",fontSize:13,fontFamily:"'DM Mono',monospace",color:C.dark,background:C.lgray,outline:"none"}}/>
          </div>
        </div>
        {fDataVenc&&<div style={{background:dark?estoqueStatus({dataVencimento:fDataVenc}).bgD:estoqueStatus({dataVencimento:fDataVenc}).bg,borderRadius:10,padding:"10px 12px",display:"flex",alignItems:"center",gap:8}}>
          <span>{estoqueStatus({dataVencimento:fDataVenc}).emoji}</span>
          <span style={{fontSize:12,fontWeight:700,color:estoqueStatus({dataVencimento:fDataVenc}).color}}>{estoqueStatus({dataVencimento:fDataVenc}).label}</span>
        </div>}
      </Card>
      <Card style={{marginBottom:12}}>
        <SectionLabel>Observações</SectionLabel>
        <textarea value={fObs}onChange={e=>setFObs(e.target.value)}placeholder="Ex: Lote 4523, fornecedor João"rows={3}style={{width:"100%",border:`1.5px solid ${C.border}`,borderRadius:11,padding:"10px 12px",fontSize:13,color:C.dark,background:C.lgray,outline:"none",fontFamily:"inherit",resize:"vertical"}}/>
      </Card>
      <Btn onClick={salvar}icon={<Save size={16}/>}>{editItem?"Salvar alterações":"Adicionar ao estoque"}</Btn>
    </div>
  </div>;

  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title="📅 Controle de Validade"sub={`${items.length} iten${items.length!==1?"s":""} no estoque`}onBack={()=>nav("more")}
      right={<button onClick={openNew}style={{background:"rgba(255,255,255,.2)",border:"none",borderRadius:10,padding:"8px 12px",fontSize:13,fontWeight:700,color:"#fff",cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",gap:4}}><Plus size={15}/>Novo</button>}/>
    <div style={{padding:14}}>

      {/* Status strip */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:12}}>
        {[
          ["Vencidos",countVencido,"🔴",C.rred],
          ["Próximos",countProximo,"🟡",C.yellow],
          ["OK",countOk,"🟢",C.green],
        ].map(([l,v,e,fg])=>(
          <Card key={l}style={{padding:"10px 8px",textAlign:"center",borderBottom:`3px solid ${v>0&&l==="Vencidos"?fg:C.border}`}}>
            <p style={{fontSize:18,marginBottom:2}}>{e}</p>
            <p style={{fontFamily:"'Syne',sans-serif",fontSize:20,fontWeight:900,color:fg}}>{v}</p>
            <p style={{fontSize:10,color:C.gray}}>{l}</p>
          </Card>
        ))}
      </div>

      {/* Filtros */}
      <div style={{display:"flex",gap:6,marginBottom:10,overflowX:"auto",paddingBottom:4}}>
        {[["todos","Todos"],["alerta","⚠️ Alertas"],["vencido","Vencidos"],["proximo","Próximos"],["ok","OK"]].map(([k,l])=>(
          <button key={k}onClick={()=>setFiltro(k)}style={{border:`1.5px solid ${filtro===k?"#B3261E":C.border}`,borderRadius:10,padding:"7px 12px",fontSize:11,fontWeight:700,background:filtro===k?C.redL:C.lgray,color:filtro===k?"#B3261E":C.gray,cursor:"pointer",fontFamily:"inherit",whiteSpace:"nowrap",flexShrink:0}}>{l}</button>
        ))}
      </div>

      {/* Search */}
      <div style={{position:"relative",marginBottom:12}}>
        <Search size={15}color={C.gray}style={{position:"absolute",left:12,top:11}}/>
        <input value={searchQ}onChange={e=>setSearchQ(e.target.value)}placeholder="Buscar item..."style={{width:"100%",border:`1.5px solid ${C.border}`,borderRadius:11,padding:"10px 12px 10px 34px",fontSize:13,background:C.lgray,color:C.dark,fontFamily:"inherit",outline:"none"}}/>
      </div>

      {/* List */}
      {sorted.length===0?<Empty emoji="📅"title={items.length===0?"Estoque vazio":"Nenhum item neste filtro"}sub={items.length===0?"Registre itens comprados com data de validade para receber alertas automáticos.":"Tente outro filtro ou adicione novos itens."}action={items.length===0?"Adicionar item":null}onAction={items.length===0?openNew:null}/>:
      sorted.map((item,i)=>{
        const st=item.st;
        return<div key={item.id}className="au"style={{display:"flex",alignItems:"center",gap:12,background:C.white,borderRadius:14,padding:"12px 14px",marginBottom:6,boxShadow:"0 1px 6px rgba(0,0,0,.05)",borderLeft:`4px solid ${st.color}`,cursor:"pointer",animationDelay:`${i*.03}s`}}onClick={()=>openEdit(item)}>
          <div style={{width:38,height:38,borderRadius:10,background:dark?st.bgD:st.bg,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,flexShrink:0}}>{st.emoji}</div>
          <div style={{flex:1,minWidth:0}}>
            <p style={{fontSize:13,fontWeight:700,color:C.dark,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{item.nome}</p>
            <p style={{fontSize:11,color:C.gray}}>{item.categoria}{item.quantidade?" · "+item.quantidade+" "+item.unidade:""}</p>
          </div>
          <div style={{textAlign:"right",flexShrink:0}}>
            <span style={{fontSize:11,fontWeight:700,color:st.color}}>{st.label}</span>
            {item.custo>0&&<p style={{fontFamily:"'DM Mono',monospace",fontSize:11,color:C.gray}}>{fmt(item.custo)}</p>}
          </div>
          <button onClick={e=>{e.stopPropagation();onDelete(item.id);}}style={{background:C.rL,border:"none",borderRadius:8,padding:"6px",cursor:"pointer",flexShrink:0}}><Trash2 size={13}color={C.rred}/></button>
        </div>;
      })}

      {items.length>0&&<Btn onClick={openNew}icon={<Plus size={16}/>}variant="ghost"style={{marginTop:8}}>Adicionar item</Btn>}
    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  🔄 COMPARADOR DE PERÍODOS — mês a mês                                    */
/* ══════════════════════════════════════════════════════════════════════════ */
function ComparadorPeriodosScreen({sales,nav}){
  const C=useC();const t=useContext(ThemeCtx);
  const dark=t==="dark";

  // Gerar lista de meses disponíveis
  const mNames=["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
  const monthKeys=new Set();
  (sales||[]).forEach(s=>{if(s.date)monthKeys.add(s.date.slice(0,7));});
  const availableMonths=[...monthKeys].sort().reverse();

  // Default: último mês vs anterior
  const [mesA,setMesA]=useState(availableMonths[0]||"");
  const [mesB,setMesB]=useState(availableMonths[1]||"");

  function calcMes(key){
    const ms=(sales||[]).filter(s=>s.date?.startsWith(key));
    const receita=ms.reduce((s,v)=>s+(v.totalReceita||0),0);
    const lucro=ms.reduce((s,v)=>s+(v.totalLucro||0),0);
    const custo=ms.reduce((s,v)=>s+(v.totalCusto||0),0);
    const pedidos=ms.reduce((s,v)=>s+(v.totalItens||0),0);
    const vendas=ms.length;
    const cmv=receita>0?(custo/receita)*100:0;
    const margem=receita>0?(lucro/receita)*100:0;
    const ticket=pedidos>0?receita/pedidos:0;
    return{receita,lucro,custo,pedidos,vendas,cmv,margem,ticket};
  }
  const dA=calcMes(mesA);
  const dB=calcMes(mesB);

  function fmtMonth(key){
    if(!key)return"—";
    const[y,m]=key.split("-");
    return`${mNames[+m-1]||m} ${y}`;
  }

  function DiffBadge({a,b,invert}){
    if(!b||b===0)return null;
    const diff=((a-b)/Math.abs(b))*100;
    const up=invert?diff<0:diff>0;
    const color=up?C.green:C.rred;
    return<span style={{fontSize:10,fontWeight:700,color,marginLeft:4}}>{up?"↑":"↓"}{Math.abs(diff).toFixed(0)}%</span>;
  }

  function CompareRow({label,valA,valB,format,invert}){
    const fmtV=v=>format==="pct"?v.toFixed(1)+"%":format==="int"?Math.round(v)+"x":fmt(v);
    return<div style={{display:"flex",alignItems:"center",padding:"10px 0",borderBottom:`1px solid ${C.border}`}}>
      <div style={{width:"30%"}}><p style={{fontSize:12,fontWeight:700,color:C.mid}}>{label}</p></div>
      <div style={{width:"35%",textAlign:"right"}}><span style={{fontFamily:"'DM Mono',monospace",fontSize:13,fontWeight:700,color:C.dark}}>{fmtV(valA)}</span></div>
      <div style={{width:"35%",textAlign:"right"}}><span style={{fontFamily:"'DM Mono',monospace",fontSize:13,fontWeight:700,color:C.dark}}>{fmtV(valB)}</span><DiffBadge a={valA}b={valB}invert={invert}/></div>
    </div>;
  }

  // Bar comparison chart
  function CompareBar({label,a,b,colorA,colorB}){
    const max=Math.max(a,b,1);
    return<div style={{marginBottom:12}}>
      <p style={{fontSize:11,fontWeight:700,color:C.gray,marginBottom:4}}>{label}</p>
      <div style={{display:"flex",gap:6,alignItems:"center"}}>
        <div style={{flex:1}}>
          <div style={{background:dark?C.lgray:"#F0F0F2",borderRadius:6,height:10,overflow:"hidden",marginBottom:3}}>
            <div style={{width:(a/max)*100+"%",height:"100%",background:colorA,borderRadius:6,transition:"width .6s"}}/>
          </div>
          <div style={{display:"flex",justifyContent:"space-between"}}>
            <span style={{fontSize:10,color:colorA,fontWeight:700}}>{fmtMonth(mesA)}</span>
            <span style={{fontFamily:"'DM Mono',monospace",fontSize:10,fontWeight:700,color:C.dark}}>{fmt(a)}</span>
          </div>
        </div>
      </div>
      <div style={{display:"flex",gap:6,alignItems:"center",marginTop:4}}>
        <div style={{flex:1}}>
          <div style={{background:dark?C.lgray:"#F0F0F2",borderRadius:6,height:10,overflow:"hidden",marginBottom:3}}>
            <div style={{width:(b/max)*100+"%",height:"100%",background:colorB,borderRadius:6,transition:"width .6s"}}/>
          </div>
          <div style={{display:"flex",justifyContent:"space-between"}}>
            <span style={{fontSize:10,color:colorB,fontWeight:700}}>{fmtMonth(mesB)}</span>
            <span style={{fontFamily:"'DM Mono',monospace",fontSize:10,fontWeight:700,color:C.dark}}>{fmt(b)}</span>
          </div>
        </div>
      </div>
    </div>;
  }

  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title="🔄 Comparador de Períodos"sub="Compare dois meses lado a lado"onBack={()=>nav("more")}/>
    <div style={{padding:14}}>

      {availableMonths.length<1?<Empty emoji="🔄"title="Sem dados suficientes"sub="Registre vendas em pelo menos 1 mês para usar o comparador."action="Registrar venda"onAction={()=>nav("vendas")}/>:<>

      {/* Month selectors */}
      <Card style={{marginBottom:12}}>
        <SectionLabel>Selecionar períodos</SectionLabel>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          <div>
            <label style={{fontSize:10,fontWeight:800,color:"#B3261E",textTransform:"uppercase",letterSpacing:.5,display:"block",marginBottom:4}}>Mês A (atual)</label>
            <select value={mesA}onChange={e=>setMesA(e.target.value)}style={{width:"100%",border:`1.5px solid #B3261E55`,borderRadius:10,padding:"10px 12px",fontSize:13,background:C.lgray,color:C.dark,fontFamily:"inherit",outline:"none",cursor:"pointer"}}>
              {availableMonths.map(m=><option key={m}value={m}>{fmtMonth(m)}</option>)}
            </select>
          </div>
          <div>
            <label style={{fontSize:10,fontWeight:800,color:C.blue,textTransform:"uppercase",letterSpacing:.5,display:"block",marginBottom:4}}>Mês B (comparar)</label>
            <select value={mesB}onChange={e=>setMesB(e.target.value)}style={{width:"100%",border:`1.5px solid ${C.blue}55`,borderRadius:10,padding:"10px 12px",fontSize:13,background:C.lgray,color:C.dark,fontFamily:"inherit",outline:"none",cursor:"pointer"}}>
              <option value="">— Selecione —</option>
              {availableMonths.filter(m=>m!==mesA).map(m=><option key={m}value={m}>{fmtMonth(m)}</option>)}
            </select>
          </div>
        </div>
      </Card>

      {/* Comparison header */}
      <div style={{display:"flex",alignItems:"center",padding:"0 4px",marginBottom:8}}>
        <div style={{width:"30%"}}/>
        <div style={{width:"35%",textAlign:"right"}}><span style={{fontSize:10,fontWeight:800,color:"#B3261E",textTransform:"uppercase",letterSpacing:.5}}>{fmtMonth(mesA).split(" ")[0]?.slice(0,3)}</span></div>
        <div style={{width:"35%",textAlign:"right"}}><span style={{fontSize:10,fontWeight:800,color:C.blue,textTransform:"uppercase",letterSpacing:.5}}>{mesB?fmtMonth(mesB).split(" ")[0]?.slice(0,3):"—"}</span></div>
      </div>

      {/* Data table */}
      <Card style={{marginBottom:12}}>
        <CompareRow label="Receita"valA={dA.receita}valB={dB.receita}/>
        <CompareRow label="Lucro"valA={dA.lucro}valB={dB.lucro}/>
        <CompareRow label="Custo"valA={dA.custo}valB={dB.custo}invert/>
        <CompareRow label="CMV"valA={dA.cmv}valB={dB.cmv}format="pct"invert/>
        <CompareRow label="Margem"valA={dA.margem}valB={dB.margem}format="pct"/>
        <CompareRow label="Pedidos"valA={dA.pedidos}valB={dB.pedidos}format="int"/>
        <CompareRow label="Ticket médio"valA={dA.ticket}valB={dB.ticket}/>
        <CompareRow label="Dias de venda"valA={dA.vendas}valB={dB.vendas}format="int"/>
      </Card>

      {/* Visual bars */}
      {mesB&&<Card style={{marginBottom:12}}>
        <SectionLabel>Comparação visual</SectionLabel>
        <CompareBar label="Receita"a={dA.receita}b={dB.receita}colorA="#B3261E"colorB={C.blue}/>
        <CompareBar label="Lucro"a={dA.lucro}b={dB.lucro}colorA="#16A34A"colorB="#0891B2"/>
        <CompareBar label="Custo"a={dA.custo}b={dB.custo}colorA="#EF4444"colorB="#F97316"/>
      </Card>}

      {/* Insight */}
      {mesB&&dA.receita>0&&dB.receita>0&&<Card>
        <SectionLabel>💡 Análise</SectionLabel>
        <div style={{display:"grid",gap:8}}>
          {dA.receita>dB.receita?
            <p style={{fontSize:12,color:C.mid,lineHeight:1.6}}>A receita de <b style={{color:"#B3261E"}}>{fmtMonth(mesA)}</b> foi <b style={{color:C.green}}>{((dA.receita-dB.receita)/dB.receita*100).toFixed(0)}% maior</b> que {fmtMonth(mesB)}. {dA.margem>dB.margem?"A margem também melhorou — ótimo sinal!":"Porém a margem caiu — fique atento aos custos."}</p>:
            <p style={{fontSize:12,color:C.mid,lineHeight:1.6}}>A receita de <b style={{color:"#B3261E"}}>{fmtMonth(mesA)}</b> foi <b style={{color:C.rred}}>{((dB.receita-dA.receita)/dB.receita*100).toFixed(0)}% menor</b> que {fmtMonth(mesB)}. {dA.margem>dB.margem?"Pelo menos a margem melhorou — custos mais controlados.":"A margem também caiu — hora de revisar preços e custos."}</p>
          }
          {dA.cmv>45&&<p style={{fontSize:12,color:C.rred,lineHeight:1.6}}>⚠️ CMV acima de 45% em {fmtMonth(mesA)} — mais da metade da receita vai para custos.</p>}
        </div>
      </Card>}
      </>}
    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  📋 RESUMO SEMANAL                                                         */
/* ══════════════════════════════════════════════════════════════════════════ */
function ResumoSemanalScreen({products,sales,goals,estoque,nav}){
  const C=useC();const t=useContext(ThemeCtx);const A=useAccent();
  const dark=t==="dark";
  const active=products.filter(p=>!p.arquivado);

  // Calcular dados da semana (últimos 7 dias)
  const days=[];
  for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);days.push(d.toISOString().slice(0,10));}
  const semanaVendas=(sales||[]).filter(s=>s.date>=days[0]&&s.date<=days[6]);
  const recSemana=semanaVendas.reduce((s,v)=>s+(v.totalReceita||0),0);
  const lucSemana=semanaVendas.reduce((s,v)=>s+(v.totalLucro||0),0);
  const cusSemana=semanaVendas.reduce((s,v)=>s+(v.totalCusto||0),0);
  const pedSemana=semanaVendas.reduce((s,v)=>s+(v.totalItens||0),0);
  const cmvSemana=recSemana>0?(cusSemana/recSemana*100):0;
  const margemSemana=recSemana>0?(lucSemana/recSemana*100):0;

  // Semana anterior para comparação
  const prevDays=[];
  for(let i=13;i>=7;i--){const d=new Date();d.setDate(d.getDate()-i);prevDays.push(d.toISOString().slice(0,10));}
  const prevVendas=(sales||[]).filter(s=>s.date>=prevDays[0]&&s.date<=prevDays[6]);
  const recPrev=prevVendas.reduce((s,v)=>s+(v.totalReceita||0),0);
  const lucPrev=prevVendas.reduce((s,v)=>s+(v.totalLucro||0),0);

  // Tendências
  const trendRec=recPrev>0?((recSemana-recPrev)/recPrev*100):0;
  const trendLuc=lucPrev>0?((lucSemana-lucPrev)/lucPrev*100):0;

  // Top vendidos da semana
  const popMap={};
  semanaVendas.forEach(s=>{(s.items||[]).forEach(it=>{popMap[it.nome]=(popMap[it.nome]||0)+it.qtd;});});
  const topVendidos=Object.entries(popMap).sort((a,b)=>b[1]-a[1]).slice(0,5);

  // Melhor dia
  const dayData=days.map(d=>{
    const dv=semanaVendas.filter(s=>s.date===d);
    return{d,rec:dv.reduce((s,v)=>s+(v.totalReceita||0),0),luc:dv.reduce((s,v)=>s+(v.totalLucro||0),0)};
  });
  const melhorDia=dayData.reduce((a,b)=>a.rec>b.rec?a:b,{d:"",rec:0});

  // Estoque alertas
  const estItems=(estoque||[]).map(e=>({...e,st:estoqueStatus(e)}));
  const vencidos=estItems.filter(e=>["vencido","hoje","critico","proximo"].includes(e.st.key));

  // Meta progresso
  const thisMonth=new Date().toISOString().slice(0,7);
  const mesReceita=(sales||[]).filter(s=>s.date?.startsWith(thisMonth)).reduce((s,v)=>s+(v.totalReceita||0),0);
  const metaProg=goals?.metaReceita&&+goals.metaReceita>0?(mesReceita/+goals.metaReceita*100):0;

  // Destaques automáticos
  const destaques=[];
  if(recSemana>0){
    if(trendRec>10)destaques.push({emoji:"🚀",text:`Receita subiu ${trendRec.toFixed(0)}% vs semana anterior`,color:C.green});
    else if(trendRec<-10)destaques.push({emoji:"📉",text:`Receita caiu ${Math.abs(trendRec).toFixed(0)}% vs semana anterior`,color:C.rred});
    else destaques.push({emoji:"📊",text:`Receita estável vs semana anterior`,color:C.blue});
  }
  if(margemSemana>=25)destaques.push({emoji:"💚",text:`Margem saudável: ${margemSemana.toFixed(0)}%`,color:C.green});
  else if(margemSemana>0)destaques.push({emoji:"⚠️",text:`Margem baixa: ${margemSemana.toFixed(0)}% — revise custos`,color:C.yellow});
  if(cmvSemana>45)destaques.push({emoji:"🔴",text:`CMV alto: ${cmvSemana.toFixed(0)}% da receita vai para custos`,color:C.rred});
  if(vencidos.length>0)destaques.push({emoji:"📅",text:`${vencidos.length} item(ns) no estoque precisam de atenção`,color:C.yellow});
  if(metaProg>=80)destaques.push({emoji:"🎯",text:`Meta ${metaProg.toFixed(0)}% concluída — quase lá!`,color:C.green});
  if(topVendidos.length>0)destaques.push({emoji:"⭐",text:`Mais vendido: ${topVendidos[0][0]} (${topVendidos[0][1]} un)`,color:A.primary});
  if(melhorDia.rec>0){
    const diaLabel=new Date(melhorDia.d+"T12:00:00").toLocaleDateString("pt-BR",{weekday:"long"});
    destaques.push({emoji:"📈",text:`Melhor dia: ${diaLabel} (${fmt(melhorDia.rec)})`,color:C.blue});
  }

  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title="📋 Resumo Semanal"sub={`${days[0].slice(8,10)}/${days[0].slice(5,7)} a ${days[6].slice(8,10)}/${days[6].slice(5,7)}`}onBack={()=>nav("more")}/>
    <div style={{padding:14}}>

      {semanaVendas.length===0?<Empty emoji="📋"title="Sem vendas esta semana"sub="Registre vendas diárias para ver o resumo semanal completo."action="Registrar venda"onAction={()=>nav("vendas")}/>:<>

      {/* Hero KPIs */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:12}}>
        <Card style={{padding:"14px 12px",background:`linear-gradient(145deg,${A.primary}12,transparent)`}}>
          <p style={{fontSize:10,fontWeight:800,color:C.gray,textTransform:"uppercase",letterSpacing:.5}}>Receita</p>
          <p style={{fontFamily:"'Syne',sans-serif",fontSize:22,fontWeight:900,color:C.dark}}>{fmt(recSemana)}</p>
          {trendRec!==0&&<span style={{fontSize:11,fontWeight:700,color:trendRec>0?C.green:C.rred}}>{trendRec>0?"↑":"↓"} {Math.abs(trendRec).toFixed(0)}%</span>}
        </Card>
        <Card style={{padding:"14px 12px",background:`linear-gradient(145deg,${C.green}12,transparent)`}}>
          <p style={{fontSize:10,fontWeight:800,color:C.green,textTransform:"uppercase",letterSpacing:.5}}>Lucro</p>
          <p style={{fontFamily:"'Syne',sans-serif",fontSize:22,fontWeight:900,color:C.green}}>{fmt(lucSemana)}</p>
          {trendLuc!==0&&<span style={{fontSize:11,fontWeight:700,color:trendLuc>0?C.green:C.rred}}>{trendLuc>0?"↑":"↓"} {Math.abs(trendLuc).toFixed(0)}%</span>}
        </Card>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:14}}>
        {[["CMV",cmvSemana.toFixed(0)+"%",cmvSemana<=35?C.green:cmvSemana<=50?C.yellow:C.rred],
          ["Margem",margemSemana.toFixed(0)+"%",margemSemana>=25?C.green:margemSemana>=15?C.yellow:C.rred],
          ["Pedidos",pedSemana+"x",C.blue]].map(([l,v,fg])=>(
          <Card key={l}style={{padding:"10px 8px",textAlign:"center"}}>
            <p style={{fontFamily:"'DM Mono',monospace",fontSize:16,fontWeight:700,color:fg}}>{v}</p>
            <p style={{fontSize:9,color:C.gray}}>{l}</p>
          </Card>
        ))}
      </div>

      {/* Destaques */}
      <Card style={{marginBottom:12}}>
        <SectionLabel>Destaques da semana</SectionLabel>
        {destaques.map((d,i)=>(
          <div key={i}style={{display:"flex",gap:10,alignItems:"center",padding:"8px 0",borderBottom:i<destaques.length-1?`1px solid ${C.border}`:"none"}}>
            <span style={{fontSize:18,flexShrink:0}}>{d.emoji}</span>
            <p style={{fontSize:13,color:C.dark,fontWeight:600,lineHeight:1.4}}>{d.text}</p>
          </div>
        ))}
      </Card>

      {/* Top vendidos */}
      {topVendidos.length>0&&<Card style={{marginBottom:12}}>
        <SectionLabel>Mais vendidos da semana</SectionLabel>
        {topVendidos.map(([nome,qtd],i)=>{
          const maxQ=topVendidos[0][1];
          return<div key={nome}style={{display:"flex",alignItems:"center",gap:10,padding:"8px 0",borderBottom:i<topVendidos.length-1?`1px solid ${C.border}`:"none"}}>
            <div style={{width:22,height:22,borderRadius:6,background:i===0?A.primary+"22":C.lgray,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:800,color:i===0?A.primary:C.gray,flexShrink:0}}>{i+1}</div>
            <div style={{flex:1,minWidth:0}}>
              <p style={{fontSize:13,fontWeight:700,color:C.dark,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{nome}</p>
              <div style={{height:4,borderRadius:2,background:C.lgray,overflow:"hidden",marginTop:3}}>
                <div style={{width:(qtd/maxQ*100)+"%",height:"100%",background:i===0?A.primary:C.gray,borderRadius:2}}/>
              </div>
            </div>
            <span style={{fontFamily:"'DM Mono',monospace",fontSize:13,fontWeight:700,color:C.dark,flexShrink:0}}>{qtd}x</span>
          </div>;
        })}
      </Card>}

      {/* Daily breakdown mini bars */}
      <Card style={{marginBottom:12}}>
        <SectionLabel>Receita por dia</SectionLabel>
        {(()=>{
          const maxR=Math.max(1,...dayData.map(d=>d.rec));
          return dayData.map((d,i)=>{
            const lbl=new Date(d.d+"T12:00:00").toLocaleDateString("pt-BR",{weekday:"short",day:"2-digit"}).replace(".","");
            const isMax=d.d===melhorDia.d&&d.rec>0;
            return<div key={d.d}style={{display:"flex",alignItems:"center",gap:8,marginBottom:6}}>
              <span style={{fontSize:11,fontWeight:isMax?800:600,color:isMax?A.primary:C.gray,width:50,flexShrink:0}}>{lbl}</span>
              <div style={{flex:1,height:8,borderRadius:4,background:C.lgray,overflow:"hidden"}}>
                <div style={{width:(d.rec/maxR*100)+"%",height:"100%",background:isMax?A.primary:(dark?"#475569":"#CBD5E1"),borderRadius:4,transition:"width .4s"}}/>
              </div>
              <span style={{fontFamily:"'DM Mono',monospace",fontSize:11,fontWeight:700,color:d.rec>0?C.dark:C.gray,width:60,textAlign:"right",flexShrink:0}}>{d.rec>0?fmt(d.rec):"—"}</span>
            </div>;
          });
        })()}
      </Card>

      {/* Quick links */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
        <Btn variant="ghost"onClick={()=>nav("historicoLucro")}style={{fontSize:12}}>📈 Histórico completo</Btn>
        <Btn variant="ghost"onClick={()=>nav("comparadorPeriodos")}style={{fontSize:12}}>🔄 Comparar meses</Btn>
      </div>
      </>}
    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  🏪 PERFIL DO NEGÓCIO                                                      */
/* ══════════════════════════════════════════════════════════════════════════ */
function PerfilNegocioScreen({settings,onSave,nav}){
  const C=useC();const t=useContext(ThemeCtx);
  const dark=t==="dark";
  const [nome,setNome]=useState(settings.nomeNegocio||"");
  const [tipo,setTipo]=useState(settings.tipoNegocio||"");
  const [endereco,setEndereco]=useState(settings.endereco||"");
  const [telefone,setTelefone]=useState(settings.telefone||"");
  const [instagram,setInstagram]=useState(settings.instagram||"");
  const [horario,setHorario]=useState(settings.horarioFunc||"");

  const tipos=["Esfiharia","Hamburgueria","Pizzaria","Marmitaria","Açaiteria","Pastelaria","Lanchonete","Restaurante","Doceria","Padaria","Food Truck","Outro"];

  function salvar(){
    onSave({...settings,nomeNegocio:nome.trim(),tipoNegocio:tipo,endereco:endereco.trim(),telefone:telefone.trim(),instagram:instagram.trim(),horarioFunc:horario.trim()});
    nav("more");
  }

  // Completude do perfil
  const fields=[nome,tipo,endereco,telefone];
  const preenchidos=fields.filter(f=>f&&f.trim().length>0).length;
  const pctCompleto=Math.round((preenchidos/fields.length)*100);

  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title="🏪 Perfil do Negócio"sub="Dados do seu estabelecimento"onBack={()=>nav("more")}
      right={<button onClick={salvar}style={{background:"rgba(255,255,255,.2)",border:"none",borderRadius:10,padding:"8px 14px",fontSize:13,fontWeight:700,color:"#fff",cursor:"pointer",fontFamily:"inherit"}}><Save size={14}style={{marginRight:4,verticalAlign:"middle"}}/>Salvar</button>}/>
    <div style={{padding:14}}>

      {/* Completude */}
      <Card style={{marginBottom:12,background:`linear-gradient(145deg,${pctCompleto>=75?C.green:pctCompleto>=50?C.yellow:C.rred}15,transparent)`}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
          <div>
            <p style={{fontSize:11,fontWeight:800,color:C.gray,textTransform:"uppercase",letterSpacing:1}}>Perfil</p>
            <p style={{fontFamily:"'Syne',sans-serif",fontSize:28,fontWeight:900,color:pctCompleto>=75?C.green:pctCompleto>=50?C.yellow:C.rred}}>{pctCompleto}%</p>
          </div>
          <p style={{fontSize:12,color:C.gray}}>{preenchidos} de {fields.length} campos</p>
        </div>
        <div style={{height:6,borderRadius:3,background:C.lgray,overflow:"hidden"}}>
          <div style={{width:pctCompleto+"%",height:"100%",background:pctCompleto>=75?C.green:pctCompleto>=50?C.yellow:C.rred,borderRadius:3,transition:"width .6s"}}/>
        </div>
      </Card>

      {/* Preview card */}
      {nome&&<Card style={{marginBottom:12,background:"linear-gradient(145deg,#B3261E 0%,#8B1A14 60%,#5C1009 100%)",border:"none",position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",top:-20,right:-20,width:100,height:100,borderRadius:"50%",background:"rgba(255,255,255,.06)"}}/>
        <div style={{position:"relative",zIndex:1,color:"#fff"}}>
          <div style={{display:"flex",alignItems:"center",gap:14,marginBottom:8}}>
            <div style={{width:52,height:52,borderRadius:14,background:"rgba(255,255,255,.18)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:24,flexShrink:0}}>🏪</div>
            <div>
              <p style={{fontFamily:"'Syne',sans-serif",fontSize:20,fontWeight:900,letterSpacing:-.5}}>{nome}</p>
              {tipo&&<p style={{fontSize:12,opacity:.8}}>{tipo}</p>}
            </div>
          </div>
          {endereco&&<p style={{fontSize:12,opacity:.75,marginBottom:2}}>📍 {endereco}</p>}
          {telefone&&<p style={{fontSize:12,opacity:.75,marginBottom:2}}>📞 {telefone}</p>}
          {instagram&&<p style={{fontSize:12,opacity:.75,marginBottom:2}}>📸 {instagram}</p>}
          {horario&&<p style={{fontSize:12,opacity:.75}}>🕐 {horario}</p>}
        </div>
      </Card>}

      {/* Form */}
      <Card style={{marginBottom:12}}>
        <SectionLabel>Informações básicas</SectionLabel>
        <Field label="Nome do negócio *"type="text"value={nome}onChange={setNome}placeholder="Ex: Esfihas da Rafa"/>
        <div style={{marginBottom:12}}>
          <label style={{fontSize:12,fontWeight:700,color:C.mid,textTransform:"uppercase",letterSpacing:.3,display:"block",marginBottom:6}}>Tipo de negócio</label>
          <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
            {tipos.map(tp=>(
              <button key={tp}onClick={()=>setTipo(tipo===tp?"":tp)}style={{border:`1.5px solid ${tipo===tp?"#B3261E":C.border}`,borderRadius:10,padding:"7px 12px",fontSize:11,fontWeight:700,background:tipo===tp?C.redL:C.lgray,color:tipo===tp?"#B3261E":C.gray,cursor:"pointer",fontFamily:"inherit"}}>{tp}</button>
            ))}
          </div>
        </div>
      </Card>

      <Card style={{marginBottom:12}}>
        <SectionLabel>Contato e localização</SectionLabel>
        <Field label="Endereço"type="text"value={endereco}onChange={setEndereco}placeholder="Rua, número, bairro, cidade"/>
        <Field label="Telefone / WhatsApp"type="text"value={telefone}onChange={setTelefone}placeholder="(11) 99999-9999"/>
        <Field label="Instagram"type="text"value={instagram}onChange={setInstagram}placeholder="@seunegocio"/>
        <Field label="Horário de funcionamento"type="text"value={horario}onChange={setHorario}placeholder="Seg-Sex 11h-23h, Sáb-Dom 11h-00h"/>
      </Card>

      <Card style={{marginBottom:12}}>
        <SectionLabel>💡 Para que serve</SectionLabel>
        <div style={{display:"grid",gap:8}}>
          {[
            ["📑","Relatórios","Seus dados aparecem no relatório do negócio"],
            ["🖥️","Cardápio digital","Nome e contato exibidos no modo cardápio"],
            ["📤","Compartilhamento","Informações incluídas ao compartilhar"],
          ].map(([e,t,s])=>(
            <div key={t}style={{display:"flex",gap:8,alignItems:"center"}}>
              <span style={{fontSize:14}}>{e}</span>
              <div><p style={{fontSize:12,fontWeight:700,color:C.dark}}>{t}</p><p style={{fontSize:11,color:C.gray}}>{s}</p></div>
            </div>
          ))}
        </div>
      </Card>

      <Btn onClick={salvar}icon={<Save size={16}/>}>Salvar perfil</Btn>
    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  📈 HISTÓRICO DE LUCRO — Evolução diária/semanal/mensal                    */
/* ══════════════════════════════════════════════════════════════════════════ */
function HistoricoLucroScreen({sales,goals,nav}){
  const C=useC();const t=useContext(ThemeCtx);
  const dark=t==="dark";
  const [periodo,setPeriodo]=useState("diario"); // diario | semanal | mensal

  const allSales=[...(sales||[])].sort((a,b)=>(a.date||"").localeCompare(b.date||""));

  // ── Daily data (last 30 days) ────────────────────────────────────────
  function getDailyData(){
    const days=[];
    for(let i=29;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);days.push(d.toISOString().slice(0,10));}
    return days.map(d=>{
      const ds=allSales.filter(s=>s.date===d);
      return{label:new Date(d+"T12:00:00").getDate()+"",fullLabel:new Date(d+"T12:00:00").toLocaleDateString("pt-BR",{day:"2-digit",month:"short"}).replace(".",""),
        receita:ds.reduce((s,v)=>s+(v.totalReceita||0),0),lucro:ds.reduce((s,v)=>s+(v.totalLucro||0),0),custo:ds.reduce((s,v)=>s+(v.totalCusto||0),0),pedidos:ds.reduce((s,v)=>s+(v.totalItens||0),0)};
    });
  }

  // ── Weekly data (last 12 weeks) ──────────────────────────────────────
  function getWeeklyData(){
    const weeks=[];
    for(let w=11;w>=0;w--){
      const end=new Date();end.setDate(end.getDate()-w*7);
      const start=new Date(end);start.setDate(start.getDate()-6);
      const startStr=start.toISOString().slice(0,10);
      const endStr=end.toISOString().slice(0,10);
      const ws=allSales.filter(s=>s.date>=startStr&&s.date<=endStr);
      weeks.push({label:`S${12-w}`,fullLabel:`${start.getDate()}/${start.getMonth()+1} - ${end.getDate()}/${end.getMonth()+1}`,
        receita:ws.reduce((s,v)=>s+(v.totalReceita||0),0),lucro:ws.reduce((s,v)=>s+(v.totalLucro||0),0),custo:ws.reduce((s,v)=>s+(v.totalCusto||0),0),pedidos:ws.reduce((s,v)=>s+(v.totalItens||0),0)});
    }
    return weeks;
  }

  // ── Monthly data (last 6 months) ─────────────────────────────────────
  function getMonthlyData(){
    const months=[];
    const mNames=["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"];
    for(let m=5;m>=0;m--){
      const d=new Date();d.setMonth(d.getMonth()-m);
      const key=d.toISOString().slice(0,7);
      const ms=allSales.filter(s=>s.date?.startsWith(key));
      months.push({label:mNames[d.getMonth()],fullLabel:mNames[d.getMonth()]+" "+d.getFullYear(),
        receita:ms.reduce((s,v)=>s+(v.totalReceita||0),0),lucro:ms.reduce((s,v)=>s+(v.totalLucro||0),0),custo:ms.reduce((s,v)=>s+(v.totalCusto||0),0),pedidos:ms.reduce((s,v)=>s+(v.totalItens||0),0)});
    }
    return months;
  }

  const data=periodo==="diario"?getDailyData():periodo==="semanal"?getWeeklyData():getMonthlyData();
  const totalReceita=data.reduce((s,d)=>s+d.receita,0);
  const totalLucro=data.reduce((s,d)=>s+d.lucro,0);
  const totalCusto=data.reduce((s,d)=>s+d.custo,0);
  const totalPedidos=data.reduce((s,d)=>s+d.pedidos,0);
  const margemPct=totalReceita>0?(totalLucro/totalReceita)*100:0;
  const maxRec=Math.max(1,...data.map(d=>d.receita));
  const maxLuc=Math.max(1,...data.map(d=>d.lucro));

  // ── SVG Line Chart ───────────────────────────────────────────────────
  function LineChart({dataKey,color,label}){
    const W=320,H=120,pad={t:14,r:10,b:28,l:42};
    const cW=W-pad.l-pad.r,cH=H-pad.t-pad.b;
    const vals=data.map(d=>d[dataKey]);
    const maxV=Math.max(1,...vals);
    const toX=i=>pad.l+(i/(data.length-1||1))*cW;
    const toY=v=>pad.t+cH-(v/maxV)*cH;
    const pts=vals.map((v,i)=>({x:toX(i),y:toY(v),v}));
    if(vals.every(v=>v===0))return<div style={{textAlign:"center",padding:"20px",color:C.gray,fontSize:12}}>Sem dados para este período</div>;
    const line=pts.map((p,i)=>`${i===0?"M":"L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
    const area=`${line} L${pts[pts.length-1].x.toFixed(1)},${pad.t+cH} L${pts[0].x.toFixed(1)},${pad.t+cH} Z`;
    const gradId="lc"+dataKey+Math.random().toString(36).slice(2,5);
    return<svg width="100%"viewBox={`0 0 ${W} ${H}`}style={{overflow:"visible"}}>
      <defs><linearGradient id={gradId}x1="0"y1="0"x2="0"y2="1"><stop offset="0%"stopColor={color}stopOpacity=".25"/><stop offset="100%"stopColor={color}stopOpacity="0"/></linearGradient></defs>
      {/* Grid lines */}
      {[0,.25,.5,.75,1].map(p=>{const y=pad.t+cH*(1-p);return<g key={p}><line x1={pad.l}y1={y}x2={W-pad.r}y2={y}stroke={dark?"#1E293B":"#F0F0F2"}strokeWidth={1}/><text x={pad.l-4}y={y+3}textAnchor="end"style={{fontSize:8,fill:dark?"#475569":"#9CA3AF"}}>{(maxV*p/1000).toFixed(1)}k</text></g>;})}
      {/* Area + Line */}
      <path d={area}fill={`url(#${gradId})`}/>
      <path d={line}fill="none"stroke={color}strokeWidth={2.5}strokeLinecap="round"strokeLinejoin="round"/>
      {/* Dots */}
      {pts.map((p,i)=><circle key={i}cx={p.x}cy={p.y}r={i===pts.length-1?5:3}fill={i===pts.length-1?color:C.white}stroke={color}strokeWidth={i===pts.length-1?0:2}/>)}
      {/* Last value */}
      {pts.length>0&&pts[pts.length-1].v>0&&<text x={pts[pts.length-1].x}y={pts[pts.length-1].y-9}textAnchor="middle"style={{fontSize:9,fill:color,fontWeight:700}}>{fmt(pts[pts.length-1].v)}</text>}
      {/* X labels */}
      {data.map((d,i)=>{
        const show=data.length<=12||i%Math.ceil(data.length/8)===0||i===data.length-1;
        if(!show)return null;
        return<text key={i}x={toX(i)}y={H-4}textAnchor="middle"style={{fontSize:8,fill:dark?"#475569":"#9CA3AF"}}>{d.label}</text>;
      })}
    </svg>;
  }

  // ── Bar Chart ────────────────────────────────────────────────────────
  function BarChart(){
    const W=320,H=100,pad={t:10,r:6,b:24,l:6};
    const cW=W-pad.l-pad.r,cH=H-pad.t-pad.b;
    const maxV=Math.max(1,...data.map(d=>d.lucro));
    const barW=Math.min(24,(cW-data.length*2)/data.length);
    const gap=(cW-barW*data.length)/(data.length+1);
    if(data.every(d=>d.lucro===0))return null;
    return<svg width="100%"viewBox={`0 0 ${W} ${H}`}style={{overflow:"visible"}}>
      {data.map((d,i)=>{
        const x=pad.l+gap+(barW+gap)*i;
        const h=Math.max(1,(d.lucro/maxV)*cH);
        const isLast=i===data.length-1;
        return<g key={i}>
          <rect x={x}y={pad.t+cH-h}width={barW}height={h}rx={3}fill={d.lucro>0?(isLast?"#16A34A":(dark?"#334155":"#D1D5DB")):"#EF4444"}opacity={isLast?1:.7}/>
          {data.length<=14&&<text x={x+barW/2}y={H-4}textAnchor="middle"style={{fontSize:7,fill:dark?"#64748B":"#9CA3AF"}}>{d.label}</text>}
        </g>;
      })}
    </svg>;
  }

  // ── Trend arrow ──────────────────────────────────────────────────────
  const last2=data.slice(-2);
  const trendRec=last2.length===2&&last2[0].receita>0?(last2[1].receita-last2[0].receita)/last2[0].receita*100:0;
  const trendLuc=last2.length===2&&last2[0].lucro>0?(last2[1].lucro-last2[0].lucro)/last2[0].lucro*100:0;

  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title="📈 Histórico de Lucro"sub="Evolução financeira do seu negócio"onBack={()=>nav("more")}/>
    <div style={{padding:14}}>

      {allSales.length===0?<Empty emoji="📈"title="Sem vendas registradas"sub="Registre vendas diárias para acompanhar a evolução do seu lucro."action="Registrar venda"onAction={()=>nav("vendas")}/>:<>

      {/* Período selector */}
      <div style={{display:"flex",gap:6,marginBottom:14}}>
        {[["diario","Diário (30d)"],["semanal","Semanal (12s)"],["mensal","Mensal (6m)"]].map(([k,l])=>(
          <button key={k}onClick={()=>setPeriodo(k)}style={{flex:1,border:`1.5px solid ${periodo===k?"#B3261E":C.border}`,borderRadius:10,padding:"9px 4px",fontSize:11,fontWeight:700,background:periodo===k?C.redL:C.lgray,color:periodo===k?"#B3261E":C.gray,cursor:"pointer",fontFamily:"inherit"}}>{l}</button>
        ))}
      </div>

      {/* KPI cards */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:14}}>
        <Card style={{padding:"12px 10px"}}>
          <p style={{fontSize:10,fontWeight:800,color:C.gray,textTransform:"uppercase",letterSpacing:.5,marginBottom:2}}>Receita total</p>
          <p style={{fontFamily:"'Syne',sans-serif",fontSize:20,fontWeight:900,color:C.dark}}>{fmt(totalReceita)}</p>
          {trendRec!==0&&<div style={{display:"flex",alignItems:"center",gap:4,marginTop:4}}>
            <span style={{fontSize:11,color:trendRec>0?C.green:C.rred,fontWeight:700}}>{trendRec>0?"↑":"↓"} {Math.abs(trendRec).toFixed(0)}%</span>
            <span style={{fontSize:10,color:C.gray}}>vs anterior</span>
          </div>}
        </Card>
        <Card style={{padding:"12px 10px"}}>
          <p style={{fontSize:10,fontWeight:800,color:C.green,textTransform:"uppercase",letterSpacing:.5,marginBottom:2}}>Lucro total</p>
          <p style={{fontFamily:"'Syne',sans-serif",fontSize:20,fontWeight:900,color:C.green}}>{fmt(totalLucro)}</p>
          {trendLuc!==0&&<div style={{display:"flex",alignItems:"center",gap:4,marginTop:4}}>
            <span style={{fontSize:11,color:trendLuc>0?C.green:C.rred,fontWeight:700}}>{trendLuc>0?"↑":"↓"} {Math.abs(trendLuc).toFixed(0)}%</span>
            <span style={{fontSize:10,color:C.gray}}>vs anterior</span>
          </div>}
        </Card>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:14}}>
        {[
          ["Custo total",fmt(totalCusto),C.rred],
          ["Margem",margemPct.toFixed(1)+"%",margemPct>=25?C.green:margemPct>=15?C.yellow:C.rred],
          ["Pedidos",totalPedidos+"x",C.blue],
        ].map(([l,v,fg])=>(
          <Card key={l}style={{padding:"10px 8px",textAlign:"center"}}>
            <p style={{fontFamily:"'DM Mono',monospace",fontSize:15,fontWeight:700,color:fg}}>{v}</p>
            <p style={{fontSize:9,color:C.gray}}>{l}</p>
          </Card>
        ))}
      </div>

      {/* Receita chart */}
      <Card style={{marginBottom:12}}>
        <SectionLabel>Receita — {periodo==="diario"?"30 dias":periodo==="semanal"?"12 semanas":"6 meses"}</SectionLabel>
        <LineChart dataKey="receita"color="#B3261E"label="Receita"/>
      </Card>

      {/* Lucro chart */}
      <Card style={{marginBottom:12}}>
        <SectionLabel>Lucro líquido</SectionLabel>
        <LineChart dataKey="lucro"color="#16A34A"label="Lucro"/>
      </Card>

      {/* Lucro bar chart */}
      <Card style={{marginBottom:12}}>
        <SectionLabel>Lucro por período</SectionLabel>
        <BarChart/>
      </Card>

      {/* Detail table */}
      <Card style={{marginBottom:12}}>
        <SectionLabel>Detalhamento</SectionLabel>
        <div style={{overflowX:"auto"}}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:0,fontSize:10,fontWeight:700,color:C.gray,textTransform:"uppercase",letterSpacing:.5,paddingBottom:6,borderBottom:`1px solid ${C.border}`}}>
            <span>Período</span><span style={{textAlign:"right"}}>Receita</span><span style={{textAlign:"right"}}>Lucro</span><span style={{textAlign:"right"}}>Margem</span>
          </div>
          {[...data].reverse().slice(0,15).map((d,i)=>{
            const mg=d.receita>0?(d.lucro/d.receita*100):0;
            return<div key={i}style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:0,padding:"7px 0",borderBottom:`1px solid ${C.border}`,fontSize:12}}>
              <span style={{color:C.mid,fontWeight:600}}>{d.fullLabel||d.label}</span>
              <span style={{textAlign:"right",fontFamily:"'DM Mono',monospace",color:C.dark}}>{fmt(d.receita)}</span>
              <span style={{textAlign:"right",fontFamily:"'DM Mono',monospace",color:d.lucro>0?C.green:C.rred}}>{fmt(d.lucro)}</span>
              <span style={{textAlign:"right",fontFamily:"'DM Mono',monospace",color:mg>=25?C.green:mg>=15?C.yellow:C.rred}}>{mg.toFixed(0)}%</span>
            </div>;
          })}
        </div>
      </Card>

      {/* Meta reference */}
      {goals?.metaReceita&&+goals.metaReceita>0&&<Card>
        <SectionLabel>🎯 Referência da meta</SectionLabel>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div>
            <p style={{fontSize:12,color:C.gray}}>Meta mensal</p>
            <p style={{fontFamily:"'Syne',sans-serif",fontSize:18,fontWeight:900,color:C.dark}}>{fmt(+goals.metaReceita)}</p>
          </div>
          <div style={{textAlign:"right"}}>
            <p style={{fontSize:12,color:C.gray}}>Receita no período</p>
            <p style={{fontFamily:"'DM Mono',monospace",fontSize:16,fontWeight:700,color:totalReceita>=+goals.metaReceita?C.green:C.yellow}}>{fmt(totalReceita)}</p>
          </div>
        </div>
      </Card>}
      </>}
    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  📑 RELATÓRIO DO NEGÓCIO — HTML completo                                   */
/* ══════════════════════════════════════════════════════════════════════════ */
function RelatorioScreen({products,combos,sales,goals,recipes,settings,estoque,nav}){
  const C=useC();const t=useContext(ThemeCtx);
  const dark=t==="dark";
  const active=products.filter(p=>!p.arquivado);
  const [gerado,setGerado]=useState(false);
  const [previewHtml,setPreviewHtml]=useState("");

  const thisMonth=new Date().toISOString().slice(0,7);
  const mesVendas=(sales||[]).filter(s=>s.date?.startsWith(thisMonth));
  const mesReceita=mesVendas.reduce((s,v)=>s+(v.totalReceita||0),0);
  const mesLucro=mesVendas.reduce((s,v)=>s+(v.totalLucro||0),0);
  const mesCusto=mesVendas.reduce((s,v)=>s+(v.totalCusto||0),0);
  const cmvPct=mesReceita>0?(mesCusto/mesReceita*100):0;
  const avgMarg=active.length?active.reduce((s,p)=>s+p.margemReal,0)/active.length:0;
  const score=calcScoreLoja(products,goals,sales);
  const eng=calcEngenharia(products,sales);
  const estItems=(estoque||[]).map(e=>({...e,st:estoqueStatus(e)}));
  const vencidos=estItems.filter(e=>["vencido","hoje","critico","proximo"].includes(e.st.key));
  const dataStr=new Date().toLocaleDateString("pt-BR",{day:"2-digit",month:"long",year:"numeric"});

  function gerarHTML(){
    const byStatus={estrela:0,cavalo:0,interrogacao:0,abacaxi:0};
    eng.items.forEach(p=>byStatus[p.quadrante]++);
    const byCat={};active.forEach(p=>{if(!byCat[p.categoria])byCat[p.categoria]={n:0,m:0};byCat[p.categoria].n++;byCat[p.categoria].m+=p.margemReal;});
    const catRows=Object.entries(byCat).map(([cat,d])=>`<tr><td>${cat}</td><td>${d.n}</td><td>${(d.m/d.n).toFixed(1)}%</td></tr>`).join("");
    const prodRows=active.sort((a,b)=>b.margemReal-a.margemReal).map(p=>{
      const statusEmoji=p.status==="excelente"?"⭐":p.status==="saudavel"?"✅":p.status==="apertado"?"⚡":p.status==="muito_apertado"?"⚠️":"❌";
      return`<tr><td>${p.nome}</td><td>${p.categoria}</td><td>R$ ${p.custoTotal.toFixed(2)}</td><td>R$ ${p.precoIdeal.toFixed(2)}</td><td>${p.margemReal.toFixed(1)}%</td><td>R$ ${p.lucroLiquido.toFixed(2)}</td><td>${statusEmoji} ${p.status}</td></tr>`;
    }).join("");
    const comboRows=(combos||[]).map(c=>`<tr><td>${c.nome}</td><td>${(c.itens||[]).length}</td><td>R$ ${(c.precoIdeal||0).toFixed(2)}</td><td>${(c.margemReal||0).toFixed(1)}%</td></tr>`).join("");
    const vencRows=vencidos.map(e=>`<tr><td>${e.nome}</td><td>${e.categoria||"-"}</td><td>${e.dataVencimento||"-"}</td><td style="color:${e.st.color};font-weight:700">${e.st.label}</td></tr>`).join("");

    const html=`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Relat&oacute;rio - Rafa Lucro Delivery</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#f8fafc;color:#1e293b;line-height:1.6;padding:20px}
.container{max-width:800px;margin:0 auto}
.header{background:linear-gradient(135deg,#B3261E,#8B1A14);color:#fff;padding:32px 28px;border-radius:16px;margin-bottom:24px}
.header h1{font-size:28px;font-weight:900;margin-bottom:4px}
.header p{opacity:.8;font-size:14px}
.card{background:#fff;border-radius:14px;padding:20px;margin-bottom:16px;box-shadow:0 2px 10px rgba(0,0,0,.06)}
.card h2{font-size:18px;font-weight:800;margin-bottom:12px;color:#B3261E;border-bottom:2px solid #fce8e6;padding-bottom:8px}
.kpi-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-bottom:16px}
.kpi{background:#f1f5f9;border-radius:10px;padding:14px;text-align:center}
.kpi .val{font-size:24px;font-weight:900;color:#B3261E}
.kpi .label{font-size:11px;color:#64748b;text-transform:uppercase;letter-spacing:.5px;margin-top:4px}
table{width:100%;border-collapse:collapse;font-size:13px}
th{background:#f1f5f9;padding:10px 8px;text-align:left;font-weight:700;color:#475569;font-size:11px;text-transform:uppercase;letter-spacing:.5px}
td{padding:9px 8px;border-bottom:1px solid #e2e8f0}
tr:hover{background:#f8fafc}
.footer{text-align:center;padding:20px;color:#94a3b8;font-size:12px;margin-top:24px}
.badge{display:inline-block;padding:2px 8px;border-radius:12px;font-size:11px;font-weight:700}
.green{background:#dcfce7;color:#15803d}.red{background:#fee2e2;color:#dc2626}.yellow{background:#fef3c7;color:#b45309}.blue{background:#eff6ff;color:#1d4ed8}
@media print{body{padding:0;background:#fff}.header{border-radius:0}.card{box-shadow:none;border:1px solid #e2e8f0}}
</style></head><body>
<div class="container">
<div class="header">
<h1>Relat&oacute;rio do Neg&oacute;cio</h1>
<p>Rafa Lucro Delivery &middot; Gerado em ${dataStr}</p>
</div>

<div class="card">
<h2>Vis&atilde;o Geral</h2>
<div class="kpi-grid">
<div class="kpi"><div class="val">${active.length}</div><div class="label">Produtos ativos</div></div>
<div class="kpi"><div class="val">${score.total}/100</div><div class="label">Score da loja</div></div>
<div class="kpi"><div class="val">${avgMarg.toFixed(1)}%</div><div class="label">Margem m&eacute;dia</div></div>
<div class="kpi"><div class="val">${(combos||[]).length}</div><div class="label">Combos</div></div>
</div>
</div>

<div class="card">
<h2>Faturamento do M&ecirc;s</h2>
<div class="kpi-grid">
<div class="kpi"><div class="val">R$ ${mesReceita.toFixed(2)}</div><div class="label">Receita</div></div>
<div class="kpi"><div class="val">R$ ${mesLucro.toFixed(2)}</div><div class="label">Lucro bruto</div></div>
<div class="kpi"><div class="val">${cmvPct.toFixed(1)}%</div><div class="label">CMV</div></div>
<div class="kpi"><div class="val">${mesVendas.length}</div><div class="label">Vendas</div></div>
</div>
${goals?.metaReceita?`<p style="text-align:center;color:#64748b;font-size:13px">Meta: R$ ${(+goals.metaReceita).toFixed(2)} &middot; Progresso: ${(mesReceita/(+goals.metaReceita)*100).toFixed(0)}%</p>`:""}
</div>

<div class="card">
<h2>Engenharia de Card&aacute;pio</h2>
<div class="kpi-grid">
<div class="kpi"><div class="val" style="color:#16a34a">${byStatus.estrela}</div><div class="label">Estrela</div></div>
<div class="kpi"><div class="val" style="color:#b45309">${byStatus.cavalo}</div><div class="label">Cavalo</div></div>
<div class="kpi"><div class="val" style="color:#1d4ed8">${byStatus.interrogacao}</div><div class="label">Interroga&ccedil;&atilde;o</div></div>
<div class="kpi"><div class="val" style="color:#dc2626">${byStatus.abacaxi}</div><div class="label">Abacaxi</div></div>
</div>
</div>

<div class="card">
<h2>Margem por Categoria</h2>
<table><thead><tr><th>Categoria</th><th>Produtos</th><th>Margem m&eacute;dia</th></tr></thead><tbody>${catRows}</tbody></table>
</div>

<div class="card">
<h2>Todos os Produtos (${active.length})</h2>
<table><thead><tr><th>Nome</th><th>Categoria</th><th>Custo</th><th>Pre&ccedil;o ideal</th><th>Margem</th><th>Lucro/un</th><th>Status</th></tr></thead><tbody>${prodRows}</tbody></table>
</div>

${comboRows?`<div class="card"><h2>Combos (${(combos||[]).length})</h2><table><thead><tr><th>Nome</th><th>Itens</th><th>Pre&ccedil;o ideal</th><th>Margem</th></tr></thead><tbody>${comboRows}</tbody></table></div>`:""}

${vencRows?`<div class="card"><h2>Alertas de Validade (${vencidos.length})</h2><table><thead><tr><th>Item</th><th>Categoria</th><th>Vencimento</th><th>Status</th></tr></thead><tbody>${vencRows}</tbody></table></div>`:""}

<div class="card">
<h2>Score da Loja &mdash; Dimens&otilde;es</h2>
${score.dims.map(d=>`<div style="display:flex;align-items:center;gap:10px;margin-bottom:10px"><span style="font-size:18px">${d.icon}</span><div style="flex:1"><div style="display:flex;justify-content:space-between;margin-bottom:3px"><span style="font-size:13px;font-weight:700">${d.label}</span><span style="font-size:13px;font-weight:700;color:#B3261E">${d.pts}/${d.max}</span></div><div style="background:#f1f5f9;border-radius:4px;height:6px;overflow:hidden"><div style="width:${Math.round((d.pts/d.max)*100)}%;height:100%;background:#B3261E;border-radius:4px"></div></div></div></div>`).join("")}
</div>

<div class="footer">
<p>Rafa Lucro Delivery &middot; Precifique certo. Lucre de verdade.</p>
<p>Relat&oacute;rio gerado automaticamente em ${dataStr}</p>
</div>
</div></body></html>`;
    return html;
  }

  function gerar(){
    const html=gerarHTML();
    setPreviewHtml(html);
    setGerado(true);
  }

  function baixar(){
    const html=gerarHTML();
    shareFile(html,`relatorio-lucro-delivery-${new Date().toISOString().slice(0,10)}.html`,"text/html","Relatório Lucro Delivery");
  }

  function compartilhar(){baixar();}

  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title="📑 Relatório do Negócio"sub="Gere e compartilhe um relatório completo"onBack={()=>nav("more")}/>
    <div style={{padding:14}}>

      {/* Info card */}
      <Card style={{marginBottom:12}}>
        <div style={{display:"flex",gap:14,alignItems:"center",marginBottom:14}}>
          <div style={{width:52,height:52,borderRadius:14,background:dark?"#1D4ED822":"#1D4ED812",display:"flex",alignItems:"center",justifyContent:"center",fontSize:26,flexShrink:0}}>📑</div>
          <div>
            <p style={{fontSize:15,fontWeight:800,color:C.dark}}>Relatório completo</p>
            <p style={{fontSize:12,color:C.gray,lineHeight:1.5}}>Arquivo HTML com todos os dados do seu negócio, pronto para abrir no navegador ou imprimir.</p>
          </div>
        </div>
        <SectionLabel>O que inclui</SectionLabel>
        <div style={{display:"grid",gap:8}}>
          {[
            ["📊","Visão geral e score da loja"],
            ["💰","Faturamento, lucro e CMV do mês"],
            ["🧪","Engenharia de cardápio (4 quadrantes)"],
            ["📋","Tabela completa de produtos com custos e margens"],
            ["🛍️","Combos e preços"],
            ["📅","Alertas de validade"],
            ["🏆","Score por dimensão"],
          ].map(([e,t])=>(
            <div key={t}style={{display:"flex",gap:8,alignItems:"center"}}>
              <span style={{fontSize:14}}>{e}</span>
              <span style={{fontSize:12,color:C.mid}}>{t}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Resumo rápido */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:14}}>
        {[
          [active.length+" produtos","📦"],
          [score.total+"/100 score","🏆"],
          [avgMarg.toFixed(0)+"% margem","📊"],
        ].map(([v,e])=>(
          <Card key={v}style={{padding:"10px 8px",textAlign:"center"}}>
            <p style={{fontSize:16,marginBottom:2}}>{e}</p>
            <p style={{fontSize:12,fontWeight:700,color:C.dark}}>{v}</p>
          </Card>
        ))}
      </div>

      {/* Action buttons */}
      <div style={{display:"grid",gap:10,marginBottom:14}}>
        <Btn onClick={baixar}icon={<Download size={16}/>}style={{fontSize:15}}>Baixar relatório HTML</Btn>
        <Btn variant="ghost"onClick={compartilhar}style={{fontSize:14}}>📤 Compartilhar</Btn>
        <Btn variant="secondary"onClick={gerar}style={{fontSize:13}}>👁️ Pré-visualizar</Btn>
      </div>

      {/* Preview */}
      {gerado&&previewHtml&&<Card style={{padding:0,overflow:"hidden"}}>
        <div style={{padding:"12px 16px",borderBottom:`1px solid ${C.border}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <span style={{fontSize:12,fontWeight:700,color:C.gray}}>PRÉ-VISUALIZAÇÃO</span>
          <button onClick={()=>setGerado(false)}style={{background:C.rL,border:"none",borderRadius:6,padding:"4px 10px",fontSize:11,fontWeight:700,color:C.rred,cursor:"pointer",fontFamily:"inherit"}}>Fechar</button>
        </div>
        <iframe srcDoc={previewHtml}style={{width:"100%",height:500,border:"none"}}title="preview"/>
      </Card>}
    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  📉 CMV — Custo da Mercadoria Vendida                                      */
/* ══════════════════════════════════════════════════════════════════════════ */
function CMVScreen({products,sales,nav}){
  const C=useC();const t=useContext(ThemeCtx);
  const dark=t==="dark";
  const active=products.filter(p=>!p.arquivado);
  const [periodo,setPeriodo]=useState("mes"); // mes | semana | tudo

  // Filtrar vendas por período
  const hoje=new Date();
  const corte=periodo==="mes"?new Date(hoje.getFullYear(),hoje.getMonth(),1).toISOString().slice(0,10)
    :periodo==="semana"?new Date(hoje-7*864e5).toISOString().slice(0,10):"0000";
  const vendasFiltradas=(sales||[]).filter(s=>s.date>=corte);
  const totalReceita=vendasFiltradas.reduce((s,v)=>s+(v.totalReceita||0),0);
  const totalCusto=vendasFiltradas.reduce((s,v)=>s+(v.totalCusto||0),0);
  const totalLucro=vendasFiltradas.reduce((s,v)=>s+(v.totalLucro||0),0);
  const cmvPct=totalReceita>0?(totalCusto/totalReceita)*100:0;
  const lucroPct=totalReceita>0?(totalLucro/totalReceita)*100:0;

  // CMV por categoria
  const catMap={};
  vendasFiltradas.forEach(v=>{(v.items||[]).forEach(it=>{
    const cat=it.categoria||"Outro";
    if(!catMap[cat])catMap[cat]={receita:0,custo:0,lucro:0,qtd:0};
    catMap[cat].receita+=it.precoVenda*it.qtd;
    catMap[cat].custo+=it.custoTotal*it.qtd;
    catMap[cat].lucro+=it.lucroUnit*it.qtd;
    catMap[cat].qtd+=it.qtd;
  });});
  const cats=Object.entries(catMap).map(([cat,d])=>({cat,...d,cmv:d.receita>0?(d.custo/d.receita)*100:0})).sort((a,b)=>b.receita-a.receita);

  // Benchmark
  const cmvStatus=cmvPct<=30?"excelente":cmvPct<=40?"bom":cmvPct<=50?"atencao":"critico";
  const cmvColor=cmvStatus==="excelente"?C.green:cmvStatus==="bom"?"#16A34A":cmvStatus==="atencao"?C.yellow:C.rred;
  const cmvLabel=cmvStatus==="excelente"?"Excelente":cmvStatus==="bom"?"Bom":cmvStatus==="atencao"?"Atenção":"Crítico";

  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title="📉 CMV — Custo da Mercadoria"sub="Quanto do faturamento vai para custos"onBack={()=>nav("more")}/>
    <div style={{padding:14}}>

      {vendasFiltradas.length===0?<Empty emoji="📉"title="Sem dados de vendas"sub="Registre vendas para ver o CMV do seu negócio."action="Registrar venda"onAction={()=>nav("vendas")}/>:<>

      {/* Período */}
      <div style={{display:"flex",gap:6,marginBottom:14}}>
        {[["semana","7 dias"],["mes","Este mês"],["tudo","Tudo"]].map(([k,l])=>(
          <button key={k}onClick={()=>setPeriodo(k)}style={{flex:1,border:`1.5px solid ${periodo===k?"#B3261E":C.border}`,borderRadius:10,padding:"9px",fontSize:12,fontWeight:700,background:periodo===k?C.redL:C.lgray,color:periodo===k?"#B3261E":C.gray,cursor:"pointer",fontFamily:"inherit"}}>{l}</button>
        ))}
      </div>

      {/* Hero CMV */}
      <Card style={{marginBottom:12,background:`linear-gradient(145deg,${cmvColor}18,${cmvColor}08)`,border:`1.5px solid ${cmvColor}33`}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
          <div>
            <p style={{fontSize:11,fontWeight:800,color:C.gray,textTransform:"uppercase",letterSpacing:1}}>CMV do período</p>
            <p style={{fontFamily:"'Syne',sans-serif",fontSize:42,fontWeight:900,color:cmvColor,lineHeight:1}}>{cmvPct.toFixed(1)}%</p>
          </div>
          <div style={{textAlign:"right"}}>
            <span style={{background:cmvColor,color:"#fff",padding:"4px 12px",borderRadius:20,fontSize:12,fontWeight:700}}>{cmvLabel}</span>
            <p style={{fontSize:11,color:C.gray,marginTop:6}}>Meta: abaixo de 35%</p>
          </div>
        </div>
        <div style={{background:dark?"#1E293B":"#F0F0F2",borderRadius:8,height:10,overflow:"hidden",marginBottom:8}}>
          <div style={{width:Math.min(100,cmvPct)+"%",height:"100%",background:cmvColor,borderRadius:8,transition:"width .8s ease"}}/>
        </div>
        <div style={{display:"flex",justifyContent:"space-between",fontSize:10,color:C.gray}}>
          <span>0%</span><span>35% ideal</span><span>50%</span><span>100%</span>
        </div>
      </Card>

      {/* KPIs */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:14}}>
        {[
          ["Faturamento",fmt(totalReceita),C.dark],
          ["Custo total",fmt(totalCusto),C.rred],
          ["Lucro bruto",fmt(totalLucro),C.green],
        ].map(([l,v,fg])=>(
          <Card key={l}style={{padding:"10px 8px",textAlign:"center"}}>
            <p style={{fontFamily:"'DM Mono',monospace",fontSize:14,fontWeight:700,color:fg}}>{v}</p>
            <p style={{fontSize:10,color:C.gray}}>{l}</p>
          </Card>
        ))}
      </div>

      {/* Composição */}
      <Card style={{marginBottom:12}}>
        <SectionLabel>Composição do faturamento</SectionLabel>
        <div style={{height:14,borderRadius:8,overflow:"hidden",display:"flex",marginBottom:10,background:C.lgray}}>
          <div title="Custo"style={{width:cmvPct+"%",background:C.rred,transition:"width .6s"}}/>
          <div title="Lucro"style={{width:lucroPct+"%",background:C.green,transition:"width .6s"}}/>
        </div>
        <div style={{display:"flex",gap:16,justifyContent:"center"}}>
          {[["Custo (CMV)",cmvPct,C.rred],["Lucro bruto",lucroPct,C.green]].map(([l,pct,col])=>(
            <div key={l}style={{display:"flex",alignItems:"center",gap:6}}>
              <div style={{width:10,height:10,borderRadius:3,background:col}}/>
              <span style={{fontSize:12,color:C.mid,fontWeight:600}}>{l}:</span>
              <span style={{fontFamily:"'DM Mono',monospace",fontSize:12,fontWeight:700,color:col}}>{pct.toFixed(1)}%</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Por categoria */}
      <Card style={{marginBottom:12}}>
        <SectionLabel>CMV por categoria</SectionLabel>
        {cats.map((cat,i)=>{
          const catColor=cat.cmv<=35?C.green:cat.cmv<=50?C.yellow:C.rred;
          return<div key={cat.cat}style={{padding:"10px 0",borderBottom:i<cats.length-1?`1px solid ${C.border}`:"none"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
              <div><p style={{fontSize:13,fontWeight:700,color:C.dark}}>{cat.cat}</p><p style={{fontSize:11,color:C.gray}}>{cat.qtd} unidades vendidas</p></div>
              <span style={{fontFamily:"'DM Mono',monospace",fontSize:15,fontWeight:700,color:catColor}}>{cat.cmv.toFixed(1)}%</span>
            </div>
            <div style={{height:6,borderRadius:4,background:C.lgray,overflow:"hidden"}}>
              <div style={{width:Math.min(100,cat.cmv)+"%",height:"100%",background:catColor,borderRadius:4,transition:"width .4s"}}/>
            </div>
            <div style={{display:"flex",justifyContent:"space-between",marginTop:4,fontSize:10,color:C.gray}}>
              <span>Receita: {fmt(cat.receita)}</span><span>Custo: {fmt(cat.custo)}</span><span>Lucro: {fmt(cat.lucro)}</span>
            </div>
          </div>;
        })}
      </Card>

      {/* Dicas */}
      <Card>
        <SectionLabel>📏 Referência de CMV</SectionLabel>
        <div style={{display:"grid",gap:8}}>
          {[
            ["Até 30%","Excelente — alto lucro por pedido",C.green],
            ["30–40%","Bom — padrão saudável para delivery",C.green],
            ["40–50%","Atenção — margem apertada, revise custos",C.yellow],
            ["Acima de 50%","Crítico — custo consome mais da metade",C.rred],
          ].map(([range,desc,col])=>(
            <div key={range}style={{display:"flex",gap:8,alignItems:"center"}}>
              <div style={{width:10,height:10,borderRadius:"50%",background:col,flexShrink:0}}/>
              <div><span style={{fontSize:12,fontWeight:700,color:C.dark}}>{range}</span><span style={{fontSize:11,color:C.gray}}> — {desc}</span></div>
            </div>
          ))}
        </div>
      </Card>
      </>}
    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  💳 PREÇO POR CANAL                                                        */
/* ══════════════════════════════════════════════════════════════════════════ */
function PrecoCanaisScreen({products,nav}){
  const C=useC();const t=useContext(ThemeCtx);
  const dark=t==="dark";
  const active=products.filter(p=>!p.arquivado);
  const [selectedId,setSelectedId]=useState(active[0]?.id||"");
  const [margemAlvo,setMargemAlvo]=useState("30");

  const product=active.find(p=>p.id===selectedId);
  const marg=+margemAlvo||30;

  // Calcular preço por canal
  const canalResults=product?CHANNELS.map(ch=>{
    const r=calcCanal(product.custoTotal,marg,ch);
    return{...ch,...r};
  }).filter(r=>r.precoIdeal):[];

  // Melhor e pior canal
  const melhor=canalResults.length>0?canalResults.reduce((a,b)=>a.lucro>b.lucro?a:b):null;
  const pior=canalResults.length>0?canalResults.reduce((a,b)=>a.lucro<b.lucro?a:b):null;

  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title="💳 Preço por Canal"sub="Compare preços entre canais de venda"onBack={()=>nav("more")}/>
    <div style={{padding:14}}>

      {active.length===0?<Empty emoji="💳"title="Sem produtos"sub="Cadastre produtos para comparar preços por canal."action="Calcular"onAction={()=>nav("calculator")}/>:<>

      {/* Seletor de produto */}
      <Card style={{marginBottom:12}}>
        <SectionLabel>Selecionar produto</SectionLabel>
        <select value={selectedId}onChange={e=>setSelectedId(e.target.value)}style={{width:"100%",border:`1.5px solid ${C.border}`,borderRadius:12,padding:"11px 14px",fontSize:14,background:C.lgray,color:C.dark,fontFamily:"inherit",outline:"none",cursor:"pointer",marginBottom:10}}>
          {active.map(p=><option key={p.id}value={p.id}>{p.nome} (custo {fmt(p.custoTotal)})</option>)}
        </select>
        <div style={{display:"flex",gap:10,alignItems:"center"}}>
          <label style={{fontSize:12,fontWeight:700,color:C.mid,whiteSpace:"nowrap"}}>Margem alvo:</label>
          <input type="number"value={margemAlvo}onChange={e=>setMargemAlvo(e.target.value)}style={{flex:1,border:`1.5px solid ${C.border}`,borderRadius:10,padding:"8px 12px",fontSize:14,fontFamily:"'DM Mono',monospace",fontWeight:700,background:C.lgray,color:C.dark,outline:"none",textAlign:"center"}}/>
          <span style={{fontSize:13,color:C.gray,fontWeight:600}}>%</span>
        </div>
        <div style={{display:"flex",gap:6,marginTop:8}}>
          {[20,25,30,35,40].map(v=>(
            <button key={v}onClick={()=>setMargemAlvo(""+v)}style={{flex:1,border:`1.5px solid ${+margemAlvo===v?"#B3261E55":C.border}`,borderRadius:8,padding:"6px",fontSize:12,fontFamily:"'DM Mono',monospace",fontWeight:700,background:+margemAlvo===v?C.redL:C.lgray,color:+margemAlvo===v?"#B3261E":C.gray,cursor:"pointer"}}>{v}%</button>
          ))}
        </div>
      </Card>

      {product&&<>
        {/* Product info strip */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:12}}>
          <Card style={{padding:"10px 8px",textAlign:"center"}}>
            <p style={{fontSize:10,color:C.gray,fontWeight:600}}>Custo total</p>
            <p style={{fontFamily:"'DM Mono',monospace",fontSize:16,fontWeight:700,color:"#B3261E"}}>{fmt(product.custoTotal)}</p>
          </Card>
          <Card style={{padding:"10px 8px",textAlign:"center"}}>
            <p style={{fontSize:10,color:C.gray,fontWeight:600}}>Embalagem inclusa</p>
            <p style={{fontFamily:"'DM Mono',monospace",fontSize:16,fontWeight:700,color:C.dark}}>{fmt(+product.embalagem||0)}</p>
          </Card>
        </div>

        {/* Canal cards */}
        {canalResults.map((ch,i)=>{
          const isBest=melhor&&ch.id===melhor.id;
          const isWorst=pior&&ch.id===pior.id;
          return<Card key={ch.id}className="au"style={{marginBottom:10,borderLeft:`4px solid ${ch.cor}`,animationDelay:`${i*.04}s`}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
              <div style={{display:"flex",alignItems:"center",gap:8}}>
                <span style={{fontSize:20}}>{ch.icon}</span>
                <div>
                  <p style={{fontSize:14,fontWeight:800,color:C.dark}}>{ch.label}</p>
                  <p style={{fontSize:11,color:C.gray}}>{ch.desc}</p>
                </div>
              </div>
              {isBest&&<span style={{background:C.gL,color:C.green,padding:"3px 8px",borderRadius:8,fontSize:10,fontWeight:700}}>Melhor</span>}
              {isWorst&&canalResults.length>2&&<span style={{background:C.rL,color:C.rred,padding:"3px 8px",borderRadius:8,fontSize:10,fontWeight:700}}>Pior</span>}
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8}}>
              {[
                ["Preço ideal",fmt(ch.precoIdeal),ch.cor],
                ["Lucro/un",fmt(ch.lucro),ch.lucro>0?C.green:C.rred],
                ["Margem real",ch.margemReal.toFixed(1)+"%",ch.margemReal>=25?C.green:ch.margemReal>=15?C.yellow:C.rred],
              ].map(([l,v,fg])=>(
                <div key={l}style={{background:dark?C.lgray:C.bg,borderRadius:8,padding:"8px 6px",textAlign:"center"}}>
                  <p style={{fontFamily:"'DM Mono',monospace",fontSize:13,fontWeight:700,color:fg}}>{v}</p>
                  <p style={{fontSize:9,color:C.gray,fontWeight:600}}>{l}</p>
                </div>
              ))}
            </div>
            <div style={{display:"flex",justifyContent:"space-between",marginTop:6,fontSize:10,color:C.gray}}>
              <span>Plataforma: {ch.taxaPlataforma}%</span><span>Pagamento: {ch.taxaPagamento}%</span><span>Fixa: {fmt(ch.taxaFixa)}</span>
            </div>
          </Card>;
        })}

        {/* Resumo comparativo */}
        {canalResults.length>=2&&<Card style={{marginTop:4}}>
          <SectionLabel>💡 Diferença entre canais</SectionLabel>
          <p style={{fontSize:12,color:C.mid,lineHeight:1.6}}>
            No <b style={{color:melhor?.cor}}>{melhor?.label}</b> você lucra <b style={{color:C.green}}>{fmt(melhor?.lucro||0)}</b> por unidade.
            No <b style={{color:pior?.cor}}>{pior?.label}</b> o lucro cai para <b style={{color:pior?.lucro>0?C.yellow:C.rred}}>{fmt(pior?.lucro||0)}</b>.
            Diferença de <b>{fmt((melhor?.lucro||0)-(pior?.lucro||0))}</b> por venda.
          </p>
        </Card>}
      </>}
      </>}
    </div>
  </div>;
}

/*  🏆 SCORE GERAL DA LOJA                                                    */
/* ══════════════════════════════════════════════════════════════════════════ */
/* ══════════════════════════════════════════════════════════════════════════ */
/*  🏭 PRODUÇÃO POR LOTE — Fichas técnicas para produção real                 */
/* ══════════════════════════════════════════════════════════════════════════ */
function ProducaoLoteScreen({recipes,products,lotes,onSave,onDelete,nav}){
  const C=useC();const t=useContext(ThemeCtx);
  const dark=t==="dark";
  const [tab,setTab]=useState(0);
  const [recipeId,setRecipeId]=useState("");
  const [multiplicador,setMultiplicador]=useState("1");
  const [observacoes,setObservacoes]=useState("");
  const [loteDate,setLoteDate]=useState(new Date().toISOString().slice(0,10));
  const [showDetail,setShowDetail]=useState(null);
  useEffect(()=>{if(showDetail){window.__ldBackOverride=()=>setShowDetail(null);}else{window.__ldBackOverride=null;}return()=>{window.__ldBackOverride=null;};},[showDetail]);

  const recipe=recipes.find(r=>r.id===recipeId);
  const mult=Math.max(0.1,+multiplicador||1);

  // Produtos vinculados a esta ficha
  const linkedProducts=recipe?products.filter(p=>!p.arquivado&&p.recipeId===recipe.id):[];

  // Calcular lote
  const loteIngredientes=recipe?(recipe.ingredientes||[]).map(ing=>({
    nome:ing.nome,grupo:ing.grupo,
    qtdOriginal:+ing.quantidadeUsada||0,
    qtdTotal:(+ing.quantidadeUsada||0)*mult,
    unidade:ing.unidadeUso||"g",
    qtdCompraOriginal:+ing.quantidadeComprada||0,
    qtdCompraTotal:(+ing.quantidadeComprada||0)*mult,
    unidadeCompra:ing.unidadeCompra||"g",
    custoUnit:ing.custoCalculado||0,
    custoTotal:(ing.custoCalculado||0)*mult,
  })):[];
  const custoTotalLote=loteIngredientes.reduce((s,i)=>s+i.custoTotal,0);
  const rendimentoTotal=recipe?((+recipe.rendimento||1)*mult):0;
  const custoPorPorcao=rendimentoTotal>0?custoTotalLote/rendimentoTotal:0;

  function salvar(){
    if(!recipe){alert("Selecione uma ficha técnica.");return;}
    const lote={
      id:uid(),recipeId:recipe.id,recipeName:recipe.nome,
      multiplicador:mult,ingredientes:loteIngredientes,
      custoTotalLote:+custoTotalLote.toFixed(4),
      rendimentoTotal:Math.round(rendimentoTotal),
      custoPorPorcao:+custoPorPorcao.toFixed(4),
      unidadeVenda:recipe.unidadeVenda||"un",
      observacoes:observacoes.trim(),
      date:loteDate,
      linkedProducts:linkedProducts.map(p=>({id:p.id,nome:p.nome})),
      createdAt:now(),
    };
    onSave(lote);
    setRecipeId("");setMultiplicador("1");setObservacoes("");
    setTab(1); // mostrar histórico após salvar
  }

  // ── Detalhe de lote salvo ───────────────────────────────────────────
  if(showDetail){
    const lote=lotes.find(l=>l.id===showDetail);
    if(!lote)return<div style={{background:C.bg,minHeight:"100vh"}}><Header title="Lote"onBack={()=>setShowDetail(null)}/><Empty emoji="❌"title="Lote não encontrado"/></div>;
    const byGrupo={};
    (lote.ingredientes||[]).forEach(i=>{if(!byGrupo[i.grupo])byGrupo[i.grupo]=[];byGrupo[i.grupo].push(i);});
    return<div style={{background:C.bg,minHeight:"100vh"}}>
      <Header title={`🏭 Lote: ${lote.recipeName}`}sub={`${fmtDate(lote.date)} · ${lote.multiplicador}x`}onBack={()=>setShowDetail(null)}/>
      <div style={{padding:14}}>
        {/* Summary strip */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:14}}>
          {[
            ["Custo total",fmt(lote.custoTotalLote),"💰"],
            ["Rendimento",`${lote.rendimentoTotal} ${lote.unidadeVenda}`,"📦"],
            ["Custo/porção",fmt(lote.custoPorPorcao),"🧮"],
          ].map(([l,v,e])=>(
            <Card key={l}style={{padding:"10px 8px",textAlign:"center"}}>
              <p style={{fontSize:16,marginBottom:2}}>{e}</p>
              <p style={{fontFamily:"'DM Mono',monospace",fontSize:13,fontWeight:700,color:C.dark}}>{v}</p>
              <p style={{fontSize:10,color:C.gray}}>{l}</p>
            </Card>
          ))}
        </div>

        {/* Ingredients by group */}
        <Card style={{marginBottom:12}}>
          <SectionLabel>Ingredientes do lote</SectionLabel>
          {Object.keys(byGrupo).sort().map(grupo=>(
            <div key={grupo}style={{marginBottom:12}}>
              <p style={{fontSize:10,fontWeight:800,color:C.gray,textTransform:"uppercase",letterSpacing:1,marginBottom:6}}>{grupo}</p>
              {byGrupo[grupo].map((ing,i)=>(
                <div key={i}style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"8px 0",borderBottom:i<byGrupo[grupo].length-1?`1px solid ${C.border}`:"none"}}>
                  <div style={{flex:1,minWidth:0}}>
                    <p style={{fontSize:13,fontWeight:600,color:C.dark}}>{ing.nome}</p>
                    <p style={{fontSize:11,color:C.gray}}>{ing.qtdTotal.toFixed(1)} {ing.unidade}</p>
                  </div>
                  <span style={{fontFamily:"'DM Mono',monospace",fontSize:13,fontWeight:700,color:"#B3261E",flexShrink:0}}>{fmt(ing.custoTotal)}</span>
                </div>
              ))}
            </div>
          ))}
        </Card>

        {/* Linked products */}
        {(lote.linkedProducts||[]).length>0&&<Card style={{marginBottom:12}}>
          <SectionLabel>Produtos vinculados</SectionLabel>
          {lote.linkedProducts.map(p=>(
            <div key={p.id}style={{display:"flex",alignItems:"center",gap:8,padding:"8px 0",borderBottom:`1px solid ${C.border}`}}>
              <span style={{fontSize:14}}>📦</span>
              <span style={{fontSize:13,fontWeight:600,color:C.dark}}>{p.nome}</span>
            </div>
          ))}
        </Card>}

        {lote.observacoes&&<Card style={{marginBottom:12}}>
          <SectionLabel>Observações</SectionLabel>
          <p style={{fontSize:13,color:C.mid,lineHeight:1.5}}>{lote.observacoes}</p>
        </Card>}

        <Btn variant="danger"onClick={()=>{onDelete(lote.id);setShowDetail(null);}}icon={<Trash2 size={15}/>}>Excluir lote</Btn>
      </div>
    </div>;
  }

  // ── SORTABLE HISTORY ──────────────────────────────────────────────────
  const sortedLotes=[...(lotes||[])].sort((a,b)=>(b.date||"").localeCompare(a.date||"")||b.createdAt?.localeCompare(a.createdAt||""));
  const lotesByDate={};
  sortedLotes.forEach(l=>{const d=l.date||"Sem data";if(!lotesByDate[d])lotesByDate[d]=[];lotesByDate[d].push(l);});
  const datesToShow=Object.keys(lotesByDate).sort((a,b)=>b.localeCompare(a));

  // Monthly stats
  const thisMonth=new Date().toISOString().slice(0,7);
  const mesLotes=sortedLotes.filter(l=>l.date?.startsWith(thisMonth));
  const mesCusto=mesLotes.reduce((s,l)=>s+(l.custoTotalLote||0),0);
  const mesRendimento=mesLotes.reduce((s,l)=>s+(l.rendimentoTotal||0),0);

  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title="🏭 Produção por Lote"sub={`${recipes.length} ficha${recipes.length!==1?"s":""} · ${lotes.length} lote${lotes.length!==1?"s":""}`}onBack={()=>nav("more")}/>

    {/* Tabs */}
    <div style={{display:"flex",background:C.white,borderBottom:`1px solid ${C.border}`}}>
      {["Novo Lote","Histórico"].map((label,i)=>(
        <button key={label}onClick={()=>setTab(i)}style={{flex:1,border:"none",borderBottom:`3px solid ${tab===i?"#B3261E":"transparent"}`,background:"transparent",padding:"13px",fontSize:14,fontWeight:700,cursor:"pointer",color:tab===i?"#B3261E":C.gray,fontFamily:"inherit",transition:"all .2s"}}>{label}</button>
      ))}
    </div>

    <div style={{padding:14}}>

    {/* ══════ TAB 0 — NOVO LOTE ══════ */}
    {tab===0&&<>
      {recipes.length===0?<>
        <Empty emoji="📋"title="Nenhuma ficha técnica"sub="Crie fichas técnicas com ingredientes para poder produzir lotes."action="Criar ficha"onAction={()=>nav("recipes")}/>
      </>:<>
        <Card style={{marginBottom:12}}>
          <SectionLabel>Configurar lote</SectionLabel>

          {/* Recipe selector */}
          <div style={{marginBottom:12}}>
            <label style={{fontSize:12,fontWeight:700,color:C.mid,textTransform:"uppercase",letterSpacing:.3,display:"block",marginBottom:5}}>Ficha técnica *</label>
            <select value={recipeId}onChange={e=>setRecipeId(e.target.value)}style={{width:"100%",border:`1.5px solid ${C.border}`,borderRadius:12,padding:"11px 14px",fontSize:14,background:C.lgray,color:recipeId?C.dark:C.gray,fontFamily:"inherit",outline:"none",cursor:"pointer"}}>
              <option value="">Selecione uma ficha</option>
              {recipes.map(r=><option key={r.id}value={r.id}>{r.nome} ({r.rendimento} {r.unidadeVenda} · {fmt(r.custoPorUnidade)}/un)</option>)}
            </select>
          </div>

          {/* Multiplier */}
          <div style={{marginBottom:12}}>
            <label style={{fontSize:12,fontWeight:700,color:C.mid,textTransform:"uppercase",letterSpacing:.3,display:"block",marginBottom:5}}>Multiplicador (quantas receitas)</label>
            <div style={{display:"flex",gap:8,alignItems:"center"}}>
              <button onClick={()=>setMultiplicador(m=>(Math.max(0.5,+m-0.5)).toString())}style={{width:42,height:42,borderRadius:10,border:`1.5px solid ${C.border}`,background:C.lgray,cursor:"pointer",fontSize:18,color:C.dark,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"inherit"}}>−</button>
              <input type="number"value={multiplicador}onChange={e=>setMultiplicador(e.target.value)}step="0.5"min="0.5"style={{flex:1,border:`1.5px solid ${C.border}`,borderRadius:12,padding:"10px 14px",fontSize:20,fontFamily:"'DM Mono',monospace",fontWeight:700,textAlign:"center",background:C.lgray,color:C.dark,outline:"none"}}/>
              <button onClick={()=>setMultiplicador(m=>(+m+0.5).toString())}style={{width:42,height:42,borderRadius:10,border:`1.5px solid ${C.border}`,background:C.lgray,cursor:"pointer",fontSize:18,color:C.dark,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"inherit"}}>+</button>
            </div>
            {/* Quick presets */}
            <div style={{display:"flex",gap:6,marginTop:8,flexWrap:"wrap"}}>
              {[0.5,1,2,3,5,10].map(v=>(
                <button key={v}onClick={()=>setMultiplicador(v.toString())}style={{border:`1.5px solid ${+multiplicador===v?"#B3261E55":C.border}`,borderRadius:8,padding:"5px 10px",fontSize:12,fontFamily:"'DM Mono',monospace",fontWeight:700,background:+multiplicador===v?C.redL:C.lgray,color:+multiplicador===v?"#B3261E":C.dark,cursor:"pointer"}}>{v}x</button>
              ))}
            </div>
          </div>

          {/* Date */}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
            <div>
              <label style={{fontSize:12,fontWeight:700,color:C.mid,textTransform:"uppercase",letterSpacing:.3,display:"block",marginBottom:5}}>Data da produção</label>
              <input type="date"value={loteDate}onChange={e=>setLoteDate(e.target.value)}style={{width:"100%",border:`1.5px solid ${C.border}`,borderRadius:11,padding:"10px 12px",fontSize:13,fontFamily:"'DM Mono',monospace",color:C.dark,background:C.lgray,outline:"none"}}/>
            </div>
            <div>
              <label style={{fontSize:12,fontWeight:700,color:C.mid,textTransform:"uppercase",letterSpacing:.3,display:"block",marginBottom:5}}>Observações</label>
              <input type="text"value={observacoes}onChange={e=>setObservacoes(e.target.value)}placeholder="Ex: Para sábado"style={{width:"100%",border:`1.5px solid ${C.border}`,borderRadius:11,padding:"10px 12px",fontSize:13,color:C.dark,background:C.lgray,outline:"none",fontFamily:"inherit"}}/>
            </div>
          </div>
        </Card>

        {/* Live preview — only if recipe selected */}
        {recipe&&<>
          {/* Summary */}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:12}}>
            {[
              ["Custo total",fmt(custoTotalLote),"#B3261E"],
              ["Rendimento",`${Math.round(rendimentoTotal)} ${recipe.unidadeVenda}`,C.blue],
              ["Custo/porção",fmt(custoPorPorcao),C.green],
            ].map(([l,v,fg])=>(
              <Card key={l}style={{padding:"10px 8px",textAlign:"center"}}>
                <p style={{fontFamily:"'DM Mono',monospace",fontSize:15,fontWeight:700,color:fg,marginBottom:2}}>{v}</p>
                <p style={{fontSize:10,color:C.gray,fontWeight:600}}>{l}</p>
              </Card>
            ))}
          </div>

          {/* Ingredients list */}
          <Card style={{marginBottom:12}}>
            <SectionLabel>Ingredientes para {mult}x receita</SectionLabel>
            {loteIngredientes.length===0&&<p style={{fontSize:13,color:C.gray,textAlign:"center",padding:"10px 0"}}>Esta ficha não tem ingredientes cadastrados.</p>}
            {loteIngredientes.map((ing,i)=>(
              <div key={i}style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"8px 0",borderBottom:i<loteIngredientes.length-1?`1px solid ${C.border}`:"none"}}>
                <div style={{flex:1,minWidth:0}}>
                  <p style={{fontSize:13,fontWeight:600,color:C.dark}}>{ing.nome}</p>
                  <div style={{display:"flex",gap:8,marginTop:2}}>
                    <span style={{fontSize:11,color:C.gray}}>{ing.grupo}</span>
                    <span style={{fontSize:11,color:C.blue,fontWeight:600}}>{ing.qtdTotal.toFixed(1)} {ing.unidade}</span>
                  </div>
                </div>
                <span style={{fontFamily:"'DM Mono',monospace",fontSize:13,fontWeight:700,color:"#B3261E",flexShrink:0}}>{fmt(ing.custoTotal)}</span>
              </div>
            ))}
            {loteIngredientes.length>0&&<div style={{background:dark?"#1E293B":"#F0F0F2",borderRadius:10,padding:"10px 12px",marginTop:10,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <span style={{fontSize:12,fontWeight:700,color:C.gray}}>Total do lote</span>
              <span style={{fontFamily:"'Syne',sans-serif",fontSize:18,fontWeight:900,color:"#B3261E"}}>{fmt(custoTotalLote)}</span>
            </div>}
          </Card>

          {/* Linked products */}
          {linkedProducts.length>0&&<Card style={{marginBottom:12}}>
            <SectionLabel>Produtos que usam esta ficha</SectionLabel>
            {linkedProducts.map(p=>{
              const portions=Math.round(rendimentoTotal);
              return<div key={p.id}style={{display:"flex",alignItems:"center",gap:10,padding:"8px 0",borderBottom:`1px solid ${C.border}`}}>
                <span style={{fontSize:14}}>📦</span>
                <div style={{flex:1}}>
                  <p style={{fontSize:13,fontWeight:700,color:C.dark}}>{p.nome}</p>
                  <p style={{fontSize:11,color:C.gray}}>Preço: {fmt(p.precoIdeal)} · Margem: {p.margemReal.toFixed(1)}%</p>
                </div>
                <div style={{textAlign:"right"}}>
                  <p style={{fontFamily:"'DM Mono',monospace",fontSize:12,fontWeight:700,color:C.green}}>{fmt(p.lucroLiquido*portions)}</p>
                  <p style={{fontSize:10,color:C.gray}}>lucro {portions}un</p>
                </div>
              </div>;
            })}
          </Card>}

          <Btn onClick={salvar}variant="green"icon={<Save size={16}/>}style={{fontSize:15}}>Registrar lote de produção</Btn>
        </>}
      </>}
    </>}

    {/* ══════ TAB 1 — HISTÓRICO ══════ */}
    {tab===1&&<>
      {/* Monthly stats */}
      {mesLotes.length>0&&<div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:14}}>
        {[
          ["Lotes no mês",mesLotes.length,"🏭"],
          ["Custo total",fmt(mesCusto),"💰"],
          ["Rendimento",mesRendimento+" un","📦"],
        ].map(([l,v,e])=>(
          <Card key={l}style={{padding:"10px 8px",textAlign:"center"}}>
            <p style={{fontSize:16,marginBottom:2}}>{e}</p>
            <p style={{fontFamily:"'DM Mono',monospace",fontSize:13,fontWeight:700,color:C.dark}}>{v}</p>
            <p style={{fontSize:10,color:C.gray}}>{l}</p>
          </Card>
        ))}
      </div>}

      {sortedLotes.length===0?<Empty emoji="🏭"title="Nenhum lote registrado"sub="Crie um lote na aba 'Novo Lote' para começar a controlar sua produção."action="Novo lote"onAction={()=>setTab(0)}/>:
        datesToShow.map(date=>(
          <div key={date}style={{marginBottom:14}}>
            <p style={{fontSize:11,fontWeight:800,color:C.gray,textTransform:"uppercase",letterSpacing:1,marginBottom:6,paddingLeft:4}}>📅 {date!=="Sem data"?fmtDate(date):date}</p>
            {lotesByDate[date].map((lote,i)=>{
              const tm=recipes.find(r=>r.id===lote.recipeId);
              return<div key={lote.id}className="au"onClick={()=>setShowDetail(lote.id)}style={{display:"flex",alignItems:"center",gap:12,background:C.white,borderRadius:14,padding:"13px 14px",marginBottom:6,cursor:"pointer",boxShadow:"0 1px 6px rgba(0,0,0,.05)",animationDelay:`${i*.03}s`}}>
                <div style={{width:42,height:42,borderRadius:12,background:dark?"#7C3AED22":"#7C3AED12",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,flexShrink:0}}>🏭</div>
                <div style={{flex:1,minWidth:0}}>
                  <p style={{fontSize:13,fontWeight:700,color:C.dark,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{lote.recipeName}</p>
                  <p style={{fontSize:11,color:C.gray}}>{lote.multiplicador}x · {lote.rendimentoTotal} {lote.unidadeVenda}{lote.observacoes?" · "+lote.observacoes:""}</p>
                </div>
                <div style={{textAlign:"right",flexShrink:0}}>
                  <p style={{fontFamily:"'DM Mono',monospace",fontSize:13,fontWeight:700,color:"#B3261E"}}>{fmt(lote.custoTotalLote)}</p>
                  <p style={{fontSize:10,color:C.gray}}>{fmt(lote.custoPorPorcao)}/un</p>
                </div>
                <ChevronRight size={14}color={C.gray}/>
              </div>;
            })}
          </div>
        ))
      }
    </>}

    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  📑 MULTI-CARDÁPIO — Cardápios por turno / dia / ocasião                   */
/* ══════════════════════════════════════════════════════════════════════════ */
const CARDAPIO_TIPOS=[
  {id:"almoco",   label:"Almoço",       emoji:"☀️",  color:"#EA580C"},
  {id:"jantar",   label:"Jantar",       emoji:"🌙",  color:"#7C3AED"},
  {id:"fds",      label:"Fim de semana",emoji:"🎉",  color:"#0891B2"},
  {id:"sazonal",  label:"Sazonal",      emoji:"🍂",  color:"#B45309"},
  {id:"delivery", label:"Delivery",     emoji:"🛵",  color:"#DC2626"},
  {id:"balcao",   label:"Balcão",       emoji:"🏪",  color:"#15803D"},
  {id:"custom",   label:"Personalizado",emoji:"✏️",  color:"#6B7280"},
];

function MultiCardapioScreen({products,cardapios,settings,onSave,onDelete,nav}){
  const C=useC();const t=useContext(ThemeCtx);
  const dark=t==="dark";
  const active=products.filter(p=>!p.arquivado);
  const [view,setView]=useState("list");
  const [editId,setEditId]=useState(null);
  const [nome,setNome]=useState("");
  const [tipo,setTipo]=useState("almoco");
  const [descricao,setDescricao]=useState("");
  const [ativo,setAtivo]=useState(true);
  const [selectedProducts,setSelectedProducts]=useState([]);
  const [searchQ,setSearchQ]=useState("");
  const [previewId,setPreviewId]=useState(null);
  const [catFilter,setCatFilter]=useState("Todos");
  useEffect(()=>{if(view!=="list"){window.__ldBackOverride=()=>{setCatFilter("Todos");setView("list");};}else{window.__ldBackOverride=null;}return()=>{window.__ldBackOverride=null;};},[view]);

  function openNew(){
    setEditId(null);setNome("");setTipo("almoco");setDescricao("");setAtivo(true);setSelectedProducts([]);setView("edit");
  }
  function openEdit(cdp){
    setEditId(cdp.id);setNome(cdp.nome);setTipo(cdp.tipo);setDescricao(cdp.descricao||"");setAtivo(cdp.ativo!==false);
    setSelectedProducts(cdp.produtos||[]);setView("edit");
  }
  function save(){
    if(!nome.trim())return;
    const cdp={
      id:editId||uid(),nome:nome.trim(),tipo,descricao:descricao.trim(),ativo,
      produtos:selectedProducts,
      createdAt:editId?(cardapios.find(c=>c.id===editId)?.createdAt||now()):now(),
      updatedAt:now(),
    };
    onSave(cdp);setView("list");
  }
  function toggleProduct(pId){
    setSelectedProducts(prev=>{
      const exists=prev.find(x=>x.productId===pId);
      if(exists)return prev.filter(x=>x.productId!==pId);
      return[...prev,{productId:pId,precoCustom:null}];
    });
  }
  function setCustomPrice(pId,price){
    setSelectedProducts(prev=>prev.map(x=>x.productId===pId?{...x,precoCustom:price===''?null:+price||null}:x));
  }
  function isSelected(pId){return selectedProducts.some(x=>x.productId===pId);}
  function getCustomPrice(pId){const s=selectedProducts.find(x=>x.productId===pId);return s?.precoCustom;}

  const tipoMeta=CARDAPIO_TIPOS.find(t=>t.id===tipo)||CARDAPIO_TIPOS[6];

  // ── PREVIEW MODE ─────────────────────────────────────────────────────
  if(view==="preview"){
    const cdp=cardapios.find(c=>c.id===previewId);
    if(!cdp)return<div style={{background:C.bg,minHeight:"100vh"}}><Header title="Pré-visualização"onBack={()=>setView("list")}/><Empty emoji="❌"title="Cardápio não encontrado"/></div>;
    const prods=(cdp.produtos||[]).map(sp=>{
      const p=active.find(x=>x.id===sp.productId);
      if(!p)return null;
      return{...p,precoExibido:sp.precoCustom||p.precoArredondado||p.precoIdeal};
    }).filter(Boolean);
    const cats=["Todos",...[...new Set(prods.map(p=>p.categoria))].sort()];
    const filtered=catFilter==="Todos"?prods:prods.filter(p=>p.categoria===catFilter);
    const tm=CARDAPIO_TIPOS.find(t=>t.id===cdp.tipo)||CARDAPIO_TIPOS[6];
    const catEmoji={"Esfiha Salgada":"🥙","Esfiha Doce":"🍮","Pizza":"🍕","Hambúrguer":"🍔","Bebida":"🥤","Sobremesa":"🍰","Marmita":"🍱","Adicional":"➕","Outro":"🍴"};

    return<div style={{background:"#111",minHeight:"100vh",color:"#fff",fontFamily:"'Syne',sans-serif"}}>
      <div style={{background:`linear-gradient(135deg,${tm.color},${tm.color}CC)`,padding:"28px 20px 22px",textAlign:"center",position:"sticky",top:0,zIndex:50}}>
        <p style={{fontSize:28,marginBottom:4}}>{tm.emoji}</p>
        <p style={{fontSize:22,fontWeight:900,letterSpacing:-.5,marginBottom:4}}>{cdp.nome}</p>
        {cdp.descricao&&<p style={{fontSize:13,opacity:.8,marginBottom:10}}>{cdp.descricao}</p>}
        <div style={{display:"flex",gap:8,overflowX:"auto",justifyContent:"center",flexWrap:"wrap"}}>
          {cats.map(c=>(
            <button key={c}onClick={()=>setCatFilter(c)}style={{background:catFilter===c?"rgba(255,255,255,.95)":"rgba(255,255,255,.18)",border:"none",borderRadius:20,padding:"6px 14px",fontSize:12,fontWeight:700,color:catFilter===c?tm.color:"#fff",cursor:"pointer",fontFamily:"inherit",whiteSpace:"nowrap"}}>{c}</button>
          ))}
        </div>
      </div>
      <div style={{padding:"16px 14px 100px"}}>
        {filtered.length===0&&<div style={{textAlign:"center",padding:"40px 20px",color:"#6B7280"}}><p style={{fontSize:40,marginBottom:8}}>🍽️</p><p>Nenhum produto nesta categoria</p></div>}
        {filtered.map(p=>(
          <div key={p.id}style={{display:"flex",alignItems:"center",gap:14,background:"#1a1a1a",borderRadius:16,padding:"16px",marginBottom:10,border:"1px solid #2a2a2a"}}>
            <div style={{width:52,height:52,borderRadius:14,background:`linear-gradient(135deg,${tm.color},${tm.color}AA)`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:24,flexShrink:0}}>{catEmoji[p.categoria]||"🍴"}</div>
            <div style={{flex:1,minWidth:0}}>
              <p style={{fontSize:16,fontWeight:800,color:"#F1F5F9",marginBottom:3}}>{p.nome}</p>
              <p style={{fontSize:12,color:"#6B7280"}}>{p.categoria}</p>
            </div>
            <div style={{textAlign:"right",flexShrink:0}}>
              <p style={{fontFamily:"'DM Mono',monospace",fontSize:20,fontWeight:900,color:"#fff"}}>{fmt(p.precoExibido)}</p>
            </div>
          </div>
        ))}
        <div style={{textAlign:"center",marginTop:20,opacity:.5}}>
          <p style={{fontSize:12}}>{prods.length} itens · {tm.label}</p>
        </div>
      </div>
      <div style={{position:"fixed",bottom:24,left:"50%",transform:"translateX(-50%)",zIndex:100}}>
        <button onClick={()=>{setCatFilter("Todos");setView("list");}}style={{background:tm.color,border:"none",borderRadius:14,padding:"12px 24px",fontSize:14,fontWeight:700,color:"#fff",cursor:"pointer",fontFamily:"inherit",boxShadow:"0 4px 20px rgba(0,0,0,.4)"}}>← Voltar</button>
      </div>
    </div>;
  }

  // ── EDIT MODE ────────────────────────────────────────────────────────
  if(view==="edit"){
    const filteredProds=searchQ?active.filter(p=>p.nome.toLowerCase().includes(searchQ.toLowerCase())):active;
    const prodsByCat={};filteredProds.forEach(p=>{if(!prodsByCat[p.categoria])prodsByCat[p.categoria]=[];prodsByCat[p.categoria].push(p);});
    const catKeys=Object.keys(prodsByCat).sort();

    return<div style={{background:C.bg,minHeight:"100vh"}}>
      <Header title={editId?"✏️ Editar cardápio":"📑 Novo cardápio"}onBack={()=>setView("list")}
        right={<button onClick={save}style={{background:"rgba(255,255,255,.2)",border:"none",borderRadius:10,padding:"8px 14px",fontSize:13,fontWeight:700,color:"#fff",cursor:"pointer",fontFamily:"inherit"}}><Save size={14}style={{marginRight:4,verticalAlign:"middle"}}/>Salvar</button>}/>
      <div style={{padding:14}}>

        {/* Basic info */}
        <Card style={{marginBottom:12}}>
          <SectionLabel>Informações</SectionLabel>
          <Field label="Nome do cardápio"type="text"value={nome}onChange={setNome}placeholder="Ex: Cardápio de Almoço"/>
          <div style={{marginBottom:12}}>
            <label style={{fontSize:12,fontWeight:700,color:C.mid,textTransform:"uppercase",letterSpacing:.3,display:"block",marginBottom:6}}>Tipo</label>
            <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
              {CARDAPIO_TIPOS.map(tp=>(
                <button key={tp.id}onClick={()=>setTipo(tp.id)}style={{display:"flex",alignItems:"center",gap:5,border:`1.5px solid ${tipo===tp.id?tp.color:C.border}`,borderRadius:10,padding:"8px 12px",background:tipo===tp.id?(dark?tp.color+"22":tp.color+"14"):C.lgray,cursor:"pointer",fontSize:12,fontWeight:700,color:tipo===tp.id?tp.color:C.gray,fontFamily:"inherit"}}><span>{tp.emoji}</span>{tp.label}</button>
              ))}
            </div>
          </div>
          <Field label="Descrição (opcional)"type="text"value={descricao}onChange={setDescricao}placeholder="Ex: Servido das 11h às 15h"/>
          <Toggle on={ativo}onChange={()=>setAtivo(v=>!v)}label="Cardápio ativo"sub="Desative para ocultar temporariamente"/>
        </Card>

        {/* Product selection */}
        <Card style={{marginBottom:12}}>
          <SectionLabel>Produtos ({selectedProducts.length} selecionados)</SectionLabel>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:12}}>
            <button onClick={()=>{setSelectedProducts(active.map(p=>({productId:p.id,precoCustom:null})));}}style={{border:`1.5px solid ${C.gB}`,borderRadius:10,padding:"7px 12px",fontSize:11,fontWeight:700,color:C.green,background:C.gL,cursor:"pointer",fontFamily:"inherit",whiteSpace:"nowrap"}}>✅ Todos</button>
            <button onClick={()=>setSelectedProducts([])}style={{border:`1.5px solid ${C.border}`,borderRadius:10,padding:"7px 12px",fontSize:11,fontWeight:700,color:C.gray,background:C.lgray,cursor:"pointer",fontFamily:"inherit",whiteSpace:"nowrap"}}>Limpar</button>
            <div style={{flex:1}}/>
            <span style={{fontSize:11,color:C.gray,fontWeight:600}}>{selectedProducts.length}/{active.length}</span>
          </div>
          <div style={{position:"relative",marginBottom:12}}>
            <Search size={15}color={C.gray}style={{position:"absolute",left:12,top:11}}/>
            <input value={searchQ}onChange={e=>setSearchQ(e.target.value)}placeholder="Buscar produto..."style={{width:"100%",border:`1.5px solid ${C.border}`,borderRadius:11,padding:"10px 12px 10px 34px",fontSize:13,background:C.lgray,color:C.dark,fontFamily:"inherit",outline:"none"}}/>
          </div>
          {catKeys.map(cat=>(
            <div key={cat}style={{marginBottom:10}}>
              <p style={{fontSize:10,fontWeight:800,color:C.gray,textTransform:"uppercase",letterSpacing:1,marginBottom:6}}>{cat} ({prodsByCat[cat].length})</p>
              {prodsByCat[cat].map(p=>{
                const sel=isSelected(p.id);
                const customP=getCustomPrice(p.id);
                return<div key={p.id}style={{display:"flex",alignItems:"center",gap:10,background:sel?(dark?"#052E1622":"#DCFCE722"):C.white,borderRadius:12,padding:"10px 12px",marginBottom:5,border:`1.5px solid ${sel?C.green+"55":C.border}`,cursor:"pointer"}}onClick={()=>toggleProduct(p.id)}>
                  <div style={{width:24,height:24,borderRadius:7,border:`2px solid ${sel?C.green:C.border}`,background:sel?C.green:"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,transition:"all .15s"}}>
                    {sel&&<CheckCircle size={14}color="#fff"/>}
                  </div>
                  <div style={{flex:1,minWidth:0}}>
                    <p style={{fontSize:13,fontWeight:700,color:C.dark,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{p.nome}</p>
                    <p style={{fontSize:11,color:C.gray}}>Original: {fmt(p.precoArredondado||p.precoIdeal)}</p>
                  </div>
                  {sel&&<div onClick={e=>e.stopPropagation()}style={{display:"flex",alignItems:"center",gap:4}}>
                    <input type="number"value={customP||""}onChange={e=>setCustomPrice(p.id,e.target.value)}placeholder="Preço"
                      style={{width:72,border:`1.5px solid ${customP?C.green+"88":C.border}`,borderRadius:8,padding:"6px 8px",fontSize:12,fontFamily:"'DM Mono',monospace",fontWeight:600,background:C.lgray,color:customP?C.green:C.dark,outline:"none",textAlign:"right"}}/>
                  </div>}
                </div>;
              })}
            </div>
          ))}
          {active.length===0&&<Empty emoji="📦"title="Sem produtos"sub="Cadastre produtos para adicioná-los ao cardápio."/>}
        </Card>

        <Btn onClick={save}icon={<Save size={16}/>}style={{marginBottom:20}}>{editId?"Salvar alterações":"Criar cardápio"}</Btn>
      </div>
    </div>;
  }

  // ── LIST MODE ────────────────────────────────────────────────────────
  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title="📑 Multi-cardápio"sub={`${cardapios.length} cardápio${cardapios.length!==1?"s":""}`}onBack={()=>nav("more")}
      right={<button onClick={openNew}style={{background:"rgba(255,255,255,.2)",border:"none",borderRadius:10,padding:"8px 12px",fontSize:13,fontWeight:700,color:"#fff",cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",gap:4}}><Plus size={15}/>Novo</button>}/>
    <div style={{padding:14}}>

      {cardapios.length===0?<>
        <div style={{textAlign:"center",padding:"32px 20px"}}>
          <div style={{fontSize:60,marginBottom:14}}>📑</div>
          <h3 style={{fontFamily:"'Syne',sans-serif",fontSize:20,fontWeight:800,color:C.dark,marginBottom:8}}>Organize seu cardápio</h3>
          <p style={{fontSize:13,color:C.gray,marginBottom:6,lineHeight:1.6}}>Crie cardápios diferentes para cada turno, dia da semana ou ocasião especial.</p>
          <p style={{fontSize:12,color:C.gray,lineHeight:1.5,marginBottom:24}}>Cada cardápio usa seus produtos existentes, mas pode ter preços personalizados e seleção própria.</p>
          <Btn onClick={openNew}icon={<Plus size={16}/>}style={{maxWidth:260,margin:"0 auto"}}>Criar primeiro cardápio</Btn>
        </div>

        {/* How it works */}
        <Card style={{marginTop:8}}>
          <SectionLabel>Como funciona</SectionLabel>
          <div style={{display:"grid",gap:12}}>
            {[
              ["📋","Fichas e ingredientes compartilhados","Todos os cardápios usam as mesmas fichas técnicas e ingredientes."],
              ["💰","Preços independentes","Defina preços diferentes para cada cardápio (opcional)."],
              ["🕐","Controle por turno","Almoço, jantar, fim de semana, sazonal ou personalizado."],
              ["🖥️","Pré-visualização","Veja como cada cardápio ficaria para o cliente."],
            ].map(([emoji,title,sub])=>(
              <div key={title}style={{display:"flex",gap:10,alignItems:"flex-start"}}>
                <span style={{fontSize:20,flexShrink:0}}>{emoji}</span>
                <div><p style={{fontSize:12,fontWeight:700,color:C.dark}}>{title}</p><p style={{fontSize:11,color:C.gray,lineHeight:1.5}}>{sub}</p></div>
              </div>
            ))}
          </div>
        </Card>
      </>:<>
        {/* Stats strip */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:14}}>
          {[
            ["Cardápios",cardapios.length,"📑"],
            ["Ativos",cardapios.filter(c=>c.ativo!==false).length,"✅"],
            ["Produtos",active.length,"📦"],
          ].map(([l,v,e])=>(
            <Card key={l}style={{padding:"10px 8px",textAlign:"center"}}>
              <p style={{fontSize:18,marginBottom:2}}>{e}</p>
              <p style={{fontFamily:"'Syne',sans-serif",fontSize:16,fontWeight:900,color:C.dark}}>{v}</p>
              <p style={{fontSize:10,color:C.gray}}>{l}</p>
            </Card>
          ))}
        </div>

        {/* Cardápio cards */}
        {cardapios.sort((a,b)=>(a.nome||"").localeCompare(b.nome||"")).map((cdp,i)=>{
          const tm=CARDAPIO_TIPOS.find(t=>t.id===cdp.tipo)||CARDAPIO_TIPOS[6];
          const nProds=(cdp.produtos||[]).length;
          const prodsComPreco=(cdp.produtos||[]).filter(sp=>sp.precoCustom).length;
          const prodsNome=(cdp.produtos||[]).slice(0,3).map(sp=>{const p=active.find(x=>x.id===sp.productId);return p?.nome||"?";});
          return<div key={cdp.id}className="au"style={{background:C.white,borderRadius:16,overflow:"hidden",marginBottom:10,boxShadow:"0 2px 10px rgba(0,0,0,.06)",animationDelay:`${i*.04}s`}}>
            {/* Header strip */}
            <div style={{background:`linear-gradient(135deg,${tm.color},${tm.color}CC)`,padding:"12px 16px",display:"flex",alignItems:"center",gap:10}}>
              <span style={{fontSize:22}}>{tm.emoji}</span>
              <div style={{flex:1,minWidth:0}}>
                <p style={{fontSize:15,fontWeight:800,color:"#fff",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{cdp.nome}</p>
                <p style={{fontSize:11,color:"rgba(255,255,255,.75)"}}>{tm.label} · {nProds} produto{nProds!==1?"s":""}</p>
              </div>
              {cdp.ativo===false&&<span style={{background:"rgba(0,0,0,.3)",borderRadius:8,padding:"3px 8px",fontSize:10,fontWeight:700,color:"#fff"}}>Inativo</span>}
            </div>
            {/* Body */}
            <div style={{padding:"12px 16px"}}>
              {cdp.descricao&&<p style={{fontSize:12,color:C.gray,marginBottom:8,lineHeight:1.4}}>{cdp.descricao}</p>}
              {prodsNome.length>0&&<p style={{fontSize:11,color:C.mid,marginBottom:8}}>{prodsNome.join(", ")}{nProds>3?` e +${nProds-3}`:""}
                {prodsComPreco>0&&<span style={{color:C.green,fontWeight:700}}> · {prodsComPreco} preço{prodsComPreco>1?"s":""} custom</span>}
              </p>}
              <div style={{display:"flex",gap:6}}>
                <button onClick={()=>openEdit(cdp)}style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",gap:5,border:`1.5px solid ${C.border}`,borderRadius:10,padding:"9px",fontSize:12,fontWeight:700,color:C.dark,background:C.lgray,cursor:"pointer",fontFamily:"inherit"}}><Edit2 size={13}/>Editar</button>
                <button onClick={()=>{setPreviewId(cdp.id);setCatFilter("Todos");setView("preview");}}style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",gap:5,border:`1.5px solid ${tm.color}55`,borderRadius:10,padding:"9px",fontSize:12,fontWeight:700,color:tm.color,background:dark?tm.color+"18":tm.color+"0C",cursor:"pointer",fontFamily:"inherit"}}>🖥️ Preview</button>
                <button onClick={()=>onDelete(cdp.id)}style={{width:40,border:`1.5px solid ${C.border}`,borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",background:C.lgray,cursor:"pointer"}}><Trash2 size={14}color={C.rred}/></button>
              </div>
            </div>
          </div>;
        })}

        <Btn onClick={openNew}icon={<Plus size={16}/>}variant="ghost"style={{marginTop:6}}>Criar novo cardápio</Btn>
      </>}
    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  ENGENHARIA DE CARDÁPIO — Matriz BCG para delivery                        */
/* ══════════════════════════════════════════════════════════════════════════ */
function EngenhariaCardapioScreen({products,sales,nav}){
  const C=useC();const t=useContext(ThemeCtx);
  const dark=t==="dark";
  const active=products.filter(p=>!p.arquivado);
  const eng=calcEngenharia(products,sales);
  const [tab,setTab]=useState(0); // 0=visão geral, 1=por categoria, 2=simulador
  const [simProduct,setSimProduct]=useState(null);
  const [simDelta,setSimDelta]=useState("1.00");
  const [filterQ,setFilterQ]=useState("");
  const [expandedCat,setExpandedCat]=useState(null);

  const hasSales=(sales||[]).length>0;

  if(active.length<2)return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title="🧪 Engenharia de Cardápio"onBack={()=>nav("more")}/>
    <Empty emoji="🧪"title="Dados insuficientes"sub="Cadastre ao menos 2 produtos para usar a Engenharia de Cardápio."action="Calcular"onAction={()=>nav("calculator")}/>
  </div>;

  const quadCounts={estrela:0,cavalo:0,interrogacao:0,abacaxi:0};
  eng.items.forEach(p=>quadCounts[p.quadrante]++);

  // ── Scatter plot SVG ───────────────────────────────────────────────────
  function ScatterPlot(){
    const W=320,H=240,pad={t:20,r:14,b:38,l:48};
    const cW=W-pad.l-pad.r,cH=H-pad.t-pad.b;
    const maxMarg=Math.max(60,Math.max(...eng.items.map(p=>p.margemReal))+5);
    const minMarg=Math.min(0,Math.min(...eng.items.map(p=>p.margemReal))-3);
    const maxPop=Math.max(1,Math.max(...eng.items.map(p=>p.popularidade))+1);
    const toX=pop=>pad.l+(pop/maxPop)*cW;
    const toY=m=>pad.t+cH-((m-minMarg)/(maxMarg-minMarg))*cH;
    const mLine=toY(eng.medianMarg);
    const pLine=toX(eng.medianPop);
    const qColor={estrela:"#16A34A",cavalo:"#B45309",interrogacao:"#1D4ED8",abacaxi:"#DC2626"};
    return<svg width="100%"viewBox={`0 0 ${W} ${H}`}style={{overflow:"visible"}}>
      {/* Quadrant background fills */}
      <rect x={pLine}y={pad.t}width={pad.l+cW-pLine+pad.r}height={mLine-pad.t}fill={dark?"#052E1622":"#DCFCE722"}rx={4}/>
      <rect x={pad.l}y={pad.t}width={pLine-pad.l}height={mLine-pad.t}fill={dark?"#17255422":"#EFF6FF22"}rx={4}/>
      <rect x={pLine}y={mLine}width={pad.l+cW-pLine+pad.r}height={pad.t+cH-mLine}fill={dark?"#42200622":"#FEF3C722"}rx={4}/>
      <rect x={pad.l}y={mLine}width={pLine-pad.l}height={pad.t+cH-mLine}fill={dark?"#3B111122":"#FEE2E222"}rx={4}/>
      {/* Quadrant labels */}
      <text x={pLine+(pad.l+cW+pad.r-pLine)/2}y={pad.t+10}textAnchor="middle"style={{fontSize:9,fill:dark?"#4ADE80":"#16A34A",fontWeight:700,opacity:.7}}>⭐ Estrela</text>
      <text x={pad.l+(pLine-pad.l)/2}y={pad.t+10}textAnchor="middle"style={{fontSize:9,fill:dark?"#60A5FA":"#1D4ED8",fontWeight:700,opacity:.7}}>❓ Interrogação</text>
      <text x={pLine+(pad.l+cW+pad.r-pLine)/2}y={pad.t+cH-4}textAnchor="middle"style={{fontSize:9,fill:dark?"#FBBF24":"#B45309",fontWeight:700,opacity:.7}}>🐴 Cavalo</text>
      <text x={pad.l+(pLine-pad.l)/2}y={pad.t+cH-4}textAnchor="middle"style={{fontSize:9,fill:dark?"#F87171":"#DC2626",fontWeight:700,opacity:.7}}>🍍 Abacaxi</text>
      {/* Median lines */}
      <line x1={pad.l}y1={mLine}x2={W-pad.r}y2={mLine}stroke={dark?"#475569":"#CBD5E1"}strokeWidth={1}strokeDasharray="5,4"/>
      <line x1={pLine}y1={pad.t}x2={pLine}y2={pad.t+cH}stroke={dark?"#475569":"#CBD5E1"}strokeWidth={1}strokeDasharray="5,4"/>
      {/* Axes */}
      <line x1={pad.l}y1={pad.t+cH}x2={W-pad.r}y2={pad.t+cH}stroke={dark?"#334155":"#E5E7EB"}strokeWidth={1}/>
      <line x1={pad.l}y1={pad.t}x2={pad.l}y2={pad.t+cH}stroke={dark?"#334155":"#E5E7EB"}strokeWidth={1}/>
      {/* Axis labels */}
      <text x={W/2}y={H-4}textAnchor="middle"style={{fontSize:10,fill:dark?"#94A3B8":"#6B7280",fontWeight:600}}>Popularidade (vendas)</text>
      <text x={10}y={H/2}textAnchor="middle"style={{fontSize:10,fill:dark?"#94A3B8":"#6B7280",fontWeight:600}}transform={`rotate(-90,10,${H/2})`}>Margem %</text>
      {/* Y ticks */}
      {[0,15,30,45,60].filter(v=>v>=minMarg&&v<=maxMarg).map(v=>(
        <text key={"y"+v}x={pad.l-5}y={toY(v)+3}textAnchor="end"style={{fontSize:8,fill:dark?"#475569":"#9CA3AF"}}>{v}%</text>
      ))}
      {/* Dots */}
      {eng.items.map((p,i)=>{
        const cx=toX(p.popularidade),cy=toY(p.margemReal);
        return<g key={p.id}>
          <circle cx={cx}cy={cy}r={6}fill={qColor[p.quadrante]}opacity={.85}stroke={dark?"#0F172A":"#fff"}strokeWidth={1.5}/>
          {eng.items.length<=12&&<text x={cx}y={cy-9}textAnchor="middle"style={{fontSize:7,fill:dark?"#CBD5E1":"#374151",fontWeight:600}}>{(p.nome||"").slice(0,12)}</text>}
        </g>;
      })}
    </svg>;
  }

  // ── Simulador de mudança de quadrante ──────────────────────────────────
  function SimResult(){
    if(!simProduct)return null;
    const p=eng.items.find(x=>x.id===simProduct);
    if(!p)return null;
    const delta=+simDelta||0;
    // Simular novo preço = precoIdeal + delta → recalcular margem
    const novoPreco=p.precoIdeal+delta;
    const taxaOp=(+p.taxaPlataforma+(+p.taxaPagamento)+(+p.perdaEstimada||0))/100;
    const totalTaxas=novoPreco*taxaOp;
    const novoLucro=novoPreco-totalTaxas-p.custoTotal;
    const novaMargem=(novoLucro/novoPreco)*100;
    // Reclassificar
    const highMarg=novaMargem>=eng.medianMarg;
    const highPop=p.popularidade>=eng.medianPop;
    let novoQuad;
    if(highMarg&&highPop)novoQuad="estrela";
    else if(!highMarg&&highPop)novoQuad="cavalo";
    else if(highMarg&&!highPop)novoQuad="interrogacao";
    else novoQuad="abacaxi";
    const mudou=novoQuad!==p.quadrante;
    const qOld=QUAD_META[p.quadrante];
    const qNew=QUAD_META[novoQuad];
    return<Card style={{marginTop:12,border:mudou?`2px solid ${qNew.color}`:"none"}}>
      <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
        <span style={{fontSize:28}}>{qOld.emoji}</span>
        {mudou&&<><span style={{fontSize:16,color:C.gray}}>→</span><span style={{fontSize:28}}>{qNew.emoji}</span></>}
      </div>
      <p style={{fontSize:13,fontWeight:700,color:C.dark,marginBottom:4}}>{p.nome}</p>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:8}}>
        <div style={{background:dark?C.lgray:C.bg,borderRadius:10,padding:"8px 10px"}}>
          <p style={{fontSize:10,color:C.gray,fontWeight:600}}>Margem atual</p>
          <p style={{fontFamily:"'DM Mono',monospace",fontSize:14,fontWeight:700,color:QUAD_META[p.quadrante].color}}>{p.margemReal.toFixed(1)}%</p>
        </div>
        <div style={{background:dark?C.lgray:C.bg,borderRadius:10,padding:"8px 10px"}}>
          <p style={{fontSize:10,color:C.gray,fontWeight:600}}>Nova margem</p>
          <p style={{fontFamily:"'DM Mono',monospace",fontSize:14,fontWeight:700,color:qNew.color}}>{novaMargem.toFixed(1)}%</p>
        </div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:10}}>
        <div style={{background:dark?C.lgray:C.bg,borderRadius:10,padding:"8px 10px"}}>
          <p style={{fontSize:10,color:C.gray,fontWeight:600}}>Preço atual</p>
          <p style={{fontFamily:"'DM Mono',monospace",fontSize:14,fontWeight:700,color:C.dark}}>{fmt(p.precoIdeal)}</p>
        </div>
        <div style={{background:dark?C.lgray:C.bg,borderRadius:10,padding:"8px 10px"}}>
          <p style={{fontSize:10,color:C.gray,fontWeight:600}}>Preço simulado</p>
          <p style={{fontFamily:"'DM Mono',monospace",fontSize:14,fontWeight:700,color:mudou?qNew.color:C.dark}}>{fmt(novoPreco)}</p>
        </div>
      </div>
      {mudou?<div className="ap"style={{background:dark?qNew.bgD:qNew.bg,borderRadius:12,padding:"12px 14px",border:`1.5px solid ${qNew.color}44`}}>
        <p style={{fontSize:13,fontWeight:800,color:qNew.color,marginBottom:4}}>🔄 Muda para {qNew.label}!</p>
        <p style={{fontSize:12,color:dark?C.mid:C.mid,lineHeight:1.5}}>{qNew.acao}</p>
      </div>
      :<div style={{background:dark?C.lgray:C.bg,borderRadius:12,padding:"12px 14px"}}>
        <p style={{fontSize:12,color:C.gray,lineHeight:1.5}}>Com esse ajuste, o produto permanece como <b style={{color:qOld.color}}>{qOld.label}</b>. Tente um valor maior{delta>0?" ou reduza custos":""}.</p>
      </div>}
    </Card>;
  }

  // ── Lista filtrada de produtos por quadrante ─────────────────────────
  const filtered=filterQ?eng.items.filter(p=>p.nome.toLowerCase().includes(filterQ.toLowerCase())):eng.items;
  const grouped={estrela:[],cavalo:[],interrogacao:[],abacaxi:[]};
  filtered.forEach(p=>grouped[p.quadrante].push(p));

  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title="🧪 Engenharia de Cardápio"sub={hasSales?`${active.length} produtos analisados`:"Registre vendas para análise completa"}onBack={()=>nav("more")}/>

    {/* Warning if no sales data */}
    {!hasSales&&<div style={{background:dark?"#422006":"#FEF3C7",padding:"12px 16px",display:"flex",alignItems:"center",gap:10}}>
      <span style={{fontSize:18}}>⚠️</span>
      <p style={{fontSize:12,color:dark?"#FBBF24":"#92400E",lineHeight:1.4,flex:1}}>Sem vendas registradas, a popularidade será zero para todos os produtos. <b style={{cursor:"pointer",textDecoration:"underline"}}onClick={()=>nav("vendas")}>Registre vendas</b> para uma análise precisa.</p>
    </div>}

    {/* Tabs */}
    <div style={{display:"flex",background:C.white,borderBottom:`1px solid ${C.border}`}}>
      {["Visão Geral","Por Categoria","Simulador"].map((label,i)=>(
        <button key={label}onClick={()=>setTab(i)}style={{flex:1,border:"none",borderBottom:`3px solid ${tab===i?"#B3261E":"transparent"}`,background:"transparent",padding:"13px 6px",fontSize:13,fontWeight:700,cursor:"pointer",color:tab===i?"#B3261E":C.gray,fontFamily:"inherit",transition:"all .2s"}}>{label}</button>
      ))}
    </div>

    <div style={{padding:14}}>

    {/* ══════ TAB 0 — VISÃO GERAL ══════ */}
    {tab===0&&<>
      {/* Scatter plot */}
      <Card style={{marginBottom:12,paddingBottom:8}}>
        <SectionLabel>Matriz de engenharia</SectionLabel>
        <ScatterPlot/>
        <p style={{fontSize:10,color:C.gray,textAlign:"center",marginTop:4}}>Cada ponto = 1 produto · Linhas tracejadas = medianas</p>
      </Card>

      {/* Quadrant summary cards */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:9,marginBottom:14}}>
        {["estrela","cavalo","interrogacao","abacaxi"].map(q=>{
          const m=QUAD_META[q];
          return<Card key={q}style={{padding:"12px 10px",borderLeft:`4px solid ${m.color}`}}>
            <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:6}}>
              <span style={{fontSize:20}}>{m.emoji}</span>
              <div>
                <p style={{fontSize:13,fontWeight:800,color:m.color}}>{quadCounts[q]}</p>
                <p style={{fontSize:10,color:C.gray,fontWeight:600}}>{m.label}</p>
              </div>
            </div>
            <p style={{fontSize:10,color:C.mid,lineHeight:1.4}}>{m.tip}</p>
          </Card>;
        })}
      </div>

      {/* Product list by quadrant */}
      <div style={{position:"relative",marginBottom:12}}>
        <Search size={16}color={C.gray}style={{position:"absolute",left:14,top:12,zIndex:1}}/>
        <input value={filterQ}onChange={e=>setFilterQ(e.target.value)}placeholder="Buscar produto..."style={{width:"100%",border:`1.5px solid ${C.border}`,borderRadius:12,padding:"10px 14px 10px 38px",fontSize:14,background:C.lgray,color:C.dark,fontFamily:"inherit",outline:"none"}}/>
      </div>

      {["estrela","cavalo","interrogacao","abacaxi"].map(q=>{
        const ps=grouped[q];
        if(ps.length===0)return null;
        const m=QUAD_META[q];
        return<div key={q}style={{marginBottom:14}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
            <span style={{fontSize:16}}>{m.emoji}</span>
            <span style={{fontSize:12,fontWeight:800,color:m.color,textTransform:"uppercase",letterSpacing:1}}>{m.label} ({ps.length})</span>
          </div>
          {ps.sort((a,b)=>b.margemReal-a.margemReal).map((p,i)=>(
            <div key={p.id}className="au"onClick={()=>{setSimProduct(p.id);setTab(2);}}style={{display:"flex",alignItems:"center",gap:12,background:C.white,borderRadius:14,padding:"12px 14px",marginBottom:6,cursor:"pointer",boxShadow:"0 1px 6px rgba(0,0,0,.05)",animationDelay:`${i*.03}s`}}>
              <div style={{width:38,height:38,borderRadius:10,background:dark?m.bgD:m.bg,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,flexShrink:0}}>{m.emoji}</div>
              <div style={{flex:1,minWidth:0}}>
                <p style={{fontSize:13,fontWeight:700,color:C.dark,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{p.nome}</p>
                <p style={{fontSize:11,color:C.gray}}>{p.categoria} · {p.popularidade} venda{p.popularidade!==1?"s":""}</p>
              </div>
              <div style={{textAlign:"right",flexShrink:0}}>
                <p style={{fontFamily:"'DM Mono',monospace",fontSize:13,fontWeight:700,color:m.color}}>{p.margemReal.toFixed(1)}%</p>
                <p style={{fontFamily:"'DM Mono',monospace",fontSize:11,color:C.gray}}>{fmt(p.precoIdeal)}</p>
              </div>
              <ChevronRight size={14}color={C.gray}/>
            </div>
          ))}
          <div style={{background:dark?m.bgD:m.bg,borderRadius:10,padding:"10px 12px",marginTop:4}}>
            <p style={{fontSize:11,color:dark?m.color:m.color,fontWeight:600,lineHeight:1.5}}>💡 {m.acao}</p>
          </div>
        </div>;
      })}
    </>}

    {/* ══════ TAB 1 — POR CATEGORIA ══════ */}
    {tab===1&&<>
      <Card style={{marginBottom:14}}>
        <SectionLabel>Resumo por categoria</SectionLabel>
        <p style={{fontSize:12,color:C.gray,marginBottom:12,lineHeight:1.5}}>Veja como cada categoria está distribuída nos 4 quadrantes.</p>
      </Card>

      {eng.cats.map((cat,ci)=>{
        const isOpen=expandedCat===cat.cat;
        const catProducts=eng.items.filter(p=>p.categoria===cat.cat);
        return<div key={cat.cat}style={{marginBottom:10}}>
          <Card onClick={()=>setExpandedCat(isOpen?null:cat.cat)}style={{cursor:"pointer",padding:"14px 16px"}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
              <div>
                <p style={{fontSize:14,fontWeight:800,color:C.dark}}>{cat.cat}</p>
                <p style={{fontSize:11,color:C.gray}}>{cat.count} produto{cat.count>1?"s":""} · margem média {cat.avgMarg.toFixed(1)}%</p>
              </div>
              <ChevronRight size={18}color={C.gray}style={{transform:isOpen?"rotate(90deg)":"none",transition:"transform .2s"}}/>
            </div>
            {/* Mini quadrant bar */}
            <div style={{display:"flex",gap:4,marginTop:10}}>
              {["estrela","cavalo","interrogacao","abacaxi"].map(q=>{
                const n=cat.quadrantes[q];
                const m=QUAD_META[q];
                if(n===0)return null;
                return<div key={q}style={{flex:n,height:6,borderRadius:3,background:m.color,minWidth:4,transition:"flex .4s ease"}}title={`${m.label}: ${n}`}/>;
              })}
            </div>
            <div style={{display:"flex",gap:10,marginTop:8,flexWrap:"wrap"}}>
              {["estrela","cavalo","interrogacao","abacaxi"].map(q=>{
                const n=cat.quadrantes[q];
                if(n===0)return null;
                const m=QUAD_META[q];
                return<span key={q}style={{fontSize:10,color:m.color,fontWeight:700}}>{m.emoji} {n}</span>;
              })}
            </div>
          </Card>
          {isOpen&&<div className="ai"style={{padding:"6px 0 4px"}}>
            {catProducts.sort((a,b)=>b.margemReal-a.margemReal).map(p=>{
              const m=QUAD_META[p.quadrante];
              return<div key={p.id}onClick={()=>{setSimProduct(p.id);setTab(2);}}style={{display:"flex",alignItems:"center",gap:10,background:C.white,borderRadius:12,padding:"10px 12px",marginBottom:5,cursor:"pointer",boxShadow:"0 1px 4px rgba(0,0,0,.04)"}}>
                <span style={{fontSize:14}}>{m.emoji}</span>
                <div style={{flex:1,minWidth:0}}>
                  <p style={{fontSize:12,fontWeight:700,color:C.dark,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{p.nome}</p>
                  <p style={{fontSize:10,color:C.gray}}>{p.popularidade} vendas</p>
                </div>
                <div style={{textAlign:"right"}}>
                  <p style={{fontFamily:"'DM Mono',monospace",fontSize:12,fontWeight:700,color:m.color}}>{p.margemReal.toFixed(1)}%</p>
                </div>
              </div>;
            })}
          </div>}
        </div>;
      })}
    </>}

    {/* ══════ TAB 2 — SIMULADOR ══════ */}
    {tab===2&&<>
      <Card style={{marginBottom:12}}>
        <SectionLabel>Simulador de mudança de quadrante</SectionLabel>
        <p style={{fontSize:12,color:C.gray,marginBottom:12,lineHeight:1.5}}>Selecione um produto e veja se uma mudança de preço altera o quadrante dele.</p>
        <div style={{marginBottom:12}}>
          <label style={{fontSize:11,fontWeight:700,color:C.mid,textTransform:"uppercase",letterSpacing:.5,marginBottom:5,display:"block"}}>Produto</label>
          <select value={simProduct||""}onChange={e=>setSimProduct(e.target.value)}style={{width:"100%",border:`1.5px solid ${C.border}`,borderRadius:12,padding:"11px 14px",fontSize:14,background:C.lgray,color:C.dark,fontFamily:"inherit",outline:"none",cursor:"pointer"}}>
            <option value="">Selecione um produto</option>
            {eng.items.sort((a,b)=>a.nome.localeCompare(b.nome)).map(p=>{
              const m=QUAD_META[p.quadrante];
              return<option key={p.id}value={p.id}>{m.emoji} {p.nome} ({p.margemReal.toFixed(1)}%)</option>;
            })}
          </select>
        </div>
        <div>
          <label style={{fontSize:11,fontWeight:700,color:C.mid,textTransform:"uppercase",letterSpacing:.5,marginBottom:5,display:"block"}}>Ajuste no preço (R$)</label>
          <div style={{display:"flex",gap:8,alignItems:"center"}}>
            <button onClick={()=>setSimDelta(d=>(+d-0.5).toFixed(2))}style={{width:40,height:40,borderRadius:10,border:`1.5px solid ${C.border}`,background:C.lgray,cursor:"pointer",fontSize:18,color:C.dark,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center"}}>−</button>
            <input type="number"value={simDelta}onChange={e=>setSimDelta(e.target.value)}step="0.50"style={{flex:1,border:`1.5px solid ${C.border}`,borderRadius:12,padding:"10px 14px",fontSize:16,fontFamily:"'DM Mono',monospace",fontWeight:700,textAlign:"center",background:C.lgray,color:+simDelta>0?C.green:+simDelta<0?C.rred:C.dark,outline:"none"}}/>
            <button onClick={()=>setSimDelta(d=>(+d+0.5).toFixed(2))}style={{width:40,height:40,borderRadius:10,border:`1.5px solid ${C.border}`,background:C.lgray,cursor:"pointer",fontSize:18,color:C.dark,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center"}}>+</button>
          </div>
          {/* Quick presets */}
          <div style={{display:"flex",gap:6,marginTop:10,flexWrap:"wrap"}}>
            {[-3,-2,-1,1,2,3,5].map(v=>(
              <button key={v}onClick={()=>setSimDelta(v.toFixed(2))}style={{border:`1.5px solid ${v>0?C.gB:C.border}`,borderRadius:8,padding:"5px 10px",fontSize:11,fontFamily:"'DM Mono',monospace",fontWeight:700,background:+simDelta===v?(v>0?C.gL:C.rL):C.lgray,color:v>0?C.green:v<0?C.rred:C.dark,cursor:"pointer"}}>{v>0?"+":""}{v.toFixed(2)}</button>
            ))}
          </div>
        </div>
      </Card>

      <SimResult/>

      {/* Quick reference */}
      <Card style={{marginTop:14}}>
        <SectionLabel>Como funciona</SectionLabel>
        <div style={{display:"grid",gap:10}}>
          {["estrela","cavalo","interrogacao","abacaxi"].map(q=>{
            const m=QUAD_META[q];
            return<div key={q}style={{display:"flex",gap:10,alignItems:"flex-start"}}>
              <span style={{fontSize:22,flexShrink:0}}>{m.emoji}</span>
              <div>
                <p style={{fontSize:12,fontWeight:800,color:m.color}}>{m.label}</p>
                <p style={{fontSize:11,color:C.mid,lineHeight:1.5}}>{m.tip}</p>
              </div>
            </div>;
          })}
        </div>
        <div style={{background:dark?C.lgray:C.bg,borderRadius:10,padding:"10px 12px",marginTop:12}}>
          <p style={{fontSize:11,color:C.gray,lineHeight:1.5}}>📐 A classificação usa as <b>medianas</b> de margem ({eng.medianMarg.toFixed(1)}%) e vendas ({eng.medianPop}) como linha de corte. Produtos acima da mediana em ambos os eixos são Estrelas.</p>
        </div>
      </Card>
    </>}

    </div>
  </div>;
}

function ScoreLojaScreen({products,combos,goals,sales,scoreHistory,onSaveSnapshot,nav}){
  const C=useC();const t=useContext(ThemeCtx);
  const dark=t==="dark";
  const gs=useGetStatus();
  const score=calcScoreLoja(products,goals,sales);
  const scoreAnim=useCountUp(score.total);
  const active=products.filter(p=>!p.arquivado);
  const bizColor=healthColor(score.total,dark);

  // ── Snapshot automático (uma vez por dia) ──────────────────────────────
  useEffect(()=>{
    if(active.length===0||!onSaveSnapshot)return;
    const today=new Date().toISOString().slice(0,10);
    const jaTemHoje=(scoreHistory||[]).find(s=>s.id===today);
    if(!jaTemHoje){
      onSaveSnapshot({
        id:today,date:today,total:score.total,
        dims:score.dims.map(d=>({id:d.id,pts:d.pts,max:d.max}))
      });
    }
  },[active.length]);// eslint-disable-line

  // ── Tendência vs ontem ─────────────────────────────────────────────────
  const hist=[...(scoreHistory||[])].sort((a,b)=>a.id<b.id?-1:1);
  const today=new Date().toISOString().slice(0,10);
  const snapHoje=hist.find(s=>s.id===today)||{total:score.total};
  const snapAntes=hist.filter(s=>s.id<today).slice(-1)[0];
  const diff=snapAntes?score.total-snapAntes.total:0;
  const trend=diff>0?"↑":diff<0?"↓":"=";
  const trendColor=diff>0?C.green:diff<0?C.rred:C.gray;

  // ── Projeção "e se resolver tudo" ─────────────────────────────────────
  const ganhoTotal=score.acoes.reduce((s,a)=>s+(a.ganho||0),0);
  const projecao=Math.min(100,score.total+ganhoTotal);

  // ── Gráfico SVG de evolução ────────────────────────────────────────────
  function ScoreEvolutionChart(){
    // Últimos 30 dias — preenche dias sem snapshot com null
    const days=[];
    for(let i=29;i>=0;i--){
      const d=new Date();d.setDate(d.getDate()-i);
      const key=d.toISOString().slice(0,10);
      const snap=hist.find(s=>s.id===key);
      days.push({key,val:snap?snap.total:null,label:d.getDate()});
    }
    const withData=days.filter(d=>d.val!==null);
    if(withData.length<2)return<div style={{textAlign:"center",padding:"20px 0",color:C.gray,fontSize:12}}>
      Visite esta tela em dias diferentes para ver a evolução do seu score.
    </div>;

    const W=320,H=110,padL=28,padR=8,padT=10,padB=24;
    const chartW=W-padL-padR,chartH=H-padT-padB;
    const minV=Math.max(0,Math.min(...withData.map(d=>d.val))-10);
    const maxV=Math.min(100,Math.max(...withData.map(d=>d.val))+10);
    const toX=(i)=>padL+(i/(days.length-1))*chartW;
    const toY=(v)=>padT+chartH-((v-minV)/(maxV-minV||1))*chartH;

    // Build path only through days with data
    const segments=[];let seg=[];
    days.forEach((d,i)=>{
      if(d.val!==null){seg.push({x:toX(i),y:toY(d.val),d});}
      else if(seg.length){segments.push(seg);seg=[];}
    });
    if(seg.length)segments.push(seg);

    const gradId="scHist"+Math.random().toString(36).slice(2,6);
    const lastSeg=segments[segments.length-1];
    const lastPt=lastSeg?lastSeg[lastSeg.length-1]:null;

    return<svg width="100%"viewBox={`0 0 ${W} ${H}`}style={{overflow:"visible"}}>
      <defs>
        <linearGradient id={gradId}x1="0"y1="0"x2="0"y2="1">
          <stop offset="0%"stopColor={bizColor}stopOpacity="0.25"/>
          <stop offset="100%"stopColor={bizColor}stopOpacity="0"/>
        </linearGradient>
      </defs>
      {/* Y gridlines */}
      {[0,50,100].map(v=>{
        const y=toY(Math.max(minV,Math.min(maxV,v)));
        if(y<padT||y>padT+chartH)return null;
        return<g key={v}>
          <line x1={padL}y1={y}x2={W-padR}y2={y}stroke={dark?"#1E293B":"#F0F0F2"}strokeWidth={1}/>
          <text x={padL-4}y={y+4}textAnchor="end"style={{fontSize:9,fill:dark?"#475569":"#9CA3AF"}}>{v}</text>
        </g>;
      })}
      {/* Area + Line per segment */}
      {segments.map((seg,si)=>{
        if(seg.length<2)return null;
        const pts=seg.map(p=>`${p.x},${p.y}`).join(" ");
        const areaD=`M ${seg[0].x} ${padT+chartH} L ${seg.map(p=>`${p.x} ${p.y}`).join(" L ")} L ${seg[seg.length-1].x} ${padT+chartH} Z`;
        return<g key={si}>
          <path d={areaD}fill={`url(#${gradId})`}/>
          <polyline points={pts}fill="none"stroke={bizColor}strokeWidth={2.5}strokeLinecap="round"strokeLinejoin="round"/>
        </g>;
      })}
      {/* Dots for data points */}
      {withData.map((d,i)=>{
        const idx=days.findIndex(x=>x.key===d.key);
        return<circle key={d.key}cx={toX(idx)}cy={toY(d.val)}r={d.key===today?5:3}
          fill={d.key===today?bizColor:C.white}stroke={bizColor}strokeWidth={d.key===today?0:2}/>;
      })}
      {/* Last value label */}
      {lastPt&&<text x={lastPt.x}y={lastPt.y-8}textAnchor="middle"style={{fontSize:10,fontWeight:700,fill:bizColor}}>{lastPt.d.val}</text>}
      {/* X axis labels — every 7 days */}
      {days.filter((_,i)=>i%7===0||i===days.length-1).map((d,i,arr)=>(
        <text key={d.key}x={toX(days.findIndex(x=>x.key===d.key))}y={H-4}
          textAnchor={i===arr.length-1?"end":"middle"}
          style={{fontSize:9,fill:dark?"#475569":"#9CA3AF"}}>{d.label}</text>
      ))}
    </svg>;
  }

  if(active.length===0)return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title="🏆 Score da Loja"onBack={()=>nav("dashboard")}/>
    <Empty emoji="📊"title="Nenhum produto cadastrado"sub="Cadastre produtos para ver o score completo da sua loja."action="Calcular"onAction={()=>nav("calculator")}/>
  </div>;

  // Big gauge SVG
  const GaugeArc=({val})=>{
    const R=80,cx=100,cy=90;
    const toRad=d=>d*Math.PI/180;
    const arcPath=(ang)=>{const rad=toRad(ang);return{x:cx+R*Math.cos(rad),y:cy+R*Math.sin(rad)};};
    const p2=arcPath(toRad(-210+240*(Math.min(val,100)/100)));
    const largeArc=240*(val/100)>180?1:0;
    const color=val>=80?"#16A34A":val>=60?"#CA8A04":val>=40?"#EA580C":val>=20?"#DC2626":"#9F1239";
    return<svg width={200}height={130}viewBox="0 0 200 130">
      <path d={`M ${arcPath(toRad(-210)).x} ${arcPath(toRad(-210)).y} A ${R} ${R} 0 1 1 ${arcPath(toRad(30)).x} ${arcPath(toRad(30)).y}`}
        fill="none"stroke={dark?"#1E293B":"#F0F0F2"}strokeWidth={16}strokeLinecap="round"/>
      {val>0&&<path d={`M ${arcPath(toRad(-210)).x} ${arcPath(toRad(-210)).y} A ${R} ${R} 0 ${largeArc} 1 ${p2.x} ${p2.y}`}
        fill="none"stroke={color}strokeWidth={16}strokeLinecap="round"/>}
      <text x="100"y="85"textAnchor="middle"dominantBaseline="middle"
        style={{fontSize:36,fontWeight:900,fontFamily:"'Syne',sans-serif",fill:color}}>{scoreAnim}</text>
      <text x="100"y="108"textAnchor="middle"style={{fontSize:12,fontWeight:700,fill:dark?"#94A3B8":"#9CA3AF"}}>
        {healthLabel(score.total).toUpperCase()}
      </text>
    </svg>;
  };

  return<div style={{background:C.bg,minHeight:"100vh",paddingBottom:32}}>
    <Header title="🏆 Score da Loja"sub="Diagnóstico completo do seu negócio"onBack={()=>nav("dashboard")}/>
    <div style={{padding:"0 14px 14px"}}>

      {/* ── GAUGE HERO ── */}
      <Card className="au"style={{marginBottom:12,textAlign:"center",padding:"20px 16px"}}>
        <div style={{display:"flex",justifyContent:"center",position:"relative"}}>
          <GaugeArc val={score.total}/>
          {/* Tendência badge */}
          {snapAntes&&<div style={{position:"absolute",top:0,right:0,background:diff===0?C.lgray:diff>0?C.gL:C.rL,border:`1.5px solid ${trendColor}44`,borderRadius:12,padding:"6px 10px",textAlign:"center"}}>
            <p style={{fontSize:18,lineHeight:1}}>{trend}</p>
            <p style={{fontSize:11,fontWeight:800,color:trendColor}}>{diff===0?"=":Math.abs(diff)+" pts"}</p>
            <p style={{fontSize:9,color:C.gray}}>vs ontem</p>
          </div>}
        </div>
        <p style={{fontSize:13,color:C.gray,marginTop:4,lineHeight:1.5}}>
          Score calculado com base em <strong>5 dimensões</strong> do seu cardápio
        </p>
        {/* Nível reference */}
        <div style={{display:"flex",justifyContent:"center",gap:6,flexWrap:"wrap",marginTop:12}}>
          {[["0–19","Crítico","#9F1239"],["20–39","Fraco","#DC2626"],["40–59","Regular","#EA580C"],["60–79","Saudável","#CA8A04"],["80–100","Excelente","#16A34A"]].map(([r,l,c])=>(
            <div key={l}style={{background:score.total>=+r.split("–")[0]&&score.total<=+r.split("–")[1]?c+"22":C.lgray,border:`1px solid ${score.total>=+r.split("–")[0]&&score.total<=+r.split("–")[1]?c:"transparent"}`,borderRadius:8,padding:"4px 10px",textAlign:"center"}}>
              <p style={{fontSize:10,fontWeight:700,color:score.total>=+r.split("–")[0]&&score.total<=+r.split("–")[1]?c:C.gray}}>{l}</p>
              <p style={{fontSize:9,color:C.gray}}>{r}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* ── GRÁFICO DE EVOLUÇÃO ── */}
      {hist.length>0&&<Card className="au"style={{marginBottom:12,animationDelay:".03s"}}>
        <SectionLabel>📈 Evolução do score</SectionLabel>
        <p style={{fontSize:11,color:C.gray,marginBottom:10}}>Últimos 30 dias · cada ponto = uma visita</p>
        <ScoreEvolutionChart/>
        {hist.length>=2&&<div style={{display:"flex",justifyContent:"space-between",marginTop:10,paddingTop:10,borderTop:`1px solid ${C.border}`}}>
          {[["Hoje",score.total],["Máx.",Math.max(...hist.map(s=>s.total))],["Mín.",Math.min(...hist.map(s=>s.total))],["Média",Math.round(hist.reduce((s,x)=>s+x.total,0)/hist.length)]].map(([l,v])=>(
            <div key={l}style={{textAlign:"center"}}>
              <p style={{fontFamily:"'DM Mono',monospace",fontSize:16,fontWeight:700,color:bizColor}}>{v}</p>
              <p style={{fontSize:10,color:C.gray}}>{l}</p>
            </div>
          ))}
        </div>}
      </Card>}

      {/* ── PROJEÇÃO "E SE" ── */}
      {score.acoes.length>0&&ganhoTotal>0&&<Card className="au"style={{marginBottom:12,animationDelay:".04s",background:`linear-gradient(135deg,${C.gL},${C.white})`}}>
        <SectionLabel>🚀 Se resolver todas as pendências</SectionLabel>
        <div style={{display:"flex",alignItems:"center",gap:16,padding:"8px 0"}}>
          <div style={{textAlign:"center"}}>
            <p style={{fontSize:11,color:C.gray,marginBottom:2}}>Atual</p>
            <p style={{fontFamily:"'Syne',sans-serif",fontSize:28,fontWeight:900,color:bizColor}}>{score.total}</p>
          </div>
          <div style={{flex:1,textAlign:"center"}}>
            <div style={{height:4,background:C.lgray,borderRadius:2,position:"relative",overflow:"visible"}}>
              <div style={{width:`${(projecao/100)*100}%`,height:"100%",background:C.green,borderRadius:2}}/>
              <div style={{position:"absolute",top:-14,right:0,fontSize:18}}>→</div>
            </div>
            <p style={{fontSize:10,color:C.green,fontWeight:700,marginTop:4}}>+{ganhoTotal} pontos possíveis</p>
          </div>
          <div style={{textAlign:"center"}}>
            <p style={{fontSize:11,color:C.gray,marginBottom:2}}>Projetado</p>
            <p style={{fontFamily:"'Syne',sans-serif",fontSize:28,fontWeight:900,color:C.green}}>{projecao}</p>
          </div>
        </div>
        {projecao>=60&&score.total<60&&<p style={{fontSize:12,color:C.green,fontWeight:700,textAlign:"center",marginTop:6}}>✨ Resolvendo isso, você sobe para {healthLabel(projecao)}!</p>}
      </Card>}

      {/* ── DIMENSÕES ── */}
      <SectionLabel>📐 Dimensões do score</SectionLabel>
      <Card style={{marginBottom:12,padding:"14px 16px"}}>
        {score.dims.map((d,i)=>{
          const pct=Math.round((d.pts/d.max)*100);
          const barColor=pct>=70?C.green:pct>=40?C.yellow:C.rred;
          return<div key={d.id}style={{marginBottom:i<score.dims.length-1?14:0}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:5}}>
              <div style={{display:"flex",alignItems:"center",gap:7}}>
                <span style={{fontSize:16}}>{d.icon}</span>
                <div>
                  <p style={{fontSize:13,fontWeight:700,color:C.dark}}>{d.label}</p>
                  <p style={{fontSize:11,color:C.gray}}>{d.detalhe}</p>
                </div>
              </div>
              <div style={{textAlign:"right",flexShrink:0,paddingLeft:10}}>
                <span style={{fontFamily:"'DM Mono',monospace",fontSize:13,fontWeight:700,color:barColor}}>{d.pts}<span style={{fontSize:10,color:C.gray}}>/{d.max}</span></span>
              </div>
            </div>
            <div style={{height:6,background:C.lgray,borderRadius:3,overflow:"hidden"}}>
              <div style={{width:`${pct}%`,height:"100%",background:barColor,borderRadius:3,transition:"width .6s ease"}}/>
            </div>
          </div>;
        })}
      </Card>

      {/* ── AÇÕES RECOMENDADAS ── */}
      {score.acoes.length>0&&<>
        <SectionLabel>🎯 Ações para melhorar seu score</SectionLabel>
        <div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:12}}>
          {score.acoes.map((a,i)=><div key={i}style={{background:C.white,border:`1.5px solid ${C.border}`,borderRadius:14,padding:"13px 14px",display:"flex",gap:12,alignItems:"flex-start",cursor:"pointer"}}onClick={()=>nav(a.screen)}>
            <span style={{fontSize:22,flexShrink:0}}>{a.icon}</span>
            <div style={{flex:1}}>
              <p style={{fontSize:13,fontWeight:700,color:C.dark,marginBottom:3}}>{a.titulo}</p>
              <p style={{fontSize:12,color:C.gray,lineHeight:1.5}}>{a.detalhe}</p>
            </div>
            <div style={{flexShrink:0,display:"flex",flexDirection:"column",alignItems:"flex-end",gap:4}}>
              <span style={{background:C.gL,color:C.green,fontSize:10,fontWeight:800,padding:"3px 8px",borderRadius:10}}>+{a.ganho}pts</span>
              <ChevronRight size={14}color={C.gray}/>
            </div>
          </div>)}
        </div>
      </>}

      {/* ── SCORE POR CATEGORIA ── */}
      {score.cats.length>0&&<>
        <SectionLabel>📂 Score por categoria</SectionLabel>
        <div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:12}}>
          {score.cats.map((cat,i)=>{
            const catColor=healthColor(cat.score,dark);
            const medal=i===0?"🥇":i===1?"🥈":i===2?"🥉":"";
            return<div key={cat.cat}style={{background:C.white,border:`1.5px solid ${C.border}`,borderRadius:13,padding:"12px 14px",display:"flex",alignItems:"center",gap:12}}>
              <ScoreRing score={cat.score}size={48}/>
              <div style={{flex:1}}>
                <div style={{display:"flex",alignItems:"center",gap:5,marginBottom:3}}>
                  {medal&&<span style={{fontSize:14}}>{medal}</span>}
                  <p style={{fontSize:14,fontWeight:700,color:C.dark}}>{cat.cat}</p>
                  {cat.alertas>0&&<span style={{background:C.rL,color:C.rred,fontSize:10,fontWeight:800,padding:"1px 6px",borderRadius:8}}>{cat.alertas} alerta{cat.alertas>1?"s":""}</span>}
                </div>
                <p style={{fontSize:11,color:C.gray}}>{cat.count} produto{cat.count!==1?"s":""} · margem média {cat.avgMarg.toFixed(1)}%</p>
              </div>
              <div style={{textAlign:"right",flexShrink:0}}>
                <p style={{fontFamily:"'Syne',sans-serif",fontSize:18,fontWeight:900,color:catColor}}>{healthLabel(cat.score)}</p>
              </div>
            </div>;
          })}
        </div>
      </>}

      {/* ── TOP E PIORES PRODUTOS ── */}
      {active.length>=2&&(()=>{
        const sorted=[...active].sort((a,b)=>b.margemReal-a.margemReal);
        const tops=sorted.slice(0,3);
        const piores=sorted.slice(-3).reverse();
        return<>
          <SectionLabel>⭐ Melhores produtos</SectionLabel>
          <Card style={{marginBottom:12}}>
            {tops.map((p,i)=>{
              const s=gs(p.margemReal);
              return<div key={p.id}style={{display:"flex",alignItems:"center",gap:10,padding:"10px 0",borderBottom:i<tops.length-1?`1px solid ${C.border}`:"none"}}>
                <span style={{fontSize:18,width:24,textAlign:"center"}}>{i===0?"🥇":i===1?"🥈":"🥉"}</span>
                <div style={{flex:1}}>
                  <p style={{fontSize:13,fontWeight:700,color:C.dark}}>{p.nome}</p>
                  <p style={{fontSize:11,color:C.gray}}>{p.categoria}</p>
                </div>
                <div style={{textAlign:"right"}}>
                  <p style={{fontFamily:"'DM Mono',monospace",fontSize:14,fontWeight:700,color:s.fg}}>{p.margemReal.toFixed(1)}%</p>
                  <p style={{fontSize:11,color:C.gray}}>{fmt(p.lucroLiquido)}/un</p>
                </div>
              </div>;
            })}
          </Card>

          <SectionLabel>⚠️ Produtos que precisam de atenção</SectionLabel>
          <Card style={{marginBottom:16}}>
            {piores.map((p,i)=>{
              const s=gs(p.margemReal);
              return<div key={p.id}style={{display:"flex",alignItems:"center",gap:10,padding:"10px 0",borderBottom:i<piores.length-1?`1px solid ${C.border}`:"none"}}>
                <span style={{fontSize:18,width:24,textAlign:"center"}}>{["🚨","🔴","⚠️"][i]}</span>
                <div style={{flex:1}}>
                  <p style={{fontSize:13,fontWeight:700,color:C.dark}}>{p.nome}</p>
                  <p style={{fontSize:11,color:C.gray}}>{p.categoria}</p>
                </div>
                <div style={{textAlign:"right"}}>
                  <p style={{fontFamily:"'DM Mono',monospace",fontSize:14,fontWeight:700,color:s.fg}}>{p.margemReal.toFixed(1)}%</p>
                  <p style={{fontSize:11,color:C.gray}}>{fmt(p.precoIdeal)} ideal</p>
                </div>
              </div>;
            })}
          </Card>
        </>;
      })()}

    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  BOTTOM NAV                                                                */
/* ══════════════════════════════════════════════════════════════════════════ */
function BottomNav({screen,nav,badges}){
  const C=useC();const A=useAccent();
  const items=[{id:"dashboard",label:"Início",Icon:Home},{id:"calculator",label:"Calcular",Icon:Calculator},{id:"products",label:"Produtos",Icon:Package},{id:"combos",label:"Combos",Icon:ShoppingBag},{id:"more",label:"Mais",Icon:MoreHorizontal}];
  const moreIds=["simulator","comparator","history","settings","backup","recipes","promo"];
  const active=items.find(i=>i.id===screen)?screen:moreIds.includes(screen)?"more":"dashboard";
  const bm={dashboard:badges?.dashboard||0,products:badges?.products||0,more:badges?.more||0};
  return<div style={{position:"fixed",bottom:0,left:0,right:0,width:"100%",background:C.white,borderTop:`1px solid ${C.border}`,display:"flex",flexDirection:"column",zIndex:100,boxShadow:"0 -4px 24px rgba(0,0,0,.08)"}}>
    <div style={{display:"flex"}}>
      {items.map(({id,label,Icon})=>{
        const on=active===id;
        const bdg=bm[id]||0;
        return<button key={id}onClick={()=>nav(id)}style={{flex:1,background:"none",border:"none",padding:"9px 4px 10px",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",gap:3,transition:"transform .15s"}}onTouchStart={e=>e.currentTarget.style.transform="scale(.9)"}onTouchEnd={e=>e.currentTarget.style.transform="scale(1)"}>
          {id==="calculator"?(
            <div style={{background:on?A.primary:C.lgray,borderRadius:14,padding:"8px 10px",marginTop:-20,boxShadow:on?`0 4px 16px ${A.primary}55`:"0 2px 8px rgba(0,0,0,.1)",transition:"all .25s cubic-bezier(.22,1,.36,1)"}}>
              <Icon size={22}color={on?"#fff":C.gray}/>
            </div>
          ):<div style={{position:"relative",display:"flex",flexDirection:"column",alignItems:"center"}}>
            <Icon size={22}color={on?A.primary:"#9CA3AF"}style={{transition:"color .2s"}}/>
            {on&&!bdg&&<div style={{position:"absolute",top:-4,width:5,height:5,borderRadius:"50%",background:A.primary}}/>}
            {bdg>0&&<div className="ap"style={{position:"absolute",top:-6,right:-10,minWidth:16,height:16,borderRadius:8,background:"#DC2626",display:"flex",alignItems:"center",justifyContent:"center",padding:"0 4px",boxShadow:"0 2px 6px rgba(220,38,38,.4)"}}><span style={{fontSize:9,fontWeight:800,color:"#fff",lineHeight:1}}>{bdg>9?"9+":bdg}</span></div>}
          </div>}
          <span style={{fontSize:10,fontWeight:on?700:500,color:on?A.primary:"#9CA3AF",lineHeight:1,marginTop:id==="calculator"?4:0,transition:"color .2s"}}>{label}</span>
        </button>;
      })}
    </div>
    <div style={{height:"env(safe-area-inset-bottom,16px)",minHeight:16,background:C.white}}/>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  APP ROOT                                                                  */
/* ══════════════════════════════════════════════════════════════════════════ */
export default function App(){
  const [screen,setScreen]=useState("splash");
  const [settings,setSettings]=useState(DEF_SETTINGS);
  const [products,setProducts]=useState([]);
  const [recipes,setRecipes]=useState([]);
  const [combos,setCombos]=useState([]);
  const [history,setHistory]=useState([]);
  const [goals,setGoals]=useState(null);
  const [opCosts,setOpCosts]=useState(null);
  const [sales,setSales]=useState([]);
  const [priceHistory,setPriceHistory]=useState([]);
  const [suppliers,setSuppliers]=useState([]);
  const [customCategories,setCustomCategories]=useState([]);
  const [scoreHistory,setScoreHistory]=useState([]);
  const [cardapios,setCardapios]=useState([]);
  const [lotes,setLotes]=useState([]);
  const [estoque,setEstoque]=useState([]);
  const [calcResult,setCalcResult]=useState(null);
  const [calcInputs,setCalcInputs]=useState(null);
  const [calcSaved,setCalcSaved]=useState(false);
  const [editing,setEditing]=useState(null);
  const [detailProduct,setDetailProduct]=useState(null);
  const [promoProduct,setPromoProduct]=useState(null);
  const [toast,setToast]=useState(null);
  const nextScreenRef=useRef(null);
  const [dbReady,setDbReady]=useState(false);
  const [updateInfo, setUpdateInfo] = useState(null)
  const [updateReady, setUpdateReady] = useState(false)

  const sysDark=window.matchMedia&&window.matchMedia("(prefers-color-scheme:dark)").matches;
  const effectiveTheme=settings.temaAuto?(sysDark?"dark":"light"):(settings.tema||"light");

  useEffect(()=>{
    if("serviceWorker" in navigator){
      navigator.serviceWorker.register("/sw.js").then(reg=>{
        // Check for updates every 30 min
        setInterval(()=>{reg.update().catch(()=>{});},30*60*1000);
        // If new SW waiting, activate it on next load
        reg.addEventListener("updatefound",()=>{
          const newSW=reg.installing;
          if(newSW)newSW.addEventListener("statechange",()=>{
            if(newSW.state==="installed"&&navigator.serviceWorker.controller){
              // New version available — will activate on next reload
            }
          });
        });
      }).catch(()=>{});
    }
    (async()=>{
      try{
        const [s,p,r,c,h,g,op,sl,ph,sup,cc,sh,cdps,lt,est]=await Promise.all([
          dbGet("settings","settings"),dbGet("products"),dbGet("recipes"),
          dbGet("combos"),dbGet("history"),
          dbGet("goals","goals").catch(()=>null),
          dbGet("opCosts","opCosts").catch(()=>null),
          dbGet("sales").catch(()=>[]),
          dbGet("priceHistory").catch(()=>[]),
          dbGet("suppliers").catch(()=>[]),
          dbGet("customCategories").catch(()=>[]),
          dbGet("scoreHistory").catch(()=>[]),
          dbGet("cardapios").catch(()=>[]),
          dbGet("lotes").catch(()=>[]),
          dbGet("estoque").catch(()=>[]),
        ]);
        if(s){const merged={...DEF_SETTINGS,...s};setSettings(merged);nextScreenRef.current=merged.primeiroUso!==false?"onboarding":"dashboard";}
        else nextScreenRef.current="onboarding";
        if(p?.length>0)setProducts(p);
        if(r?.length>0)setRecipes(r);
        if(c?.length>0)setCombos(c);
        if(h?.length>0)setHistory(h);
        if(g)setGoals(g);
        if(op)setOpCosts(op);
        if(sl?.length>0)setSales(sl);
        if(ph?.length>0)setPriceHistory(ph);
        if(sup?.length>0)setSuppliers(sup);
        if(cc?.length>0)setCustomCategories(cc);
        if(sh?.length>0)setScoreHistory(sh);
        if(cdps?.length>0)setCardapios(cdps);
        if(lt?.length>0)setLotes(lt);
        if(est?.length>0)setEstoque(est);
        // Notificação de estoque no Electron
        if (est?.length > 0 && typeof window !== 'undefined' && window.electronAPI) {
          const hoje = new Date()
          const vencidos = est.filter(item => {
            if (!item.validade) return false
            return new Date(item.validade) < hoje
          })
          const vencendo = est.filter(item => {
            if (!item.validade) return false
            const validade = new Date(item.validade)
            const diasRestantes = Math.ceil((validade - hoje) / (1000 * 60 * 60 * 24))
            return diasRestantes <= 3 && diasRestantes >= 0
          })
          if (vencidos.length > 0) {
            window.electronAPI.showNotification(
              'Lucro Delivery — Estoque',
              `${vencidos.length} item(ns) vencido(s) no estoque!`
            )
          } else if (vencendo.length > 0) {
            window.electronAPI.showNotification(
              'Lucro Delivery — Estoque',
              `${vencendo.length} item(ns) vencendo em até 3 dias.`
            )
          }
        }
        // ── Auto-seed: se não há produtos, popular com dados de exemplo ──
        if(!p||p.length===0){
          const seed=generateSeedData();
          for(const sp of seed.products)await dbPut("products",sp);setProducts(seed.products);
          for(const sr of seed.recipes)await dbPut("recipes",sr);setRecipes(seed.recipes);
          for(const ss of seed.sales)await dbPut("sales",ss);setSales(seed.sales);
          for(const sc of seed.combos)await dbPut("combos",sc);setCombos(seed.combos);
          if(seed.goals){await dbPut("goals",seed.goals);setGoals(seed.goals);}
        }
      }catch(e){nextScreenRef.current="onboarding";}
      setDbReady(true);
    })();
  },[]);

  const showToast=(msg,type="ok")=>setToast({msg,type});

  // ── Navegação com histórico ──────────────────────────────────────────────
  const navStackRef=useRef(["dashboard"]);

  const goBack=useCallback(()=>{
    // Se alguma tela registrou um override (editor interno aberto), usar ele primeiro
    if(window.__ldBackOverride){window.__ldBackOverride();return true;}
    const stack=navStackRef.current;
    if(stack.length>1){
      const newStack=stack.slice(0,-1);
      navStackRef.current=newStack;
      setScreen(newStack[newStack.length-1]);
      return true;
    }
    return false;
  },[]);

  const goBackRef=useRef(goBack);
  useEffect(()=>{ goBackRef.current=goBack; },[goBack]);

  const nav=useCallback((s)=>{
    const roots=["dashboard","calculator","products","combos","more","history","settings"];
    const stack=navStackRef.current;
    if(roots.includes(s)){
      navStackRef.current=[s];
    } else {
      if(stack[stack.length-1]!==s) navStackRef.current=[...stack,s];
    }
    setScreen(s);
    if (typeof window !== 'undefined' && window.electronAPI?.setWindowTitle) {
      const screenLabels = {
        dashboard: 'Dashboard', calculator: 'Calculadora', result: 'Resultado',
        products: 'Produtos', productDetail: 'Detalhe do Produto', promo: 'Promoção',
        bulkRecalc: 'Recalcular em Lote', reajuste: 'Reajuste de Custos',
        analise: 'Análise', menuExport: 'Exportar Cardápio', metas: 'Metas',
        custoOp: 'Custo Operacional', recipes: 'Receitas', combos: 'Combos',
        simulator: 'Simulador', comparator: 'Comparador', history: 'Histórico',
        settings: 'Configurações', backup: 'Backup', iaConsultora: 'IA Consultora',
        vendas: 'Vendas', anuncio: 'Anúncio', listaCompras: 'Lista de Compras',
        cardapio: 'Cardápio', fornecedores: 'Fornecedores', categorias: 'Categorias',
        cmv: 'CMV', precoCanais: 'Preço por Canais', scoreLoja: 'Score da Loja',
        engenhariaCardapio: 'Engenharia de Cardápio', multiCardapio: 'Multi Cardápio',
        producaoLote: 'Produção em Lote', centralAcoes: 'Central de Ações',
        impactoInsumo: 'Impacto de Insumos', estoque: 'Estoque', relatorio: 'Relatório',
        historicoLucro: 'Histórico de Lucro', comparadorPeriodos: 'Comparador de Períodos',
        perfilNegocio: 'Perfil do Negócio', resumoSemanal: 'Resumo Semanal', more: 'Mais',
      }
      window.electronAPI.setWindowTitle(`Lucro Delivery — ${screenLabels[s] || s}`)
    }
  },[]);

  useEffect(() => {
    if (!window.electronAPI) return

    window.electronAPI.onNavigate((screenName) => {
      nav(screenName)
    })

    if (window.electronAPI.onUpdateAvailable) {
      window.electronAPI.onUpdateAvailable((info) => {
        setUpdateInfo(info)
      })
      window.electronAPI.onUpdateDownloaded((info) => {
        setUpdateReady(true)
        setUpdateInfo(info)
      })
    }

    return () => {
      window.electronAPI.removeAllListeners('navigate')
      window.electronAPI.removeAllListeners('update-available')
      window.electronAPI.removeAllListeners('update-downloaded')
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Botão voltar Android ──────────────────────────────────────────────
  // UMA única estratégia: tenta Capacitor (import dinâmico) que intercepta
  // o hardware back ANTES do WebView agir. Se Capacitor não disponível,
  // usa History API como fallback pra PWA/browser.
  useEffect(()=>{
    let capHandle=null;
    let usingCap=false;

    // Handler centralizado — chamado por qualquer estratégia
    const handleBack=()=>{
      const consumed=goBackRef.current();
      if(!consumed){
        // Na raiz — perguntar se quer sair
        if(window.confirm("Sair do Lucro Delivery?")){
          try{window?.Capacitor?.Plugins?.App?.exitApp?.();}catch(e){}
          import("@capacitor/app").then(m=>m.App.exitApp()).catch(()=>{});
        }
      }
    };

    // Tentar registrar via @capacitor/app (v4+/v5+/v8)
    (async()=>{
      try{
        const{App:CapApp}=await import("@capacitor/app");
        if(CapApp&&typeof CapApp.addListener==="function"){
          capHandle=await CapApp.addListener("backButton",()=>handleBack());
          usingCap=true;
        }
      }catch(e){}

      // Fallback: se Capacitor não disponível, usa History API (PWA/browser)
      if(!usingCap){
        window.history.replaceState({ld:0},"");
        window.history.pushState({ld:1},"");
        window.addEventListener("popstate",historyHandler);
      }
    })();

    function historyHandler(){
      window.history.pushState({ld:1},"");
      handleBack();
    }

    return()=>{
      capHandle?.remove?.();
      window.removeEventListener("popstate",historyHandler);
    };
  },[]);

  async function saveSettings(s){await dbPut("settings",s);setSettings(s);showToast("Configurações salvas!");}
  async function toggleTheme(){const t=settings.tema==="dark"?"light":"dark";const ns={...settings,tema:t,temaAuto:false};await dbPut("settings",ns);setSettings(ns);}
  async function saveProduct(inp,res){
    const p={id:editing?editing.id:uid(),...inp,...res,favorito:editing?.favorito||false,arquivado:false,observacoes:editing?.observacoes||"",tags:editing?.tags||[],createdAt:editing?.createdAt||now(),updatedAt:now()};
    await dbPut("products",p);
    setProducts(ps=>editing?ps.map(x=>x.id===editing.id?p:x):[p,...ps]);
    // Save price history snapshot
    const ph={id:uid(),productId:p.id,productName:p.nome||"Sem nome",precoIdeal:p.precoIdeal,precoArredondado:p.precoArredondado,custoTotal:p.custoTotal,margemReal:p.margemReal,taxaPlataforma:inp.taxaPlataforma,date:now().slice(0,10),createdAt:now()};
    await dbPut("priceHistory",ph);
    setPriceHistory(prev=>[ph,...prev].slice(0,1000));
    setEditing(null);setCalcSaved(true);showToast("Produto salvo!");
  }
  async function deleteProduct(id){if(!window.confirm("Excluir este produto?"))return;await dbDelete("products",id);setProducts(ps=>ps.filter(p=>p.id!==id));if(detailProduct?.id===id){setDetailProduct(null);nav("products");}showToast("Produto excluído.","warn");}
  async function duplicateProduct(p){const np={...p,id:uid(),nome:p.nome+" (cópia)",createdAt:now(),updatedAt:now()};await dbPut("products",np);setProducts(ps=>[np,...ps]);showToast("Produto duplicado!");}
  async function toggleFavorite(id){const p=products.find(x=>x.id===id);if(!p)return;const u={...p,favorito:!p.favorito,updatedAt:now()};await dbPut("products",u);setProducts(ps=>ps.map(x=>x.id===id?u:x));if(detailProduct?.id===id)setDetailProduct(u);showToast(u.favorito?"⭐ Favoritado!":"Removido dos favoritos");}
  async function toggleArchive(id){const p=products.find(x=>x.id===id);if(!p)return;const u={...p,arquivado:!p.arquivado,updatedAt:now()};await dbPut("products",u);setProducts(ps=>ps.map(x=>x.id===id?u:x));if(detailProduct?.id===id)setDetailProduct(u);showToast(u.arquivado?"Produto arquivado.":"Produto reativado!","warn");}
  async function saveObsAndTags(id,obs,tags,revisarEm){const p=products.find(x=>x.id===id);if(!p)return;const u={...p,observacoes:obs,tags,revisarEm:revisarEm||"",updatedAt:now()};await dbPut("products",u);setProducts(ps=>ps.map(x=>x.id===id?u:x));setDetailProduct(u);showToast("Salvo!");}
  async function saveRecipe(r){await dbPut("recipes",r);setRecipes(rs=>rs.find(x=>x.id===r.id)?rs.map(x=>x.id===r.id?r:x):[r,...rs]);showToast("Ficha salva!");}
  async function deleteRecipe(id){if(!window.confirm("Excluir esta ficha?"))return;await dbDelete("recipes",id);setRecipes(rs=>rs.filter(r=>r.id!==id));showToast("Ficha excluída.","warn");}
  async function saveCombo(c){await dbPut("combos",c);setCombos(cs=>cs.find(x=>x.id===c.id)?cs.map(x=>x.id===c.id?c:x):[c,...cs]);showToast("Combo salvo!");}
  async function deleteCombo(id){if(!window.confirm("Excluir este combo?"))return;await dbDelete("combos",id);setCombos(cs=>cs.filter(c=>c.id!==id));showToast("Combo excluído.","warn");}
  async function handleCalcResult(inp,res){
    setCalcInputs(inp);setCalcResult(res);setCalcSaved(false);
    const h={id:uid(),tipo:"produto",nome:inp.nome||"Produto sem nome",categoria:inp.categoria,custoTotal:res.custoTotal,precoIdeal:res.precoIdeal,margemReal:res.margemReal,taxaUsada:inp.taxaPlataforma,status:res.status,createdAt:now()};
    await dbPut("history",h);setHistory(hs=>[h,...hs].slice(0,200));nav("result");
  }
  async function handleImport(data){
    if(data.products){await dbClear("products");for(const p of data.products)await dbPut("products",p);setProducts(data.products);}
    if(data.recipes){await dbClear("recipes");for(const r of data.recipes)await dbPut("recipes",r);setRecipes(data.recipes);}
    if(data.combos){await dbClear("combos");for(const c of data.combos)await dbPut("combos",c);setCombos(data.combos);}
    if(data.history){await dbClear("history");for(const h of data.history)await dbPut("history",h);setHistory(data.history);}
    if(data.settings){await dbPut("settings",data.settings);setSettings(data.settings);}
    if(data.sales){await dbClear("sales");for(const s of data.sales)await dbPut("sales",s);setSales(data.sales);}
    if(data.priceHistory){await dbClear("priceHistory");for(const p of data.priceHistory)await dbPut("priceHistory",p);setPriceHistory(data.priceHistory);}
    if(data.cardapios){await dbClear("cardapios");for(const c of data.cardapios)await dbPut("cardapios",c);setCardapios(data.cardapios);}
    if(data.lotes){await dbClear("lotes");for(const l of data.lotes)await dbPut("lotes",l);setLotes(data.lotes);}
    if(data.estoque){await dbClear("estoque");for(const e of data.estoque)await dbPut("estoque",e);setEstoque(data.estoque);}
    showToast("Backup importado com sucesso!");
  }
  async function handleBulkRecalc(updatedProducts){
    for(const p of updatedProducts)await dbPut("products",p);
    setProducts(ps=>ps.map(p=>{const u=updatedProducts.find(x=>x.id===p.id);return u||p;}));
    showToast(`${updatedProducts.length} produtos atualizados!`);
  }
  async function handleReajuste(updatedProducts){
    for(const p of updatedProducts)await dbPut("products",p);
    setProducts(ps=>ps.map(p=>{const u=updatedProducts.find(x=>x.id===p.id);return u||p;}));
    showToast(`Reajuste aplicado em ${updatedProducts.length} produtos!`);
  }
  async function handleSaveGoal(g){await dbPut("goals",g);setGoals(g);showToast("Meta salva! 🎯");}
  async function handleSaveOpCosts(op){await dbPut("opCosts",op);setOpCosts(op);showToast("Custos operacionais salvos!");}
  async function handleAddSale(sale){
    await dbPut("sales",sale);
    setSales(prev=>[sale,...prev].slice(0,2000));
    showToast(`Venda registrada! +${fmt(sale.totalReceita)}`);
  }
  async function handleDeleteSale(id){
    await dbDelete("sales",id);
    setSales(prev=>prev.filter(s=>s.id!==id));
    showToast("Venda removida.","warn");
  }
  async function handleSaveSupplier(sup){
    await dbPut("suppliers",sup);
    setSuppliers(prev=>prev.find(s=>s.id===sup.id)?prev.map(s=>s.id===sup.id?sup:s):[sup,...prev]);
    showToast("Fornecedor salvo!");
  }
  async function handleDeleteSupplier(id){
    if(!window.confirm("Excluir este fornecedor?"))return;
    await dbDelete("suppliers",id);
    setSuppliers(prev=>prev.filter(s=>s.id!==id));
    showToast("Fornecedor excluído.","warn");
  }
  async function handleSaveCustomCategory(cat){
    await dbPut("customCategories",cat);
    setCustomCategories(prev=>prev.find(c=>c.id===cat.id)?prev.map(c=>c.id===cat.id?cat:c):[cat,...prev]);
    showToast("Categoria salva!");
  }
  async function handleDeleteCustomCategory(id){
    await dbDelete("customCategories",id);
    setCustomCategories(prev=>prev.filter(c=>c.id!==id));
    showToast("Categoria removida.","warn");
  }
  async function handleSaveScoreSnapshot(snap){
    // snap: {id:"YYYY-MM-DD", date, total, dims:[{id,pts,max}]}
    await dbPut("scoreHistory",snap);
    setScoreHistory(prev=>prev.find(s=>s.id===snap.id)?prev.map(s=>s.id===snap.id?snap:s):[...prev,snap].sort((a,b)=>a.id<b.id?-1:1));
  }
  async function handleSaveCardapio(cdp){
    await dbPut("cardapios",cdp);
    setCardapios(prev=>prev.find(c=>c.id===cdp.id)?prev.map(c=>c.id===cdp.id?cdp:c):[cdp,...prev]);
    showToast("Cardápio salvo!");
  }
  async function handleDeleteCardapio(id){
    if(!window.confirm("Excluir este cardápio?"))return;
    await dbDelete("cardapios",id);
    setCardapios(prev=>prev.filter(c=>c.id!==id));
    showToast("Cardápio excluído.","warn");
  }
  async function handleSaveLote(lote){
    await dbPut("lotes",lote);
    setLotes(prev=>prev.find(l=>l.id===lote.id)?prev.map(l=>l.id===lote.id?lote:l):[lote,...prev]);
    showToast("Lote registrado! 🏭");
  }
  async function handleDeleteLote(id){
    if(!window.confirm("Excluir este lote?"))return;
    await dbDelete("lotes",id);
    setLotes(prev=>prev.filter(l=>l.id!==id));
    showToast("Lote excluído.","warn");
  }
  async function handleSaveEstoque(item){
    await dbPut("estoque",item);
    setEstoque(prev=>prev.find(e=>e.id===item.id)?prev.map(e=>e.id===item.id?item:e):[item,...prev]);
    showToast("Item salvo no estoque!");
  }
  async function handleDeleteEstoque(id){
    if(!window.confirm("Excluir este item do estoque?"))return;
    await dbDelete("estoque",id);
    setEstoque(prev=>prev.filter(e=>e.id!==id));
    showToast("Item removido.","warn");
  }
  async function handleClearAll(){
    for(const s of STORES)await dbClear(s);
    setProducts([]);setRecipes([]);setCombos([]);setHistory([]);
    setSettings(DEF_SETTINGS);setSales([]);setPriceHistory([]);
    setSuppliers([]);setCustomCategories([]);setScoreHistory([]);setCardapios([]);setLotes([]);setEstoque([]);
    showToast("Dados apagados.","warn");nav("dashboard");
  }
  async function handleSetupDone(cfg){
    const ns={...settings,...cfg,primeiroUso:false};
    await dbPut("settings",ns);setSettings(ns);nav("dashboard");
  }

  const accentValue=getAccent(settings);
  const isDesktop = typeof window !== 'undefined' && window.__ELECTRON__ === true

  if(screen==="splash")return<ThemeCtx.Provider value={effectiveTheme}><AccentCtx.Provider value={accentValue}><style>{FONT_STYLE(effectiveTheme==="dark")}</style><div style={{background:effectiveTheme==="dark"?CD.bg:CL.bg}}><Splash dbReady={dbReady}onDone={()=>nav(nextScreenRef.current||"dashboard")}/></div></AccentCtx.Provider></ThemeCtx.Provider>;
  if(screen==="onboarding")return<ThemeCtx.Provider value={effectiveTheme}><AccentCtx.Provider value={accentValue}><style>{FONT_STYLE(effectiveTheme==="dark")}</style><Onboarding onDone={()=>nav("setup")}/></AccentCtx.Provider></ThemeCtx.Provider>;
  if(screen==="setup")return<ThemeCtx.Provider value={effectiveTheme}><AccentCtx.Provider value={accentValue}><style>{FONT_STYLE(effectiveTheme==="dark")}</style><SetupWizard onDone={handleSetupDone}/></AccentCtx.Provider></ThemeCtx.Provider>;

  const showNav=!["result","productDetail","promo","bulkRecalc","menuExport","metas","custoOp","reajuste","analise","iaConsultora","vendas","anuncio","listaCompras","cardapio","fornecedores","categorias","cmv","precoCanais","scoreLoja","engenhariaCardapio","multiCardapio","producaoLote","centralAcoes","impactoInsumo","estoque","relatorio","historicoLucro","comparadorPeriodos","perfilNegocio","resumoSemanal"].includes(screen);

  // Merge default + custom categories for use everywhere
  const allCats=[...CATS,...customCategories.map(c=>c.nome)];

  const C = effectiveTheme === "dark" ? CD : CL;
  const badges = calcNotifications(products, estoque, goals, sales);

  return<ThemeCtx.Provider value={effectiveTheme}>
    <AccentCtx.Provider value={accentValue}>
    <style>{FONT_STYLE(effectiveTheme==="dark")}</style>
    {updateReady && (
      <div style={{
        position: 'fixed', top: 0, left: isDesktop ? 220 : 0, right: 0, zIndex: 9999,
        background: '#16a34a', color: '#fff',
        padding: '10px 20px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        fontSize: 13, fontWeight: 600,
        boxShadow: '0 2px 12px rgba(0,0,0,0.2)',
      }}>
        <span>✅ Nova versão {updateInfo?.version} pronta! Reinicie para instalar.</span>
        <button
          onClick={() => window.electronAPI.installUpdate()}
          style={{
            background: '#fff', color: '#16a34a', border: 'none',
            borderRadius: 8, padding: '5px 14px', fontWeight: 700,
            cursor: 'pointer', fontSize: 12,
          }}
        >
          Reiniciar agora
        </button>
      </div>
    )}
    {!updateReady && updateInfo && (
      <div style={{
        position: 'fixed', top: 0, left: isDesktop ? 220 : 0, right: 0, zIndex: 9999,
        background: '#2563eb', color: '#fff',
        padding: '8px 20px',
        display: 'flex', alignItems: 'center', gap: 8,
        fontSize: 12,
      }}>
        <span>⬇️ Baixando atualização {updateInfo?.version}...</span>
      </div>
    )}
    <div style={{
      background: C.bg,
      minHeight: "100vh",
      width: "100%",
      display: isDesktop ? "flex" : "block",
      overflowX: "hidden",
    }}>
      {isDesktop && (
        <DesktopSidebar
          screen={screen}
          nav={nav}
          colors={{...C, isDark: effectiveTheme === "dark"}}
          accent={accentValue}
          badges={badges}
        />
      )}
      <div style={{
        flex: 1,
        overflowY: isDesktop ? "auto" : undefined,
        overflowX: "hidden",
        minHeight: "100vh",
        paddingBottom: (!isDesktop && showNav) ? "calc(76px + env(safe-area-inset-bottom,16px))" : "0",
        position: "relative",
      }}>
        {screen==="dashboard"&&<Dashboard products={products}combos={combos}history={history}nav={nav}settings={settings}goals={goals}sales={sales}estoque={estoque}/>}
        {screen==="calculator"&&<CalcScreen settings={settings}initialData={editing}recipes={recipes}allCats={allCats}onResult={handleCalcResult}nav={s=>{setEditing(null);nav(s);}}/>}
        {screen==="result"&&<ResultScreen inputs={calcInputs}result={calcResult}onSave={()=>saveProduct(calcInputs,calcResult)}nav={nav}onEdit={()=>nav("calculator")}saved={calcSaved}goals={goals}/>}
        {screen==="products"&&<ProductsScreen products={products}onEdit={p=>{setEditing(p);nav("calculator");}}onDelete={deleteProduct}onDuplicate={duplicateProduct}onFavorite={toggleFavorite}onArchive={toggleArchive}onDetail={p=>{setDetailProduct(p);nav("productDetail");}}nav={nav}/>}
        {screen==="productDetail"&&detailProduct&&<ProductDetailScreen product={products.find(x=>x.id===detailProduct.id)||detailProduct}history={history}priceHistory={priceHistory}onEdit={p=>{setEditing(p);nav("calculator");}}onDuplicate={p=>{duplicateProduct(p);nav("products");}}onFavorite={toggleFavorite}onArchive={toggleArchive}onDelete={id=>{deleteProduct(id);nav("products");}}onSaveObs={saveObsAndTags}onPromo={p=>{setPromoProduct(p);nav("promo");}}nav={nav}/>}
        {screen==="promo"&&(promoProduct?<PromoScreen product={products.find(x=>x.id===promoProduct.id)||promoProduct}onBack={()=>{setPromoProduct(null);nav(detailProduct?"productDetail":"products");}}/>:<PromoPickerScreen products={products}onPick={p=>{setPromoProduct(p);}}nav={nav}/>)}
        {screen==="bulkRecalc"&&<BulkRecalcScreen products={products}settings={settings}onRecalc={handleBulkRecalc}nav={nav}/>}
        {screen==="reajuste"&&<ReajusteScreen products={products}onReajuste={handleReajuste}nav={nav}/>}
        {screen==="analise"&&<AnaliseScreen products={products}nav={nav}/>}
        {screen==="menuExport"&&<MenuExportScreen products={products}settings={settings}nav={nav}/>}
        {screen==="metas"&&<MetasScreen products={products}goals={goals}onSaveGoal={handleSaveGoal}nav={nav}/>}
        {screen==="custoOp"&&<CustoOpScreen products={products}opCosts={opCosts}onSaveOpCosts={handleSaveOpCosts}nav={nav}/>}
        {screen==="recipes"&&<RecipesScreen recipes={recipes}suppliers={suppliers}onSave={saveRecipe}onDelete={deleteRecipe}nav={nav}/>}
        {screen==="combos"&&<CombosScreen combos={combos}products={products}settings={settings}onSave={saveCombo}onDelete={deleteCombo}nav={nav}/>}
        {screen==="simulator"&&<SimulatorScreen products={products}nav={nav}/>}
        {screen==="comparator"&&<ComparatorScreen products={products}nav={nav}/>}
        {screen==="history"&&<HistoryScreen history={history}nav={nav}/>}
        {screen==="settings"&&<SettingsScreen settings={settings}onSave={saveSettings}nav={nav}/>}
        {screen==="backup"&&<BackupScreen products={products}recipes={recipes}combos={combos}history={history}settings={settings}sales={sales}cardapios={cardapios}lotes={lotes}estoque={estoque}onImport={handleImport}onClearAll={handleClearAll}nav={nav}/>}
        {screen==="more"&&<MoreMenu nav={nav}settings={settings}onToggleTheme={toggleTheme}/>}
        {screen==="iaConsultora"&&<IAConsultoraScreen products={products}settings={settings}goals={goals}sales={sales}estoque={estoque}nav={nav}/>}
        {screen==="vendas"&&<VendasScreen products={products}sales={sales}goals={goals}onAddSale={handleAddSale}onDeleteSale={handleDeleteSale}nav={nav}/>}
        {screen==="anuncio"&&<AnuncioScreen products={products}settings={settings}nav={nav}/>}
        {screen==="listaCompras"&&<ListaComprasScreen products={products}recipes={recipes}nav={nav}/>}
        {screen==="cardapio"&&<CardapioScreen products={products}settings={settings}nav={nav}/>}
        {screen==="fornecedores"&&<FornecedoresScreen suppliers={suppliers}recipes={recipes}onSave={handleSaveSupplier}onDelete={handleDeleteSupplier}nav={nav}/>}
        {screen==="categorias"&&<CategoriasScreen customCategories={customCategories}onSave={handleSaveCustomCategory}onDelete={handleDeleteCustomCategory}nav={nav}/>}
        {screen==="cmv"&&<CMVScreen products={products}sales={sales}nav={nav}/>}
        {screen==="precoCanais"&&<PrecoCanaisScreen products={products}nav={nav}/>}
        {screen==="scoreLoja"&&<ScoreLojaScreen products={products}combos={combos}goals={goals}sales={sales}scoreHistory={scoreHistory}onSaveSnapshot={handleSaveScoreSnapshot}nav={nav}/>}
        {screen==="engenhariaCardapio"&&<EngenhariaCardapioScreen products={products}sales={sales}nav={nav}/>}
        {screen==="multiCardapio"&&<MultiCardapioScreen products={products}cardapios={cardapios}settings={settings}onSave={handleSaveCardapio}onDelete={handleDeleteCardapio}nav={nav}/>}
        {screen==="producaoLote"&&<ProducaoLoteScreen recipes={recipes}products={products}lotes={lotes}onSave={handleSaveLote}onDelete={handleDeleteLote}nav={nav}/>}
        {screen==="centralAcoes"&&<CentralAcoesScreen products={products}goals={goals}sales={sales}history={history}settings={settings}recipes={recipes}nav={nav}/>}
        {screen==="impactoInsumo"&&<ImpactoInsumoScreen products={products}recipes={recipes}nav={nav}/>}
        {screen==="estoque"&&<EstoqueScreen estoque={estoque}onSave={handleSaveEstoque}onDelete={handleDeleteEstoque}nav={nav}/>}
        {screen==="relatorio"&&<RelatorioScreen products={products}combos={combos}sales={sales}goals={goals}recipes={recipes}settings={settings}estoque={estoque}nav={nav}/>}
        {screen==="historicoLucro"&&<HistoricoLucroScreen sales={sales}goals={goals}nav={nav}/>}
        {screen==="comparadorPeriodos"&&<ComparadorPeriodosScreen sales={sales}nav={nav}/>}
        {screen==="perfilNegocio"&&<PerfilNegocioScreen settings={settings}onSave={saveSettings}nav={nav}/>}
        {screen==="resumoSemanal"&&<ResumoSemanalScreen products={products}sales={sales}goals={goals}estoque={estoque}nav={nav}/>}
        {!isDesktop && showNav && <BottomNav screen={screen}nav={nav}badges={badges}/>}
        {toast&&<Toast msg={toast.msg}type={toast.type}onClose={()=>setToast(null)}/>}
      </div>
    </div>
    </AccentCtx.Provider>
  </ThemeCtx.Provider>;
}
