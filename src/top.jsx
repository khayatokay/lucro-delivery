import { useState, useEffect, useRef, useContext, createContext } from "react";
import {
  Home, Calculator, Package, ShoppingBag, MoreHorizontal, ArrowLeft,
  TrendingUp, Edit2, Trash2, Copy, Star, Archive, ChevronRight,
  Plus, Minus, Search, BarChart2, Download, Upload, Settings,
  AlertTriangle, CheckCircle, BookOpen, Save, RotateCcw, Zap,
  DollarSign, Percent, Clock, Tag, Moon, Sun, Wifi, WifiOff
} from "lucide-react";

/* ─── THEME CONTEXT ──────────────────────────────────────────────────────── */
const ThemeCtx = createContext("light");
function useC() {
  const t = useContext(ThemeCtx);
  return t === "dark" ? CD : CL;
}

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
  .au{animation:fadeUp .32s ease both}
  .ap{animation:popIn .38s cubic-bezier(.175,.885,.32,1.275) both}
  .ai{animation:fadeIn .22s ease both}
`;

/* ─── INDEXEDDB ───────────────────────────────────────────────────────────── */
const DB_NAME="RafaLucroDelivery", DB_VER=1;
const STORES=["settings","products","recipes","combos","history"];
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
const statusFromKey=k=>getStatus({prejuizo:-1,muito_apertado:5,apertado:10,saudavel:20,excelente:30}[k]||0);
const fmt=v=>(+v||0).toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const fmtPct=v=>(+v||0).toFixed(1)+"%";
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const now=()=>new Date().toISOString();
const fmtDate=iso=>new Date(iso).toLocaleDateString("pt-BR");

/* ─── CONSTANTS ───────────────────────────────────────────────────────────── */
const CATS=["Esfiha Salgada","Esfiha Doce","Hambúrguer","Pizza","Marmita","Bebida","Adicional","Sobremesa","Outro"];
const SUBTYPES={"Esfiha Salgada":["Aberta","Fechada","Mini","Premium"],"Esfiha Doce":["Aberta","Fechada","Mini","Premium"],"Hambúrguer":["Simples","Duplo","Artesanal","Smash"],"Pizza":["Brotinho","Média","Grande","Família"],"Marmita":["Pequena","Média","Grande","Premium"]};
const UNITS=["g","kg","ml","l","un"];
const GROUPS=["Massa","Recheio","Proteína","Molho","Queijo","Hortifruti","Bebida","Embalagem","Adicional","Finalização","Outro"];
const PLANS=[{name:"Básico",pct:"12",desc:"Sem entrega"},{name:"Entrega",pct:"23",desc:"Com motoboy"},{name:"Padrão",pct:"27",desc:"Máx. visib."}];
const ALL_TAGS=["Campeão de margem","Margem baixa","Promoção","Sazonal","Combo","Teste"];
const DEF_SETTINGS={id:"settings",taxaPlataformaPadrao:"12",taxaPagamentoPadrao:"3.5",taxaFixaPadrao:"0.99",embalagemPadrao:"1.50",embalagemComboPadrao:"2.00",margemPadrao:"30",custoFixoRateadoPadrao:"0",arredondamentoPadrao:"90",tema:"light",modoAvancado:false,primeiroUso:true};

/* ─── SEED DATA ───────────────────────────────────────────────────────────── */
const SEED_RECIPES=[
  {id:"r1",nome:"Massa base de esfiha",categoria:"Esfiha Salgada",rendimento:20,unidadeVenda:"un",observacoes:"",ingredientes:[{id:"i1",nome:"Farinha de trigo",grupo:"Massa",quantidadeUsada:500,unidadeUso:"g",quantidadeComprada:1000,unidadeCompra:"g",valorCompra:4.50,custoCalculado:2.25},{id:"i2",nome:"Fermento",grupo:"Massa",quantidadeUsada:10,unidadeUso:"g",quantidadeComprada:100,unidadeCompra:"g",valorCompra:3.00,custoCalculado:0.30},{id:"i3",nome:"Óleo",grupo:"Massa",quantidadeUsada:50,unidadeUso:"ml",quantidadeComprada:900,unidadeCompra:"ml",valorCompra:6.00,custoCalculado:0.33}],custoTotal:2.88,custoPorUnidade:0.144,createdAt:now(),updatedAt:now()},
  {id:"r2",nome:"Recheio de carne",categoria:"Esfiha Salgada",rendimento:25,unidadeVenda:"un",observacoes:"",ingredientes:[{id:"i4",nome:"Carne moída",grupo:"Proteína",quantidadeUsada:500,unidadeUso:"g",quantidadeComprada:1000,unidadeCompra:"g",valorCompra:28.00,custoCalculado:14.00},{id:"i5",nome:"Temperos",grupo:"Adicional",quantidadeUsada:30,unidadeUso:"g",quantidadeComprada:200,unidadeCompra:"g",valorCompra:4.00,custoCalculado:0.60}],custoTotal:14.60,custoPorUnidade:0.584,createdAt:now(),updatedAt:now()},
];
const SEED_PRODUCTS=[
  {id:"p1",nome:"Esfiha de Carne",categoria:"Esfiha Salgada",subtipo:"Fechada",tags:["Campeão de margem"],custoBase:0.72,embalagem:0.10,outrosCustos:0.05,taxaPlataforma:12,taxaPagamento:3.5,taxaFixa:0.99,margemDesejada:30,custoFixoRateado:0,comissaoInterna:0,perdaEstimada:0,custoProducaoAdicional:0,precoAtual:5.90,precoMinimo:2.54,precoIdeal:3.63,precoArredondado:3.90,custoTotal:1.86,totalTaxas:0.56,lucroLiquido:1.09,margemReal:30.0,status:"excelente",favorito:true,arquivado:false,observacoes:"Produto mais vendido",createdAt:now(),updatedAt:now()},
  {id:"p2",nome:"X-Burguer Artesanal",categoria:"Hambúrguer",subtipo:"Artesanal",tags:[],custoBase:12.50,embalagem:1.50,outrosCustos:0.50,taxaPlataforma:12,taxaPagamento:3.5,taxaFixa:0.99,margemDesejada:30,custoFixoRateado:0,comissaoInterna:0,perdaEstimada:0,custoProducaoAdicional:0,precoAtual:42.90,precoMinimo:22.07,precoIdeal:31.53,precoArredondado:31.90,custoTotal:15.49,totalTaxas:4.88,lucroLiquido:13.80,margemReal:30.0,status:"excelente",favorito:false,arquivado:false,observacoes:"",createdAt:now(),updatedAt:now()},
  {id:"p3",nome:"Pizza Muçarela Grande",categoria:"Pizza",subtipo:"Grande",tags:[],custoBase:18.00,embalagem:2.00,outrosCustos:1.00,taxaPlataforma:12,taxaPagamento:3.5,taxaFixa:0.99,margemDesejada:25,custoFixoRateado:0,comissaoInterna:0,perdaEstimada:0,custoProducaoAdicional:0,precoAtual:55.00,precoMinimo:34.27,precoIdeal:45.70,precoArredondado:45.90,custoTotal:21.99,totalTaxas:7.08,lucroLiquido:11.43,margemReal:25.0,status:"saudavel",favorito:false,arquivado:false,observacoes:"",createdAt:now(),updatedAt:now()},
  {id:"p4",nome:"Marmita Média",categoria:"Marmita",subtipo:"Média",tags:["Margem baixa"],custoBase:9.00,embalagem:1.20,outrosCustos:0.30,taxaPlataforma:23,taxaPagamento:3.5,taxaFixa:0.99,margemDesejada:20,custoFixoRateado:0,comissaoInterna:0,perdaEstimada:0,custoProducaoAdicional:0,precoAtual:18.90,precoMinimo:17.71,precoIdeal:22.14,precoArredondado:22.90,custoTotal:11.49,totalTaxas:5.93,lucroLiquido:4.43,margemReal:20.0,status:"saudavel",favorito:false,arquivado:false,observacoes:"",createdAt:now(),updatedAt:now()},
];
const SEED_COMBOS=[
  {id:"c1",nome:"5 Esfihas Salgadas",itens:[{productId:"p1",nome:"Esfiha de Carne",quantidade:5,custoBaseItem:0.72}],embalagem:0.50,outrosCustos:0,taxaPlataforma:12,taxaPagamento:3.5,taxaFixa:0.99,margemDesejada:28,precoMinimo:9.70,precoIdeal:13.47,precoArredondado:13.90,custoTotal:4.59,lucroLiquido:3.77,margemReal:28.0,status:"excelente",createdAt:now(),updatedAt:now()},
];

/* ══════════════════════════════════════════════════════════════════════════ */
/*  UI PRIMITIVES                                                             */
/* ══════════════════════════════════════════════════════════════════════════ */
function Card({children,style,onClick}){
  const C=useC();
  return<div onClick={onClick}style={{background:C.white,borderRadius:18,padding:18,boxShadow:"0 2px 14px rgba(0,0,0,0.08)",cursor:onClick?"pointer":undefined,...style}}>{children}</div>;
}

function Btn({children,onClick,variant="primary",icon,style,disabled,sm}){
  const C=useC();
  const V={primary:{background:C.red,color:"#fff",border:"none"},secondary:{background:C.lgray,color:C.dark,border:"none"},ghost:{background:"transparent",color:C.red,border:`1.5px solid ${C.red}`},green:{background:"#15803D",color:"#fff",border:"none"},danger:{background:C.rL,color:C.rred,border:"none"},blue:{background:C.bL,color:C.blue,border:`1.5px solid ${C.bB}`},dark:{background:C.dark,color:C.white,border:"none"}};
  return<button onClick={onClick}disabled={disabled}style={{display:"flex",alignItems:"center",justifyContent:"center",gap:7,...V[variant],borderRadius:13,padding:sm?"9px 13px":"14px 18px",fontSize:sm?12:15,fontFamily:"'Plus Jakarta Sans',sans-serif",fontWeight:700,cursor:disabled?"not-allowed":"pointer",opacity:disabled?.45:1,transition:"transform .12s",width:"100%",...style}}onMouseDown={e=>!disabled&&(e.currentTarget.style.transform="scale(.97)")}onMouseUp={e=>e.currentTarget.style.transform="scale(1)"}>{icon&&icon}{children}</button>;
}

function Header({title,onBack,right,sub}){
  return<div style={{background:"#B3261E",padding:"18px 18px 22px",display:"flex",alignItems:"center",gap:12,position:"sticky",top:0,zIndex:50,boxShadow:"0 2px 12px rgba(179,38,30,.3)"}}>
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
  const C=useC();
  return<div style={{textAlign:"center",padding:"52px 24px"}}>
    <div style={{fontSize:60,marginBottom:14}}>{emoji}</div>
    <h3 style={{fontFamily:"'Syne',sans-serif",fontSize:20,fontWeight:800,color:C.dark,marginBottom:8}}>{title}</h3>
    <p style={{fontSize:14,color:C.gray,marginBottom:22,lineHeight:1.6}}>{sub}</p>
    {action&&<Btn onClick={onAction}style={{maxWidth:220,margin:"0 auto"}}>{action}</Btn>}
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  SPLASH                                                                    */
/* ══════════════════════════════════════════════════════════════════════════ */
function Splash({onDone}){
  useEffect(()=>{const t=setTimeout(onDone,2200);return()=>clearTimeout(t);},[]);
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
    {emoji:"🧮",t:"Calcule o preço ideal",s:"Descubra quanto cobrar no iFood sem sair no prejuízo, considerando todas as taxas da plataforma."},
    {emoji:"📊",t:"Descubra sua margem real",s:"Veja exatamente quanto sobra no seu bolso após todas as deduções da plataforma."},
    {emoji:"🍔",t:"Monte combos e promoções",s:"Crie combos inteligentes e promoções seguras sem risco de prejuízo."},
    {emoji:"💾",t:"Tudo salvo no aparelho",s:"Seus dados ficam no seu dispositivo. Funciona offline, sem login, sem internet."},
  ];
  const sl=slides[step];
  return<div style={{background:C.bg,minHeight:"100vh",display:"flex",flexDirection:"column"}}>
    <div style={{background:"linear-gradient(135deg,#B3261E,#8B1A14)",padding:"56px 28px 68px",textAlign:"center",color:"#fff",flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}>
      <div className="ap"key={step}style={{fontSize:80,marginBottom:20}}>{sl.emoji}</div>
      <h2 className="au"key={"t"+step}style={{fontFamily:"'Syne',sans-serif",fontSize:28,fontWeight:900,letterSpacing:-.8,marginBottom:12}}>{sl.t}</h2>
      <p className="au"key={"s"+step}style={{fontSize:15,opacity:.85,maxWidth:300,lineHeight:1.65,animationDelay:".05s"}}>{sl.s}</p>
    </div>
    <div style={{padding:"24px 20px 44px",background:C.white}}>
      <div style={{display:"flex",justifyContent:"center",gap:8,marginBottom:24}}>
        {slides.map((_,i)=><div key={i}style={{width:i===step?26:8,height:8,borderRadius:4,background:i===step?"#B3261E":C.border,transition:"all .3s"}}/>)}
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

  const steps=[
    {title:"Seu plano iFood",sub:"Isso define a taxa principal do cálculo"},
    {title:"Sua margem de lucro",sub:"Quanto você quer ganhar por produto?"},
    {title:"Embalagem e visual",sub:"Custo padrão e tema do app"},
  ];

  function finish(){
    onDone({taxaPlataformaPadrao:plan,margemPadrao:margem.toString(),embalagemPadrao:embalagem,tema,primeiroUso:false});
  }

  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <div style={{background:"linear-gradient(135deg,#B3261E,#8B1A14)",padding:"28px 20px 36px",color:"#fff"}}>
      <p style={{fontSize:12,opacity:.75,marginBottom:4}}>Configuração inicial · Passo {step+1} de 3</p>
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
        <Btn onClick={step<2?()=>setStep(s=>s+1):finish}style={{fontSize:16}}>{step<2?"Próximo →":"Começar a precificar 🚀"}</Btn>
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
            ⚠️ Esta ação atualiza os preços de <strong>{preview.length} produtos</strong>. Os preços atuais de venda ({`precoAtual`}) não serão alterados.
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

    const blob=new Blob([html],{type:"text/html;charset=utf-8"});
    const url=URL.createObjectURL(blob);
    const a=document.createElement("a");
    a.href=url;
    a.download=`cardapio-${storeName.replace(/\s+/g,"-").toLowerCase()}-${new Date().toISOString().slice(0,10)}.html`;
    a.click();
    URL.revokeObjectURL(url);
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
/*  DASHBOARD                                                                 */
/* ══════════════════════════════════════════════════════════════════════════ */
function Dashboard({products,combos,history,nav,settings}){
  const C=useC();
  const active=products.filter(p=>!p.arquivado);
  const avgM=active.length?active.reduce((s,p)=>s+p.margemReal,0)/active.length:0;
  const alerts=active.filter(p=>["prejuizo","muito_apertado","apertado"].includes(p.status));
  const best=[...active].sort((a,b)=>b.margemReal-a.margemReal)[0];
  const worst=[...active].sort((a,b)=>a.margemReal-b.margemReal)[0];
  const belowIdeal=active.filter(p=>p.precoAtual&&+p.precoAtual<p.precoIdeal);
  const insights=generateInsights(products,history,settings);
  const insightColorMap={rred:{bg:C.rL,fg:C.rred},yellow:{bg:C.yL,fg:C.yellow},green:{bg:C.gL,fg:C.green},blue:{bg:C.bL,fg:C.blue},gray:{bg:C.lgray,fg:C.gray}};

  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <div style={{background:"linear-gradient(135deg,#B3261E,#8B1A14)",padding:"22px 18px 32px",color:"#fff"}}>
      <p style={{fontSize:13,opacity:.75,marginBottom:2}}>Bem-vindo de volta 👋</p>
      <h1 style={{fontFamily:"'Syne',sans-serif",fontSize:26,fontWeight:900,letterSpacing:-1,marginBottom:2}}>Rafa Lucro Delivery</h1>
      <p style={{fontSize:12,opacity:.7}}>Precifique certo. Lucre de verdade.</p>
    </div>
    <div style={{padding:"0 14px 14px",marginTop:-16}}>
      <div className="au"style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:10}}>
        <Card style={{padding:"15px 16px"}}><p style={{fontSize:11,fontWeight:700,color:C.gray,letterSpacing:1,textTransform:"uppercase",marginBottom:4}}>Produtos</p><p style={{fontFamily:"'Syne',sans-serif",fontSize:34,fontWeight:900,color:C.dark,lineHeight:1}}>{active.length}</p><p style={{fontSize:11,color:C.gray,marginTop:3}}>{combos.length} combo{combos.length!==1?"s":""}</p></Card>
        <Card style={{padding:"15px 16px"}}><p style={{fontSize:11,fontWeight:700,color:C.gray,letterSpacing:1,textTransform:"uppercase",marginBottom:4}}>Margem média</p><p style={{fontFamily:"'Syne',sans-serif",fontSize:34,fontWeight:900,color:avgM>15?C.green:avgM>0?C.yellow:C.rred,lineHeight:1}}>{avgM.toFixed(0)}<span style={{fontSize:18}}>%</span></p><p style={{fontSize:11,color:C.gray,marginTop:3}}>de lucro médio</p></Card>
      </div>
      <div className="au"style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:10,animationDelay:".04s"}}>
        <Card style={{padding:"15px 16px",borderLeft:`4px solid ${C.rred}`}}><p style={{fontSize:11,fontWeight:700,color:C.rred,letterSpacing:1,textTransform:"uppercase",marginBottom:4}}>Em alerta</p><p style={{fontFamily:"'Syne',sans-serif",fontSize:34,fontWeight:900,color:C.rred,lineHeight:1}}>{alerts.length}</p><p style={{fontSize:11,color:C.gray,marginTop:3}}>precisam revisão</p></Card>
        <Card style={{padding:"15px 16px",borderLeft:`4px solid ${C.yellow}`}}><p style={{fontSize:11,fontWeight:700,color:C.yellow,letterSpacing:1,textTransform:"uppercase",marginBottom:4}}>Preço baixo</p><p style={{fontFamily:"'Syne',sans-serif",fontSize:34,fontWeight:900,color:C.yellow,lineHeight:1}}>{belowIdeal.length}</p><p style={{fontSize:11,color:C.gray,marginTop:3}}>abaixo do ideal</p></Card>
      </div>
      <Card className="au"style={{marginBottom:10,animationDelay:".07s"}}>
        <Btn onClick={()=>nav("calculator")}icon={<Calculator size={18}/>}style={{marginBottom:9,fontSize:16}}>Novo cálculo</Btn>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8}}>
          {[["Produtos",()=>nav("products"),<Package size={14}/>],["Combos",()=>nav("combos"),<ShoppingBag size={14}/>],["Fichas",()=>nav("recipes"),<BookOpen size={14}/>]].map(([l,a,i])=>(
            <Btn key={l}variant="secondary"onClick={a}icon={i}style={{fontSize:12,padding:"10px 6px"}}>{l}</Btn>
          ))}
        </div>
      </Card>

      {/* ── INSIGHTS ── */}
      {insights.length>0&&<div className="au"style={{animationDelay:".09s",marginBottom:10}}>
        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
          <Zap size={15}color={C.blue}/>
          <span style={{fontSize:12,fontWeight:800,color:C.blue,textTransform:"uppercase",letterSpacing:1}}>Insights ({insights.length})</span>
        </div>
        {insights.slice(0,4).map((ins,i)=>{
          const col=insightColorMap[ins.color]||insightColorMap.gray;
          return<div key={ins.id}className="au"style={{background:col.bg,border:`1.5px solid ${col.fg}28`,borderRadius:14,padding:"12px 14px",marginBottom:8,animationDelay:`${.09+i*.03}s`}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:8}}>
              <div style={{flex:1}}>
                <p style={{fontSize:13,fontWeight:700,color:col.fg,marginBottom:4}}>{ins.icon} {ins.title}</p>
                <p style={{fontSize:12,color:C.mid,lineHeight:1.5}}>{ins.body}</p>
              </div>
              {ins.action&&ins.screen&&<button onClick={()=>nav(ins.screen)}style={{background:col.fg,border:"none",borderRadius:9,padding:"6px 11px",cursor:"pointer",color:"#fff",fontSize:11,fontWeight:700,fontFamily:"inherit",whiteSpace:"nowrap",flexShrink:0,marginTop:2}}>{ins.action}</button>}
            </div>
          </div>;
        })}
        {insights.length>4&&<button onClick={()=>nav("products")}style={{background:"none",border:"none",color:C.blue,fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit",width:"100%",padding:"4px 0"}}>Ver todos os alertas →</button>}
      </div>}

      {best&&<div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:10}}>
        <Card className="au"style={{borderLeft:`4px solid ${C.green}`,animationDelay:".13s"}}><p style={{fontSize:10,fontWeight:800,color:C.green,textTransform:"uppercase",letterSpacing:1,marginBottom:6}}>⭐ Melhor</p><p style={{fontSize:13,fontWeight:700,color:C.dark,marginBottom:4,lineHeight:1.3}}>{best.nome}</p><p style={{fontFamily:"'DM Mono',monospace",fontSize:15,fontWeight:500,color:C.green}}>{fmtPct(best.margemReal)}</p></Card>
        {worst&&worst.id!==best.id&&<Card className="au"style={{borderLeft:`4px solid ${C.rred}`,animationDelay:".15s"}}><p style={{fontSize:10,fontWeight:800,color:C.rred,textTransform:"uppercase",letterSpacing:1,marginBottom:6}}>⚠️ Pior</p><p style={{fontSize:13,fontWeight:700,color:C.dark,marginBottom:4,lineHeight:1.3}}>{worst.nome}</p><p style={{fontFamily:"'DM Mono',monospace",fontSize:15,fontWeight:500,color:C.rred}}>{fmtPct(worst.margemReal)}</p></Card>}
      </div>}
      {history.length>0&&<Card className="au"style={{marginBottom:10,animationDelay:".16s"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
          <span style={{fontSize:12,fontWeight:700,color:C.gray,textTransform:"uppercase",letterSpacing:1}}>Últimos cálculos</span>
          <button onClick={()=>nav("history")}style={{background:"none",border:"none",color:C.blue,fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>Ver todos →</button>
        </div>
        {history.slice(0,3).map(h=><div key={h.id}style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 0",borderBottom:`1px solid ${C.border}`}}>
          <div><p style={{fontSize:13,fontWeight:700,color:C.dark}}>{h.nome}</p><p style={{fontSize:11,color:C.gray}}>{fmtDate(h.createdAt)}</p></div>
          <div style={{textAlign:"right"}}><p style={{fontFamily:"'DM Mono',monospace",fontSize:15,fontWeight:500,color:"#B3261E"}}>{fmt(h.precoIdeal)}</p><p style={{fontSize:11,fontWeight:700,color:h.margemReal>15?C.green:C.yellow}}>{fmtPct(h.margemReal)}</p></div>
        </div>)}
      </Card>}
      {active.length===0&&<Empty emoji="🚀"title="Comece agora!"sub="Faça seu primeiro cálculo e descubra o preço ideal para seus produtos."action="Novo cálculo"onAction={()=>nav("calculator")}/>}
    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  CALCULATOR                                                                */
/* ══════════════════════════════════════════════════════════════════════════ */
function CalcScreen({settings,initialData,recipes,onResult,nav}){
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
            <select value={form.categoria}onChange={e=>set("categoria")(e.target.value)}style={{width:"100%",border:"1.5px solid "+C.border,borderRadius:11,padding:"10px 11px",fontSize:13,outline:"none",color:C.dark,background:C.lgray,cursor:"pointer",fontFamily:"inherit"}}>{CATS.map(c=><option key={c}>{c}</option>)}</select>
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
          <div style={{background:"linear-gradient(135deg,#B3261E,#8B1A14)",borderRadius:18,padding:"22px 20px",marginBottom:12,color:"#fff",textAlign:"center"}}>
            <p style={{fontSize:11,opacity:.75,marginBottom:6,letterSpacing:1}}>PREÇO IDEAL DE VENDA</p>
            <p style={{fontFamily:"'Syne',sans-serif",fontSize:48,fontWeight:900,letterSpacing:-2,lineHeight:1}}>{fmt(preview.precoIdeal)}</p>
            <p style={{fontSize:13,opacity:.85,marginTop:8}}>Sugestão: <strong>{fmt(preview.precoArredondado)}</strong> · Mínimo: <strong>{fmt(preview.precoMinimo)}</strong></p>
            <div style={{marginTop:10}}><span style={{background:"rgba(255,255,255,.22)",padding:"4px 14px",borderRadius:20,fontSize:13,fontWeight:700}}>{gs(preview.margemReal).icon} {gs(preview.margemReal).label} — {fmtPct(preview.margemReal)}</span></div>
          </div>
          <Card>{[["Custo total",fmt(preview.custoTotal),C.dark],["Total em taxas",fmt(preview.totalTaxas),C.rred],["Lucro líquido",fmt(preview.lucroLiquido),C.green],["Margem real",fmtPct(preview.margemReal),C.green]].map(([l,v,fg])=>(
            <div key={l}style={{display:"flex",justifyContent:"space-between",padding:"9px 0",borderBottom:`1px solid ${C.border}`}}>
              <span style={{fontSize:13,color:C.gray}}>{l}</span><span style={{fontFamily:"'DM Mono',monospace",fontSize:14,fontWeight:600,color:fg}}>{v}</span>
            </div>))}</Card>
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
function ResultScreen({inputs,result,onSave,nav,onEdit,saved}){
  const C=useC();const gs=useGetStatus();
  if(!result){nav("calculator");return null;}
  const s=gs(result.margemReal);
  const hasCurrent=inputs.precoAtual&&+inputs.precoAtual>0;
  const diff=hasCurrent?+inputs.precoAtual-result.precoIdeal:0;
  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title="Resultado"onBack={()=>nav("calculator")}/>
    <div style={{padding:14}}>
      <div className="ap"style={{background:"linear-gradient(135deg,#B3261E,#8B1A14)",borderRadius:22,padding:"26px 22px",marginBottom:12,color:"#fff",textAlign:"center",boxShadow:"0 12px 40px #B3261E44"}}>
        {inputs.nome&&<p style={{fontSize:13,opacity:.85,fontWeight:700,marginBottom:3}}>{inputs.nome} · {inputs.categoria}</p>}
        <p style={{fontSize:11,opacity:.7,marginBottom:8,letterSpacing:1}}>PREÇO IDEAL DE VENDA</p>
        <p style={{fontFamily:"'Syne',sans-serif",fontSize:52,fontWeight:900,letterSpacing:-2,lineHeight:1}}>{fmt(result.precoIdeal)}</p>
        <div style={{background:"rgba(255,255,255,.18)",borderRadius:12,padding:"9px 18px",display:"inline-flex",alignItems:"center",gap:10,marginTop:12,flexWrap:"wrap",justifyContent:"center"}}>
          <span style={{fontSize:12,opacity:.9}}>Sugerido: <strong>{fmt(result.precoArredondado)}</strong></span>
          <span style={{opacity:.5}}>|</span>
          <span style={{fontSize:12,opacity:.9}}>Mínimo: <strong>{fmt(result.precoMinimo)}</strong></span>
        </div>
        <div style={{marginTop:12}}><span style={{background:"rgba(255,255,255,.22)",padding:"5px 14px",borderRadius:20,fontSize:13,fontWeight:700}}>{s.icon} {s.label} — {fmtPct(result.margemReal)}</span></div>
      </div>
      <div className="au"style={{background:s.bg,border:`1.5px solid ${s.fg}30`,borderRadius:14,padding:"13px 16px",marginBottom:12,display:"flex",gap:10,animationDelay:".05s"}}>
        <span style={{fontSize:20}}>{s.icon}</span><div><p style={{fontSize:14,fontWeight:700,color:s.fg,marginBottom:2}}>{s.label}</p><p style={{fontSize:13,color:s.fg,opacity:.9}}>{s.tip}</p></div>
      </div>
      {hasCurrent&&<Card className="au"style={{marginBottom:12,animationDelay:".08s"}}>
        <SectionLabel>Comparação com preço atual</SectionLabel>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:10}}>
          <div style={{background:C.lgray,borderRadius:11,padding:13,textAlign:"center"}}><p style={{fontSize:11,fontWeight:700,color:C.gray,marginBottom:3}}>SEU PREÇO ATUAL</p><p style={{fontFamily:"'DM Mono',monospace",fontSize:20,fontWeight:500,color:C.dark}}>{fmt(+inputs.precoAtual)}</p></div>
          <div style={{background:C.redL,borderRadius:11,padding:13,textAlign:"center",border:`1.5px solid #B3261E30`}}><p style={{fontSize:11,fontWeight:700,color:"#B3261E",marginBottom:3}}>PREÇO IDEAL</p><p style={{fontFamily:"'DM Mono',monospace",fontSize:20,fontWeight:500,color:"#B3261E"}}>{fmt(result.precoIdeal)}</p></div>
        </div>
        <div style={{textAlign:"center",fontSize:14,fontWeight:700,color:diff<-0.01?C.rred:C.green}}>{diff<-0.01?`⬇️ Abaixo do ideal em ${fmt(Math.abs(diff))}`:diff>0.01?`✅ Acima do ideal em ${fmt(diff)}`:"✅ Preço perfeito!"}</div>
      </Card>}
      <Card className="au"style={{marginBottom:12,animationDelay:".1s"}}>
        <SectionLabel>Detalhamento completo</SectionLabel>
        {[["Custo base",+inputs.custoBase],["Embalagem",+inputs.embalagem],["Outros custos",+inputs.outrosCustos],["Taxa fixa",+inputs.taxaFixa],...(+inputs.custoFixoRateado>0?[["Custo fixo rateado",+inputs.custoFixoRateado]]:[]),["Custo total",result.custoTotal],[`Taxas (${inputs.taxaPlataforma}%+${inputs.taxaPagamento}%)`,result.totalTaxas],["Lucro líquido",result.lucroLiquido]].map(([l,v],i,arr)=>(
          <div key={i}style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:`1px solid ${C.border}`}}>
            <span style={{fontSize:13,color:C.gray,flex:1}}>{l}</span>
            <span style={{fontFamily:"'DM Mono',monospace",fontSize:13,fontWeight:i>=arr.length-2?700:400,color:l.includes("Lucro")?C.green:l.includes("Taxa")||l.includes("taxa")?C.rred:C.dark}}>{fmt(v)}</span>
          </div>))}
      </Card>
      <div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:16}}>
        {!saved?<Btn variant="green"onClick={onSave}icon={<Save size={16}/>}style={{fontSize:15}}>Salvar produto</Btn>
          :<div style={{background:C.gL,border:`1.5px solid ${C.gB}`,borderRadius:13,padding:14,textAlign:"center",color:C.green,fontWeight:700,fontSize:15}}>✅ Produto salvo!</div>}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
          <Btn variant="secondary"onClick={onEdit}icon={<Edit2 size={14}/>}style={{fontSize:13}}>Editar</Btn>
          <Btn variant="secondary"onClick={()=>nav("dashboard")}icon={<Home size={14}/>}style={{fontSize:13}}>Início</Btn>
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
  const [q,setQ]=useState("");const [cat,setCat]=useState("Todos");const [sort,setSort]=useState("recente");const [arch,setArch]=useState(false);
  const base=products.filter(p=>arch?p.arquivado:!p.arquivado);
  const cats=["Todos",...new Set(base.map(p=>p.categoria))];
  let list=base.filter(p=>cat==="Todos"||p.categoria===cat).filter(p=>!q||(p.nome||"").toLowerCase().includes(q.toLowerCase()));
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
      <div style={{display:"flex",gap:7,marginBottom:12,alignItems:"center",flexWrap:"wrap"}}>
        {[["recente","Recentes"],["margem","Margem"],["preco","Preço"],["nome","A-Z"]].map(([v,l])=>(
          <button key={v}onClick={()=>setSort(v)}style={{background:sort===v?C.bL:"transparent",color:sort===v?C.blue:C.gray,border:`1px solid ${sort===v?C.bB:C.border}`,borderRadius:8,padding:"5px 11px",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>{l}</button>
        ))}
        <button onClick={()=>setArch(v=>!v)}style={{marginLeft:"auto",background:"transparent",border:"none",color:C.gray,fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>{arch?"Ver ativos":"Arquivados"}</button>
      </div>
      {list.length===0?<Empty emoji="📦"title={products.length===0?"Nenhum produto ainda":"Nada encontrado"}sub={products.length===0?"Faça um cálculo e salve seu primeiro produto.":"Tente outra busca ou filtro."}action={products.length===0?"Calcular agora":undefined}onAction={()=>nav("calculator")}/>:
        list.map((p,i)=>{const s=useGetStatus()(p.margemReal);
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
function ProductDetailScreen({product,history,onEdit,onDuplicate,onFavorite,onArchive,onDelete,onSaveObs,onPromo,nav}){
  const C=useC();const gs=useGetStatus();
  const [obs,setObs]=useState(product.observacoes||"");const [editObs,setEditObs]=useState(false);
  const s=gs(product.margemReal);
  const prodHistory=history.filter(h=>h.nome===product.nome).slice(0,5);
  function toggleTag(tag){const tags=(product.tags||[]).includes(tag)?(product.tags||[]).filter(t=>t!==tag):[...(product.tags||[]),tag];onSaveObs(product.id,obs,tags);}
  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title={product.nome||"Produto"}onBack={()=>nav("products")}
      right={<div style={{display:"flex",gap:8}}>
        <button onClick={()=>onFavorite(product.id)}style={{background:"rgba(255,255,255,.2)",border:"none",borderRadius:10,padding:"7px 9px",cursor:"pointer",color:"#fff",display:"flex"}}><Star size={18}fill={product.favorito?"#FDE68A":"none"}color={product.favorito?"#FDE68A":"#fff"}/></button>
        <button onClick={()=>onEdit(product)}style={{background:"rgba(255,255,255,.2)",border:"none",borderRadius:10,padding:"7px 9px",cursor:"pointer",color:"#fff",display:"flex"}}><Edit2 size={18}/></button>
      </div>}/>
    <div style={{padding:14}}>
      <div className="ap"style={{background:"linear-gradient(135deg,#B3261E,#8B1A14)",borderRadius:22,padding:"22px 20px",marginBottom:12,color:"#fff",textAlign:"center"}}>
        <p style={{fontSize:12,opacity:.75,marginBottom:4}}>{product.categoria}{product.subtipo?" · "+product.subtipo:""}</p>
        <p style={{fontFamily:"'Syne',sans-serif",fontSize:44,fontWeight:900,letterSpacing:-2,lineHeight:1}}>{fmt(product.precoIdeal)}</p>
        <p style={{fontSize:13,opacity:.85,marginTop:8}}>Sugerido: <strong>{fmt(product.precoArredondado)}</strong> · Mínimo: <strong>{fmt(product.precoMinimo)}</strong></p>
        <div style={{marginTop:10}}><span style={{background:"rgba(255,255,255,.22)",padding:"5px 14px",borderRadius:20,fontSize:13,fontWeight:700}}>{s.icon} {s.label} — {fmtPct(product.margemReal)}</span></div>
      </div>
      <div className="au"style={{background:s.bg,border:`1.5px solid ${s.fg}30`,borderRadius:14,padding:"12px 16px",marginBottom:12,display:"flex",gap:10}}>
        <span style={{fontSize:18}}>{s.icon}</span><p style={{fontSize:13,color:s.fg,fontWeight:600}}>{s.tip}</p>
      </div>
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
      <Card style={{marginBottom:12}}>
        <SectionLabel>Tags</SectionLabel>
        <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
          {ALL_TAGS.map(tag=>{const on=(product.tags||[]).includes(tag);return<button key={tag}onClick={()=>toggleTag(tag)}style={{background:on?"#B3261E":C.lgray,color:on?"#fff":C.gray,border:"none",borderRadius:20,padding:"6px 13px",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit",transition:"all .15s"}}>{on?"✓ ":""}{tag}</button>;})}
        </div>
      </Card>
      <Card style={{marginBottom:12}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
          <SectionLabel>Observações</SectionLabel>
          <button onClick={()=>{if(editObs)onSaveObs(product.id,obs,product.tags||[]);setEditObs(v=>!v);}}style={{background:editObs?"#B3261E":C.lgray,border:"none",borderRadius:9,padding:"5px 12px",fontSize:12,fontWeight:700,cursor:"pointer",color:editObs?"#fff":C.gray,fontFamily:"inherit",marginBottom:12}}>{editObs?"Salvar":"Editar"}</button>
        </div>
        {editObs?<textarea value={obs}onChange={e=>setObs(e.target.value)}rows={3}style={{width:"100%",border:"1.5px solid "+C.border,borderRadius:10,padding:"10px 12px",fontSize:14,fontFamily:"inherit",color:C.dark,background:C.lgray,outline:"none",resize:"none"}}/>
          :<p style={{fontSize:14,color:obs?C.dark:C.gray,lineHeight:1.6}}>{obs||"Nenhuma observação. Toque em Editar para adicionar."}</p>}
      </Card>
      <Card style={{marginBottom:12}}>
        <SectionLabel>Ações rápidas</SectionLabel>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:9}}>
          <Btn variant="primary"onClick={()=>onEdit(product)}icon={<Edit2 size={14}/>}style={{fontSize:13}}>Recalcular</Btn>
          <Btn variant="blue"onClick={()=>onPromo(product)}icon={<Percent size={14}/>}style={{fontSize:13}}>Promoção</Btn>
          <Btn variant="secondary"onClick={()=>onDuplicate(product)}icon={<Copy size={14}/>}style={{fontSize:13}}>Duplicar</Btn>
          <Btn variant="secondary"onClick={()=>onArchive(product.id)}icon={<Archive size={14}/>}style={{fontSize:13}}>{product.arquivado?"Reativar":"Arquivar"}</Btn>
        </div>
        <div style={{marginTop:9}}><Btn variant="danger"onClick={()=>onDelete(product.id)}icon={<Trash2 size={14}/>}style={{fontSize:13}}>Excluir produto</Btn></div>
      </Card>
      {prodHistory.length>0&&<Card style={{marginBottom:12}}>
        <SectionLabel>Histórico deste produto</SectionLabel>
        {prodHistory.map(h=><div key={h.id}style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:`1px solid ${C.border}`}}>
          <p style={{fontSize:13,color:C.gray}}>{fmtDate(h.createdAt)}</p>
          <div style={{textAlign:"right"}}><p style={{fontFamily:"'DM Mono',monospace",fontSize:13,fontWeight:600,color:"#B3261E"}}>{fmt(h.precoIdeal)}</p><p style={{fontSize:11,fontWeight:700,color:h.margemReal>15?C.green:C.yellow}}>{fmtPct(h.margemReal)}</p></div>
        </div>)}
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
function RecipesScreen({recipes,onSave,onDelete,nav}){
  const C=useC();
  const [editing,setEditing]=useState(null);
  const newRecipe={id:uid(),nome:"",categoria:"Esfiha Salgada",rendimento:10,unidadeVenda:"un",observacoes:"",ingredientes:[],custoTotal:0,custoPorUnidade:0,createdAt:now(),updatedAt:now()};
  if(editing)return<RecipeEditor recipe={editing}onSave={r=>{onSave(r);setEditing(null);}}onBack={()=>setEditing(null)}/>;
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

function RecipeEditor({recipe,onSave,onBack}){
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
  if(editing)return<ComboEditor combo={editing}products={products}settings={settings}onSave={c=>{onSave(c);setEditing(null);}}onBack={()=>setEditing(null)}/>;
  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title="Combos"sub={`${combos.length} combo${combos.length!==1?"s":""}`}onBack={()=>nav("dashboard")}
      right={<button onClick={()=>setEditing({...newCombo})}style={{background:"rgba(255,255,255,.2)",border:"none",borderRadius:10,padding:"7px 13px",cursor:"pointer",color:"#fff",fontSize:13,fontWeight:700,fontFamily:"inherit",display:"flex",alignItems:"center",gap:5}}><Plus size={14}/>Novo</button>}/>
    <div style={{padding:14}}>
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
  function addItem(p){if(form.itens.find(i=>i.productId===p.id))return;setForm(f=>({...f,itens:[...f.itens,{productId:p.id,nome:p.nome,quantidade:1,custoBaseItem:p.custoBase}]}));}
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
          <div style={{flex:1}}><p style={{fontSize:13,fontWeight:700,color:C.dark}}>{it.nome}</p><p style={{fontSize:11,color:C.gray}}>Custo: {fmt(it.custoBaseItem)}/un</p></div>
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <button onClick={()=>updateQty(it.productId,-1)}style={{background:C.lgray,border:"none",borderRadius:8,width:30,height:30,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}><Minus size={14}/></button>
            <span style={{fontFamily:"'DM Mono',monospace",fontWeight:700,fontSize:16,minWidth:24,textAlign:"center",color:C.dark}}>{it.quantidade}</span>
            <button onClick={()=>updateQty(it.productId,1)}style={{background:C.lgray,border:"none",borderRadius:8,width:30,height:30,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}><Plus size={14}/></button>
            <button onClick={()=>removeItem(it.productId)}style={{background:C.rL,border:"none",borderRadius:8,width:30,height:30,cursor:"pointer",color:C.rred,display:"flex",alignItems:"center",justifyContent:"center"}}><Trash2 size={13}/></button>
          </div>
        </div>)}
        <p style={{fontSize:12,fontWeight:700,color:C.gray,margin:"12px 0 8px",textTransform:"uppercase",letterSpacing:1}}>Adicionar produto</p>
        <div style={{maxHeight:180,overflowY:"auto",display:"flex",flexDirection:"column",gap:6}}>
          {active.filter(p=>!form.itens.find(i=>i.productId===p.id)).map(p=>(
            <button key={p.id}onClick={()=>addItem(p)}style={{display:"flex",justifyContent:"space-between",alignItems:"center",background:C.lgray,border:"1.5px solid "+C.border,borderRadius:10,padding:"9px 12px",cursor:"pointer",fontFamily:"inherit",textAlign:"left"}}>
              <span style={{fontSize:13,fontWeight:600,color:C.dark}}>{p.nome}</span><span style={{fontSize:13,color:C.green,fontWeight:700}}>+ Adicionar</span>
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
      </Card>
      {saved?<div style={{background:C.gL,border:`1.5px solid ${C.gB}`,borderRadius:13,padding:14,textAlign:"center",color:C.green,fontWeight:700,fontSize:15}}>✅ Configurações salvas!</div>
        :<Btn onClick={save}icon={<CheckCircle size={16}/>}style={{fontSize:15}}>Salvar configurações</Btn>}
    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════════════════════ */
/*  BACKUP                                                                    */
/* ══════════════════════════════════════════════════════════════════════════ */
function BackupScreen({products,recipes,combos,history,settings,onImport,onClearAll,nav}){
  const C=useC();const fileRef=useRef();
  function exportBackup(){const data={version:"2.0",exportedAt:now(),products,recipes,combos,history,settings};const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=`rafa-lucro-backup-${new Date().toISOString().slice(0,10)}.json`;a.click();URL.revokeObjectURL(url);}
  function handleImport(e){const file=e.target.files[0];if(!file)return;const r=new FileReader();r.onload=ev=>{try{const d=JSON.parse(ev.target.result);if(!d.products&&!d.recipes)throw new Error("Formato inválido");onImport(d);}catch(err){alert("Arquivo inválido: "+err.message);}};r.readAsText(file);}
  return<div style={{background:C.bg,minHeight:"100vh"}}>
    <Header title="Backup"sub="Seus dados em segurança"onBack={()=>nav("dashboard")}/>
    <div style={{padding:14}}>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:14}}>
        {[[products.length,"Produtos","📦"],[recipes.length,"Fichas","📋"],[combos.length,"Combos","🛍️"]].map(([n,l,e])=>(
          <Card key={l}style={{padding:"14px",textAlign:"center"}}><p style={{fontSize:24,marginBottom:4}}>{e}</p><p style={{fontFamily:"'Syne',sans-serif",fontSize:22,fontWeight:900,color:C.dark,lineHeight:1}}>{n}</p><p style={{fontSize:11,color:C.gray}}>{l}</p></Card>
        ))}
      </div>
      <Card style={{marginBottom:12}}>
        <SectionLabel>Exportar backup</SectionLabel>
        <p style={{fontSize:14,color:C.gray,marginBottom:14,lineHeight:1.6}}>Salva todos os seus dados em um arquivo JSON. Use para transferir para outro aparelho.</p>
        <Btn onClick={exportBackup}icon={<Download size={16}/>}variant="green"style={{fontSize:15}}>Exportar backup JSON</Btn>
      </Card>
      <Card style={{marginBottom:12}}>
        <SectionLabel>Importar backup</SectionLabel>
        <div style={{background:C.yL,border:`1.5px solid ${C.yB}`,borderRadius:12,padding:"12px 14px",marginBottom:14,fontSize:13,color:C.yellow,lineHeight:1.6}}>⚠️ A importação substitui os dados existentes com o mesmo ID.</div>
        <input ref={fileRef}type="file"accept=".json"onChange={handleImport}style={{display:"none"}}/>
        <Btn onClick={()=>fileRef.current.click()}icon={<Upload size={16}/>}variant="secondary"style={{fontSize:15}}>Importar arquivo JSON</Btn>
      </Card>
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
/*  BOTTOM NAV                                                                */
/* ══════════════════════════════════════════════════════════════════════════ */
function BottomNav({screen,nav}){
  const C=useC();
  const items=[{id:"dashboard",label:"Início",Icon:Home},{id:"calculator",label:"Calcular",Icon:Calculator},{id:"products",label:"Produtos",Icon:Package},{id:"combos",label:"Combos",Icon:ShoppingBag},{id:"more",label:"Mais",Icon:MoreHorizontal}];
  const moreIds=["simulator","comparator","history","settings","backup","recipes","promo"];
  const active=items.find(i=>i.id===screen)?screen:moreIds.includes(screen)?"more":"dashboard";
  return<div style={{position:"fixed",bottom:0,left:0,right:0,width:"100%",background:C.white,borderTop:`1px solid ${C.border}`,display:"flex",flexDirection:"column",zIndex:100,boxShadow:"0 -4px 24px rgba(0,0,0,.08)"}}>
    <div style={{display:"flex"}}>
      {items.map(({id,label,Icon})=>{
        const on=active===id;
        return<button key={id}onClick={()=>nav(id)}style={{flex:1,background:"none",border:"none",padding:"9px 4px 10px",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",gap:3}}>
          {id==="calculator"?(
            <div style={{background:on?"#B3261E":C.lgray,borderRadius:14,padding:"8px 10px",marginTop:-20,boxShadow:on?"0 4px 16px #B3261E55":"0 2px 8px rgba(0,0,0,.1)",transition:"all .2s"}}>
              <Icon size={22}color={on?"#fff":C.gray}/>
            </div>
          ):<Icon size={22}color={on?"#B3261E":"#9CA3AF"}/>}
          <span style={{fontSize:10,fontWeight:on?700:500,color:on?"#B3261E":"#9CA3AF",lineHeight:1,marginTop:id==="calculator"?4:0}}>{label}</span>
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
  const [calcResult,setCalcResult]=useState(null);
  const [calcInputs,setCalcInputs]=useState(null);
  const [calcSaved,setCalcSaved]=useState(false);
  const [editing,setEditing]=useState(null);
  const [detailProduct,setDetailProduct]=useState(null);
  const [promoProduct,setPromoProduct]=useState(null);
  const [toast,setToast]=useState(null);

  // Detect system dark mode preference
  const sysDark=window.matchMedia&&window.matchMedia("(prefers-color-scheme:dark)").matches;
  const effectiveTheme=settings.temaAuto?(sysDark?"dark":"light"):(settings.tema||"light");

  useEffect(()=>{
    // Register Service Worker for PWA/offline
    if("serviceWorker" in navigator){
      navigator.serviceWorker.register("/sw.js").catch(()=>{});
    }
    (async()=>{
      try{
        const [s,p,r,c,h]=await Promise.all([dbGet("settings","settings"),dbGet("products"),dbGet("recipes"),dbGet("combos"),dbGet("history")]);
        if(s){
          const merged={...DEF_SETTINGS,...s};
          setSettings(merged);
          // First use: show onboarding
          if(merged.primeiroUso!==false)setScreen("onboarding");
        }
        if(p?.length>0)setProducts(p);else{setProducts(SEED_PRODUCTS);for(const x of SEED_PRODUCTS)await dbPut("products",x);}
        if(r?.length>0)setRecipes(r);else{setRecipes(SEED_RECIPES);for(const x of SEED_RECIPES)await dbPut("recipes",x);}
        if(c?.length>0)setCombos(c);else{setCombos(SEED_COMBOS);for(const x of SEED_COMBOS)await dbPut("combos",x);}
        if(h?.length>0)setHistory(h);
      }catch(e){}
    })();
  },[]);

  const showToast=(msg,type="ok")=>setToast({msg,type});
  const nav=s=>setScreen(s);

  async function saveSettings(s){await dbPut("settings",s);setSettings(s);showToast("Configurações salvas!");}
  async function toggleTheme(){const t=settings.tema==="dark"?"light":"dark";const ns={...settings,tema:t,temaAuto:false};await dbPut("settings",ns);setSettings(ns);}
  async function saveProduct(inp,res){
    const p={id:editing?editing.id:uid(),...inp,...res,favorito:editing?.favorito||false,arquivado:false,observacoes:editing?.observacoes||"",tags:editing?.tags||[],createdAt:editing?.createdAt||now(),updatedAt:now()};
    await dbPut("products",p);setProducts(ps=>editing?ps.map(x=>x.id===editing.id?p:x):[p,...ps]);setEditing(null);setCalcSaved(true);showToast("Produto salvo!");
  }
  async function deleteProduct(id){if(!window.confirm("Excluir este produto?"))return;await dbDelete("products",id);setProducts(ps=>ps.filter(p=>p.id!==id));if(detailProduct?.id===id){setDetailProduct(null);nav("products");}showToast("Produto excluído.","warn");}
  async function duplicateProduct(p){const np={...p,id:uid(),nome:p.nome+" (cópia)",createdAt:now(),updatedAt:now()};await dbPut("products",np);setProducts(ps=>[np,...ps]);showToast("Produto duplicado!");}
  async function toggleFavorite(id){const p=products.find(x=>x.id===id);if(!p)return;const u={...p,favorito:!p.favorito,updatedAt:now()};await dbPut("products",u);setProducts(ps=>ps.map(x=>x.id===id?u:x));if(detailProduct?.id===id)setDetailProduct(u);showToast(u.favorito?"⭐ Favoritado!":"Removido dos favoritos");}
  async function toggleArchive(id){const p=products.find(x=>x.id===id);if(!p)return;const u={...p,arquivado:!p.arquivado,updatedAt:now()};await dbPut("products",u);setProducts(ps=>ps.map(x=>x.id===id?u:x));if(detailProduct?.id===id)setDetailProduct(u);showToast(u.arquivado?"Produto arquivado.":"Produto reativado!","warn");}
  async function saveObsAndTags(id,obs,tags){const p=products.find(x=>x.id===id);if(!p)return;const u={...p,observacoes:obs,tags,updatedAt:now()};await dbPut("products",u);setProducts(ps=>ps.map(x=>x.id===id?u:x));setDetailProduct(u);showToast("Salvo!");}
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
    showToast("Backup importado!");
  }
  async function handleBulkRecalc(updatedProducts){
    for(const p of updatedProducts)await dbPut("products",p);
    setProducts(ps=>ps.map(p=>{const u=updatedProducts.find(x=>x.id===p.id);return u||p;}));
    showToast(`${updatedProducts.length} produtos atualizados!`);
  }
  async function handleClearAll(){for(const s of STORES)await dbClear(s);setProducts([]);setRecipes([]);setCombos([]);setHistory([]);setSettings(DEF_SETTINGS);showToast("Dados apagados.","warn");nav("dashboard");}
  async function handleSetupDone(cfg){
    const ns={...settings,...cfg,primeiroUso:false};
    await dbPut("settings",ns);setSettings(ns);nav("dashboard");
  }

  if(screen==="splash")return<ThemeCtx.Provider value={effectiveTheme}><style>{FONT_STYLE(effectiveTheme==="dark")}</style><div style={{background:effectiveTheme==="dark"?CD.bg:CL.bg}}><Splash onDone={()=>nav("dashboard")}/></div></ThemeCtx.Provider>;
  if(screen==="onboarding")return<ThemeCtx.Provider value={effectiveTheme}><style>{FONT_STYLE(effectiveTheme==="dark")}</style><Onboarding onDone={()=>nav("setup")}/></ThemeCtx.Provider>;
  if(screen==="setup")return<ThemeCtx.Provider value={effectiveTheme}><style>{FONT_STYLE(effectiveTheme==="dark")}</style><SetupWizard onDone={handleSetupDone}/></ThemeCtx.Provider>;

  const showNav=!["result","productDetail","promo","bulkRecalc","menuExport"].includes(screen);

  return<ThemeCtx.Provider value={effectiveTheme}>
    <style>{FONT_STYLE(effectiveTheme==="dark")}</style>
    <div style={{background:effectiveTheme==="dark"?CD.bg:CL.bg,minHeight:"100vh",width:"100%",overflowX:"hidden",paddingBottom:showNav?"calc(76px + env(safe-area-inset-bottom,16px))":"0",position:"relative"}}>
      {screen==="dashboard"&&<Dashboard products={products}combos={combos}history={history}nav={nav}settings={settings}/>}
      {screen==="calculator"&&<CalcScreen settings={settings}initialData={editing}recipes={recipes}onResult={handleCalcResult}nav={s=>{setEditing(null);nav(s);}}/>}
      {screen==="result"&&<ResultScreen inputs={calcInputs}result={calcResult}onSave={()=>saveProduct(calcInputs,calcResult)}nav={nav}onEdit={()=>nav("calculator")}saved={calcSaved}/>}
      {screen==="products"&&<ProductsScreen products={products}onEdit={p=>{setEditing(p);nav("calculator");}}onDelete={deleteProduct}onDuplicate={duplicateProduct}onFavorite={toggleFavorite}onArchive={toggleArchive}onDetail={p=>{setDetailProduct(p);nav("productDetail");}}nav={nav}/>}
      {screen==="productDetail"&&detailProduct&&<ProductDetailScreen product={products.find(x=>x.id===detailProduct.id)||detailProduct}history={history}onEdit={p=>{setEditing(p);nav("calculator");}}onDuplicate={p=>{duplicateProduct(p);nav("products");}}onFavorite={toggleFavorite}onArchive={toggleArchive}onDelete={id=>{deleteProduct(id);nav("products");}}onSaveObs={saveObsAndTags}onPromo={p=>{setPromoProduct(p);nav("promo");}}nav={nav}/>}
      {screen==="promo"&&(promoProduct?<PromoScreen product={products.find(x=>x.id===promoProduct.id)||promoProduct}onBack={()=>{nav(detailProduct?"productDetail":"products");}}/>:<PromoPickerScreen products={products}onPick={p=>{setPromoProduct(p);}}nav={nav}/>)}
      {screen==="bulkRecalc"&&<BulkRecalcScreen products={products}settings={settings}onRecalc={handleBulkRecalc}nav={nav}/>}
      {screen==="menuExport"&&<MenuExportScreen products={products}settings={settings}nav={nav}/>}
      {screen==="recipes"&&<RecipesScreen recipes={recipes}onSave={saveRecipe}onDelete={deleteRecipe}nav={nav}/>}
      {screen==="combos"&&<CombosScreen combos={combos}products={products}settings={settings}onSave={saveCombo}onDelete={deleteCombo}nav={nav}/>}
      {screen==="simulator"&&<SimulatorScreen products={products}nav={nav}/>}
      {screen==="comparator"&&<ComparatorScreen products={products}nav={nav}/>}
      {screen==="history"&&<HistoryScreen history={history}nav={nav}/>}
      {screen==="settings"&&<SettingsScreen settings={settings}onSave={saveSettings}nav={nav}/>}
      {screen==="backup"&&<BackupScreen products={products}recipes={recipes}combos={combos}history={history}settings={settings}onImport={handleImport}onClearAll={handleClearAll}nav={nav}/>}
      {screen==="more"&&<MoreMenu nav={nav}settings={settings}onToggleTheme={toggleTheme}/>}
      {showNav&&<BottomNav screen={screen}nav={nav}/>}
      {toast&&<Toast msg={toast.msg}type={toast.type}onClose={()=>setToast(null)}/>}
    </div>
  </ThemeCtx.Provider>;
}
