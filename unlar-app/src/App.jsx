import { useState, useEffect, useCallback, useRef } from "react";

// ╔══════════════════════════════════════════════════════════════════╗
// ║           UNLaR ASISTENCIA PRO — FULL FEATURED                  ║
// ║  Inspirado en: Top Hat · Jibble · SEAtS · AccuClass · OneTap   ║
// ╚══════════════════════════════════════════════════════════════════╝

// ── CONSTANTES ──────────────────────────────────────────────────────
const PIN_DOCENTE = "1234";
const DIAS = ["Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"];
const DIAS_SHORT = ["Do","Lu","Ma","Mi","Ju","Vi","Sá"];
const MESES = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
const COLORES_PRESET = ["#3B82F6","#8B5CF6","#10B981","#EF4444","#F59E0B","#06B6D4","#EC4899","#84CC16","#F97316","#6366F1","#14B8A6","#E11D48"];
const UMBRAL_REGULAR = 75;
const UMBRAL_RIESGO = 65;

// ── DATOS INICIALES ─────────────────────────────────────────────────
const MAT_INIT = [
  { id:1, nombre:"Análisis Matemático I", codigo:"AM1", docente:"Dr. Carlos Rodríguez", aula:"A-101", dias:["Lunes","Miércoles"], inicio:"08:00", fin:"10:00", color:"#3B82F6", lat:-29.4132, lng:-66.8547, radio:80 },
  { id:2, nombre:"Programación I",        codigo:"PG1", docente:"Lic. Ana Martínez",   aula:"Lab-3",  dias:["Martes","Jueves"],  inicio:"14:00", fin:"16:00", color:"#8B5CF6", lat:-29.4135, lng:-66.8541, radio:60 },
  { id:3, nombre:"Física General",        codigo:"FG1", docente:"Dr. Marcos Pérez",    aula:"B-205",  dias:["Lunes","Viernes"],  inicio:"10:00", fin:"12:00", color:"#10B981", lat:-29.4128, lng:-66.8552, radio:80 },
  { id:4, nombre:"Bases de Datos",        codigo:"BD1", docente:"Mg. Laura Sánchez",   aula:"Lab-1",  dias:["Miércoles","Viernes"], inicio:"19:00", fin:"21:00", color:"#EF4444", lat:-29.4140, lng:-66.8545, radio:60 },
  { id:5, nombre:"Álgebra Lineal",        codigo:"AL1", docente:"Dra. Patricia Vega",  aula:"C-302",  dias:["Martes","Jueves"],  inicio:"16:00", fin:"18:00", color:"#F59E0B", lat:-29.4125, lng:-66.8550, radio:80 },
];
const ALU_INIT = [
  { id:1,  legajo:"2021-0001", nombre:"Aguirre, Lucía",    dni:"41234567", materias:[1,2,5], email:"l.aguirre@unlar.edu.ar" },
  { id:2,  legajo:"2021-0002", nombre:"Blanco, Martín",    dni:"41345678", materias:[1,2,5], email:"m.blanco@unlar.edu.ar" },
  { id:3,  legajo:"2021-0003", nombre:"Casas, Valentina",  dni:"41456789", materias:[1,2,5], email:"v.casas@unlar.edu.ar" },
  { id:4,  legajo:"2021-0004", nombre:"Díaz, Rodrigo",     dni:"41567890", materias:[1,2,5], email:"r.diaz@unlar.edu.ar" },
  { id:5,  legajo:"2021-0005", nombre:"Estévez, Camila",   dni:"41678901", materias:[1,2,5], email:"c.estevez@unlar.edu.ar" },
  { id:6,  legajo:"2022-0001", nombre:"Ferreyra, Juan",    dni:"42789012", materias:[1,2,5], email:"j.ferreyra@unlar.edu.ar" },
  { id:7,  legajo:"2022-0002", nombre:"Gómez, Sofía",      dni:"42890123", materias:[1,2,5], email:"s.gomez@unlar.edu.ar" },
  { id:8,  legajo:"2022-0003", nombre:"Herrera, Diego",    dni:"42901234", materias:[3],     email:"d.herrera@unlar.edu.ar" },
  { id:9,  legajo:"2022-0004", nombre:"Ibáñez, Florencia", dni:"43012345", materias:[3],     email:"f.ibanez@unlar.edu.ar" },
  { id:10, legajo:"2022-0005", nombre:"Jiménez, Carlos",   dni:"43123456", materias:[3],     email:"c.jimenez@unlar.edu.ar" },
  { id:11, legajo:"2023-0001", nombre:"Kowsky, Marisol",   dni:"44111222", materias:[2,4],   email:"m.kowsky@unlar.edu.ar" },
  { id:12, legajo:"2023-0002", nombre:"Luna, Sebastián",   dni:"44222333", materias:[2,4],   email:"s.luna@unlar.edu.ar" },
];

// ── UTILS ────────────────────────────────────────────────────────────
const hoy       = () => new Date().toISOString().split("T")[0];
const diaNow    = () => ["Domingo","Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"][new Date().getDay()];
const horaNow   = () => new Date().toLocaleTimeString("es-AR",{hour:"2-digit",minute:"2-digit"});
const pct       = (n,d) => d===0?0:Math.round((n/d)*100);
const COLORES_A = ["#3B82F6","#8B5CF6","#10B981","#EF4444","#F59E0B","#06B6D4","#EC4899","#84CC16"];
const avColor   = id => COLORES_A[id % COLORES_A.length];
const initials  = n => n.split(",").reverse().map(p=>p.trim()[0]).join("").toUpperCase().slice(0,2);

function haversine(la1,lo1,la2,lo2){
  const R=6371000,d2r=Math.PI/180;
  const dLa=(la2-la1)*d2r, dLo=(lo2-lo1)*d2r;
  const a=Math.sin(dLa/2)**2+Math.cos(la1*d2r)*Math.cos(la2*d2r)*Math.sin(dLo/2)**2;
  return R*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));
}
function enHorario(ini,fin,tol=15){
  const now=new Date(), [hi,mi]=ini.split(":").map(Number), [hf,mf]=fin.split(":").map(Number);
  const m=now.getHours()*60+now.getMinutes();
  return m>=hi*60+mi-tol && m<=hf*60+mf;
}
function statusPct(p){ return p>=UMBRAL_REGULAR?"regular":p>=UMBRAL_RIESGO?"riesgo":"libre"; }
function statusLabel(p){ return p>=UMBRAL_REGULAR?"Regular":p>=UMBRAL_RIESGO?"En riesgo":"Libre"; }
function colorPct(p){ return p>=UMBRAL_REGULAR?"var(--green)":p>=UMBRAL_RIESGO?"var(--orange)":"var(--red)"; }
function fillClass(p){ return p>=UMBRAL_REGULAR?"fill-g":p>=UMBRAL_RIESGO?"fill-o":"fill-r"; }

function genCodigo(){ return Math.floor(100000+Math.random()*900000).toString(); }

function exportCSV(materias, alumnos, registros){
  const rows = [["Alumno","Legajo","DNI","Materia","Fecha","Estado","Hora","Distancia(m)"]];
  alumnos.forEach(a=>{
    a.materias.forEach(mId=>{
      const mat = materias.find(m=>m.id===mId);
      if(!mat) return;
      Object.entries(registros).forEach(([k,v])=>{
        if(!k.startsWith(`${mId}_`)) return;
        const fecha = k.split("_")[1];
        const reg = v[a.id];
        if(reg) rows.push([a.nombre, a.legajo, a.dni, mat.nombre, fecha, reg.estado||"P", reg.hora||"", reg.distancia||""]);
      });
    });
  });
  const csv = rows.map(r=>r.map(c=>`"${c}"`).join(",")).join("\n");
  const blob = new Blob([csv],{type:"text/csv"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href=url; a.download="asistencia_unlar.csv"; a.click();
  URL.revokeObjectURL(url);
}

// ── PERSISTENCIA ─────────────────────────────────────────────────────
function usePersist(key, def){
  const [v,setV]=useState(()=>{
    try{ const s=localStorage.getItem(key); return s?JSON.parse(s):def; }catch{ return def; }
  });
  const set=useCallback(fn=>{
    setV(prev=>{
      const next=typeof fn==="function"?fn(prev):fn;
      try{ localStorage.setItem(key,JSON.stringify(next)); }catch{}
      return next;
    });
  },[key]);
  return [v,set];
}

// ── TOAST HOOK ───────────────────────────────────────────────────────
function useToast(){
  const [toasts,setToasts]=useState([]);
  const add=(msg,type="info")=>{
    const id=Date.now();
    setToasts(p=>[...p,{id,msg,type}]);
    setTimeout(()=>setToasts(p=>p.filter(t=>t.id!==id)),3800);
  };
  return [toasts,add];
}

// ── ESTILOS ──────────────────────────────────────────────────────────
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@500;700&display=swap');
*{box-sizing:border-box;margin:0;padding:0;}
:root{
  --bg:#060B14; --s1:#0D1626; --s2:#111D30; --s3:#172540; --s4:#1E3250;
  --border:#1E3A5F; --border2:#2A4D7A; --border3:#3A6090;
  --text:#EDF5FF; --text2:#7AA0C4; --text3:#3D6080;
  --blue:#3B82F6; --blue2:#60A5FA; --blue3:#93C5FD;
  --green:#10B981; --red:#EF4444; --orange:#F97316; --gold:#F59E0B; --purple:#8B5CF6;
  --font:'Plus Jakarta Sans',sans-serif; --mono:'JetBrains Mono',monospace;
  --radius:14px; --radius-sm:10px; --radius-lg:18px; --radius-xl:22px;
}
html,body,#root{ height:100%; font-family:var(--font); background:var(--bg); color:var(--text); }

/* ── LAYOUT ── */
.screen{ display:flex; flex-direction:column; height:100vh; height:100dvh; overflow:hidden; background:var(--bg); }
.scrollable{ flex:1; overflow-y:auto; -webkit-overflow-scrolling:touch; }
.pad{ padding:14px; }
.pad-b{ padding-bottom:80px; }

/* ── HEADER ── */
.header{
  background:var(--s1); border-bottom:1px solid var(--border);
  padding:0 14px; height:54px; min-height:54px;
  display:flex; align-items:center; gap:10px; position:sticky; top:0; z-index:20;
}
.header-logo{ width:32px;height:32px; background:linear-gradient(135deg,#1D6FA4,#3B82F6); border-radius:9px; display:flex;align-items:center;justify-content:center; font-size:14px;font-weight:900;color:#fff;flex-shrink:0; }
.header-title{ font-size:14px;font-weight:800;flex:1; }
.header-sub{ font-size:10px;color:var(--text2);display:block; }
.header-back{ width:32px;height:32px;border-radius:9px;background:var(--s2);border:1px solid var(--border);display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:14px;flex-shrink:0;color:var(--text2); }

/* ── BOTTOM NAV ── */
.bottom-nav{
  position:fixed; bottom:0; left:0; right:0; height:60px;
  background:var(--s1); border-top:1px solid var(--border);
  display:flex; z-index:30; padding-bottom:env(safe-area-inset-bottom);
}
.bnav-tab{ flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;cursor:pointer;position:relative; }
.bnav-tab.active::before{ content:'';position:absolute;top:0;left:25%;right:25%;height:2px;background:var(--blue2);border-radius:0 0 3px 3px; }
.bnav-ico{ font-size:19px;line-height:1; }
.bnav-lbl{ font-size:9px;font-weight:700;color:var(--text2); }
.bnav-tab.active .bnav-lbl{ color:var(--blue2); }
.bnav-badge{ position:absolute;top:6px;right:calc(50% - 16px);background:var(--red);color:#fff;font-size:8px;font-weight:900;padding:1px 5px;border-radius:99px;font-family:var(--mono); }

/* ── CARDS ── */
.card{ background:var(--s1);border:1px solid var(--border);border-radius:var(--radius);overflow:hidden;margin-bottom:10px; }
.card-h{ padding:12px 14px;border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;gap:8px; }
.card-title{ font-size:13px;font-weight:800; }
.card-sub{ font-size:10px;color:var(--text2);margin-top:1px; }
.card-body{ padding:14px; }

/* ── KPI GRID ── */
.kpi-grid{ display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-bottom:12px; }
.kpi-grid-4{ grid-template-columns:repeat(4,1fr); }
@media(max-width:400px){ .kpi-grid-4{ grid-template-columns:1fr 1fr; } }
.kpi{ background:var(--s1);border:1px solid var(--border);border-radius:var(--radius);padding:13px;position:relative;overflow:hidden; }
.kpi::before{ content:'';position:absolute;top:0;left:0;right:0;height:2px; }
.kpi.bl::before{ background:linear-gradient(90deg,#1d6fa4,#3b82f6); }
.kpi.gr::before{ background:linear-gradient(90deg,#059669,#10b981); }
.kpi.rd::before{ background:linear-gradient(90deg,#b91c1c,#ef4444); }
.kpi.or::before{ background:linear-gradient(90deg,#d97706,#f97316); }
.kpi.pu::before{ background:linear-gradient(90deg,#6d28d9,#8b5cf6); }
.kpi-lbl{ font-size:9px;font-weight:700;color:var(--text2);margin-bottom:5px;letter-spacing:.4px;text-transform:uppercase; }
.kpi-val{ font-size:22px;font-weight:900;font-family:var(--mono);line-height:1; }
.kpi-unit{ font-size:11px;color:var(--text2); }
.kpi-ico{ position:absolute;right:11px;top:11px;font-size:17px;opacity:.18; }
.kpi-sub{ font-size:9px;color:var(--text2);margin-top:4px; }

/* ── PCT BAR ── */
.pct-bar{ display:flex;align-items:center;gap:6px; }
.pct-track{ flex:1;height:6px;background:var(--s3);border-radius:99px;overflow:hidden; }
.fill-g{ height:100%;border-radius:99px;background:var(--green);transition:width .4s; }
.fill-o{ height:100%;border-radius:99px;background:var(--orange);transition:width .4s; }
.fill-r{ height:100%;border-radius:99px;background:var(--red);transition:width .4s; }
.pct-num{ font-family:var(--mono);font-size:11px;font-weight:700;min-width:33px;text-align:right; }
.col-g{ color:var(--green); } .col-o{ color:var(--orange); } .col-r{ color:var(--red); } .col-b{ color:var(--blue2); }

/* ── CHIPS / BADGES ── */
.chip{ display:inline-flex;align-items:center;gap:3px;padding:3px 8px;border-radius:6px;font-size:10px;font-weight:700;font-family:var(--mono); }
.chip-P{ background:rgba(16,185,129,.12);color:var(--green);border:1px solid rgba(16,185,129,.25); }
.chip-A{ background:rgba(239,68,68,.12);color:var(--red);border:1px solid rgba(239,68,68,.25); }
.chip-T{ background:rgba(249,115,22,.12);color:var(--orange);border:1px solid rgba(249,115,22,.25); }
.chip-J{ background:rgba(139,92,246,.12);color:var(--purple);border:1px solid rgba(139,92,246,.25); }
.status-badge{ padding:3px 9px;border-radius:6px;font-size:10px;font-weight:700;font-family:var(--mono); }
.sb-regular{ background:rgba(16,185,129,.12);color:var(--green);border:1px solid rgba(16,185,129,.25); }
.sb-riesgo{  background:rgba(249,115,22,.12);color:var(--orange);border:1px solid rgba(249,115,22,.25); }
.sb-libre{   background:rgba(239,68,68,.12);color:var(--red);border:1px solid rgba(239,68,68,.25); }
.live-badge{ display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:6px;background:rgba(16,185,129,.12);color:var(--green);font-size:10px;font-weight:700;border:1px solid rgba(16,185,129,.25);white-space:nowrap; }
.live-dot{ width:5px;height:5px;border-radius:50%;background:var(--green);animation:blink 1.2s infinite;flex-shrink:0; }
@keyframes blink{ 0%,100%{opacity:1;}50%{opacity:.2;} }

/* ── AVATAR ── */
.av{ border-radius:8px;display:flex;align-items:center;justify-content:center;font-weight:800;color:#fff;flex-shrink:0; }

/* ── RING ── */
.ring-wrap{ position:relative;flex-shrink:0; }
.ring-wrap svg{ transform:rotate(-90deg); }
.ring-center{ position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center; }
.ring-pct{ font-size:13px;font-weight:900;font-family:var(--mono);line-height:1; }
.ring-lbl{ font-size:7px;color:var(--text2);font-weight:700;margin-top:1px; }

/* ── FORMS ── */
.form-label{ font-size:10px;font-weight:700;color:var(--text2);letter-spacing:.5px;text-transform:uppercase;margin-bottom:5px;display:block; }
.form-input{ width:100%;background:var(--s2);border:1px solid var(--border2);border-radius:var(--radius-sm);padding:11px 12px;color:var(--text);font-size:13px;font-family:var(--font);outline:none;transition:border-color .15s;margin-bottom:10px; }
.form-input:focus{ border-color:var(--blue2); }
.form-input option{ background:var(--s2); }
.form-row{ display:grid;grid-template-columns:1fr 1fr;gap:9px; }
.form-row-3{ display:grid;grid-template-columns:1fr 1fr 80px;gap:9px; }

/* ── BUTTONS ── */
.btn{ display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:11px 16px;border-radius:var(--radius-sm);font-size:13px;font-weight:700;cursor:pointer;border:none;font-family:var(--font);transition:all .15s;white-space:nowrap; }
.btn-primary{ background:linear-gradient(135deg,#1D6FA4,#3B82F6);color:#fff;box-shadow:0 4px 16px rgba(59,130,246,.25); }
.btn-primary:hover{ transform:translateY(-1px);box-shadow:0 6px 20px rgba(59,130,246,.35); }
.btn-primary:disabled{ opacity:.5;cursor:not-allowed;transform:none; }
.btn-ghost{ background:var(--s2);border:1px solid var(--border2);color:var(--text2); }
.btn-ghost:hover{ background:var(--s3);color:var(--text); }
.btn-danger{ background:rgba(239,68,68,.1);border:1px solid rgba(239,68,68,.3);color:var(--red); }
.btn-success{ background:rgba(16,185,129,.1);border:1px solid rgba(16,185,129,.3);color:var(--green); }
.btn-full{ width:100%; }
.btn-sm{ padding:7px 11px;font-size:11px;border-radius:8px; }

/* ── LIST ROW ── */
.list-row{ display:flex;align-items:center;gap:11px;padding:12px 14px;border-bottom:1px solid rgba(30,58,95,.3);cursor:pointer; }
.list-row:last-child{ border-bottom:none; }
.list-row:active{ background:var(--s2); }
.list-info{ flex:1;min-width:0; }
.list-name{ font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis; }
.list-sub{ font-size:10px;color:var(--text2);margin-top:1px; }

/* ── INFO ROW ── */
.info-row{ display:flex;justify-content:space-between;align-items:center;padding:9px 0;border-bottom:1px solid rgba(30,58,95,.25);font-size:12px; }
.info-row:last-child{ border-bottom:none; }
.info-key{ color:var(--text2); }
.info-val{ font-weight:700;font-family:var(--mono);font-size:11px; }
.info-chip{ display:inline-flex;align-items:center;gap:4px;padding:4px 9px;border-radius:7px;font-size:10px;font-weight:600;background:var(--s2);border:1px solid var(--border);color:var(--text2); }

/* ── PILLS ── */
.pill-scroll{ display:flex;gap:7px;overflow-x:auto;padding-bottom:3px;-webkit-overflow-scrolling:touch; }
.pill-scroll::-webkit-scrollbar{ display:none; }
.pill{ padding:7px 13px;border-radius:20px;border:1px solid var(--border);background:var(--s2);font-size:12px;font-weight:600;cursor:pointer;transition:all .15s;flex-shrink:0;white-space:nowrap; }
.pill.sel{ border-color:var(--blue2);background:rgba(59,130,246,.1);color:var(--blue2); }
.pill-dot{ width:7px;height:7px;border-radius:50%;display:inline-block;margin-right:4px; }

/* ── CALENDAR ── */
.cal-grid{ display:grid;grid-template-columns:repeat(7,1fr);gap:3px; }
.cal-head{ text-align:center;font-size:9px;font-weight:700;color:var(--text3);padding:3px 0; }
.cal-cell{ aspect-ratio:1;border-radius:7px;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:600;cursor:pointer;position:relative;transition:all .15s; }
.cal-cell.empty{ background:transparent; }
.cal-cell.today{ border:1px solid var(--blue2);color:var(--blue2); }
.cal-cell.sel{ background:var(--blue);color:#fff;font-weight:800; }
.cal-cell.has-P{ background:rgba(16,185,129,.15);color:var(--green); }
.cal-cell.has-A{ background:rgba(239,68,68,.12);color:var(--red); }
.cal-cell.has-M{ background:rgba(249,115,22,.12);color:var(--orange); }
.cal-cell.no-class{ color:var(--text3); }
.cal-dot{ width:4px;height:4px;border-radius:50%;position:absolute;bottom:3px;left:50%;transform:translateX(-50%); }

/* ── MODAL ── */
.modal-overlay{ position:fixed;inset:0;background:rgba(0,0,0,.7);backdrop-filter:blur(4px);display:flex;align-items:flex-end;justify-content:center;z-index:100; }
.modal{ background:var(--s1);border:1px solid var(--border2);border-radius:20px 20px 0 0;padding:16px 16px 36px;width:100%;max-height:90vh;overflow-y:auto;animation:slideUp .25s ease; }
@keyframes slideUp{ from{transform:translateY(60px);opacity:0;} to{transform:translateY(0);opacity:1;} }
.modal-handle{ width:36px;height:4px;background:var(--border2);border-radius:99px;margin:0 auto 16px; }
.modal-title{ font-size:15px;font-weight:900;margin-bottom:16px; }
.modal-center{ border-radius:16px;padding:20px;width:90%;max-width:340px;max-height:80vh;overflow-y:auto;animation:popIn .2s ease;margin:auto; }
@keyframes popIn{ from{transform:scale(.9);opacity:0;}to{transform:scale(1);opacity:1;} }
.modal-overlay.center{ align-items:center; }

/* ── TOAST ── */
.toast-wrap{ position:fixed;bottom:68px;left:50%;transform:translateX(-50%);z-index:999;display:flex;flex-direction:column;gap:6px;align-items:center;pointer-events:none; }
.toast{ background:var(--s1);border:1px solid var(--border2);border-radius:12px;padding:10px 16px;font-size:12px;font-weight:700;display:flex;align-items:center;gap:7px;box-shadow:0 8px 24px rgba(0,0,0,.5);white-space:nowrap;animation:toastIn .3s cubic-bezier(.34,1.56,.64,1); }
@keyframes toastIn{ from{transform:translateY(16px);opacity:0;}to{transform:translateY(0);opacity:1;} }
.toast.ok{ border-left:3px solid var(--green); }
.toast.err{ border-left:3px solid var(--red); }
.toast.info{ border-left:3px solid var(--blue2); }
.toast.warn{ border-left:3px solid var(--orange); }

/* ── MISC ── */
.divider{ height:1px;background:var(--border);margin:12px 0; }
.section-label{ font-size:10px;font-weight:700;color:var(--text2);text-transform:uppercase;letter-spacing:.7px;margin-bottom:9px;margin-top:4px; }
.empty-state{ text-align:center;padding:36px 20px;color:var(--text2); }
.empty-ico{ font-size:36px;opacity:.4;margin-bottom:10px; }
.search-wrap{ position:relative;margin-bottom:12px; }
.search-ico{ position:absolute;left:11px;top:50%;transform:translateY(-50%);color:var(--text3);font-size:13px; }
.search-input{ width:100%;background:var(--s1);border:1px solid var(--border);border-radius:var(--radius-sm);padding:9px 12px 9px 32px;color:var(--text);font-size:13px;font-family:var(--font);outline:none; }
.search-input:focus{ border-color:var(--blue2); }

/* ── CODIGO CLASE ── */
.codigo-display{ font-family:var(--mono);font-size:48px;font-weight:900;letter-spacing:12px;color:var(--blue2);text-align:center;padding:20px 0; }
.codigo-timer{ display:flex;align-items:center;justify-content:center;gap:8px;margin-top:-8px;margin-bottom:16px; }
.codigo-bar{ height:4px;border-radius:99px;background:var(--border);overflow:hidden;flex:1;max-width:200px; }
.codigo-fill{ height:100%;border-radius:99px;background:var(--blue2);transition:width 1s linear; }

/* ── GEO ── */
.geo-ring{ width:160px;height:160px;border-radius:50%;background:var(--s2);border:2px solid var(--border);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;position:relative;overflow:hidden;margin:0 auto; }
.geo-pulse{ position:absolute;inset:-12px;border-radius:50%;border:2px solid rgba(59,130,246,.3);animation:geoPulse 2s infinite; }
@keyframes geoPulse{ 0%{transform:scale(1);opacity:.8;}100%{transform:scale(1.2);opacity:0;} }
.geo-ring.ok{ border-color:rgba(16,185,129,.5);background:rgba(16,185,129,.05); }
.geo-ring.err{ border-color:rgba(239,68,68,.4);background:rgba(239,68,68,.05); }

/* ── HOME SCREEN ── */
.home-screen{ min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:radial-gradient(ellipse at 50% -5%,#0D2A4A 0%,var(--bg) 60%); }
.home-logo{ width:72px;height:72px;background:linear-gradient(135deg,#1D6FA4,#3B82F6);border-radius:22px;display:flex;align-items:center;justify-content:center;font-size:34px;font-weight:900;color:#fff;margin-bottom:18px;box-shadow:0 14px 36px rgba(59,130,246,.35); }
.home-title{ font-size:24px;font-weight:900;text-align:center;margin-bottom:4px; }
.home-sub{ font-size:13px;color:var(--text2);text-align:center;margin-bottom:32px; }
.role-card{ background:var(--s1);border:1px solid var(--border);border-radius:var(--radius-lg);padding:18px;cursor:pointer;transition:all .2s;display:flex;align-items:center;gap:14px;width:100%;max-width:360px;margin-bottom:10px; }
.role-card:hover,.role-card.active{ border-color:var(--blue);background:rgba(59,130,246,.07);transform:translateY(-1px); }
.role-ico{ font-size:30px;width:50px;height:50px;background:var(--s2);border-radius:13px;display:flex;align-items:center;justify-content:center;flex-shrink:0; }
.role-name{ font-size:15px;font-weight:800; }
.role-desc{ font-size:11px;color:var(--text2);margin-top:2px; }
.home-btn{ width:100%;max-width:360px;padding:15px;border-radius:var(--radius);background:linear-gradient(135deg,#1D6FA4,#3B82F6);color:#fff;font-size:15px;font-weight:800;border:none;cursor:pointer;font-family:var(--font);box-shadow:0 8px 28px rgba(59,130,246,.3);margin-top:6px; }
.home-link{ background:transparent;border:1px solid var(--border2);color:var(--text2);font-size:12px;font-weight:700;cursor:pointer;font-family:var(--font);width:100%;max-width:360px;padding:12px;border-radius:var(--radius);display:flex;align-items:center;justify-content:center;gap:8px;margin-top:6px; }

/* ── PIN ── */
.pin-wrap{ padding:24px 20px; }
.pin-title{ font-size:18px;font-weight:900;text-align:center;margin-bottom:4px; }
.pin-sub{ font-size:12px;color:var(--text2);text-align:center;margin-bottom:28px; }
.pin-dots{ display:flex;gap:14px;justify-content:center;margin-bottom:28px; }
.pin-dot{ width:14px;height:14px;border-radius:50%;border:2px solid var(--border2);background:transparent;transition:all .2s; }
.pin-dot.filled{ background:var(--blue2);border-color:var(--blue2); }
.pin-numpad{ display:grid;grid-template-columns:repeat(3,1fr);gap:10px;max-width:280px;margin:0 auto; }
.pin-key{ background:var(--s2);border:1px solid var(--border);border-radius:14px;height:58px;display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:700;cursor:pointer;transition:all .15s; }
.pin-key:active{ background:var(--s3);transform:scale(.96); }
.pin-key.del{ font-size:16px;color:var(--text2); }

/* ── ALERTA RIESGO ── */
.alert-banner{ background:rgba(239,68,68,.08);border:1px solid rgba(239,68,68,.25);border-radius:var(--radius-sm);padding:10px 13px;display:flex;align-items:center;gap:10px;margin-bottom:12px;cursor:pointer; }
.alert-dot{ width:7px;height:7px;border-radius:50%;background:var(--red);animation:blink 1s infinite;flex-shrink:0; }

/* ── STAT STRIP ── */
.stat-strip{ display:grid;grid-template-columns:repeat(4,1fr);gap:1px;background:var(--border);border-radius:var(--radius-sm);overflow:hidden;margin-bottom:12px; }
.stat-cell{ background:var(--s1);padding:10px 6px;text-align:center; }
.stat-val{ font-size:18px;font-weight:900;font-family:var(--mono);line-height:1; }
.stat-lbl{ font-size:8px;color:var(--text2);font-weight:700;margin-top:2px;text-transform:uppercase; }

/* ── MINI CHART ── */
.mini-chart{ display:flex;gap:4px;align-items:flex-end;height:52px; }
.mini-bar{ flex:1;border-radius:3px 3px 0 0;min-height:2px;transition:height .4s; }
.mini-day{ font-size:8px;color:var(--text3);text-align:center;margin-top:3px; }

/* ── DAY TIMELINE ── */
.tl-dot{ width:22px;height:22px;border-radius:5px;display:flex;align-items:center;justify-content:center;font-size:9px;font-weight:800;font-family:var(--mono);flex-shrink:0;cursor:pointer; }

/* ── MATERIA TAG ── */
.mat-tag{ font-size:9px;font-weight:800;font-family:var(--mono);padding:2px 6px;border-radius:5px; }

/* ── DAY PILL ── */
.day-pill{ padding:7px 11px;border-radius:20px;font-size:11px;font-weight:700;cursor:pointer;border:1px solid var(--border2);background:var(--s2);color:var(--text2);flex-shrink:0;transition:all .15s; }
.day-pill.on{ background:var(--blue);border-color:var(--blue2);color:#fff; }

/* ── COLOR PICKER ── */
.color-picker{ display:flex;gap:7px;flex-wrap:wrap;margin-bottom:10px; }
.color-swatch{ width:28px;height:28px;border-radius:7px;cursor:pointer;border:3px solid transparent;transition:all .15s; }
.color-swatch.sel{ border-color:#fff;transform:scale(1.1); }

/* ── SUCCESS ── */
.success-circle{ width:110px;height:110px;border-radius:50%;background:rgba(16,185,129,.12);border:2px solid rgba(16,185,129,.4);display:flex;align-items:center;justify-content:center;font-size:48px;margin:0 auto 16px;animation:popIn .4s cubic-bezier(.34,1.56,.64,1); }

/* ── NOTIFICATION ── */
.notif-row{ display:flex;gap:10px;padding:11px 14px;border-bottom:1px solid rgba(30,58,95,.2); }
.notif-ico{ width:36px;height:36px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0; }
.notif-body{ flex:1;min-width:0; }
.notif-title{ font-size:12px;font-weight:700;margin-bottom:2px; }
.notif-msg{ font-size:11px;color:var(--text2);line-height:1.4; }
.notif-time{ font-size:9px;color:var(--text3);margin-top:3px;font-family:var(--mono); }
.notif-dot{ width:7px;height:7px;border-radius:50%;background:var(--blue2);flex-shrink:0;margin-top:6px; }

::-webkit-scrollbar{ width:3px;height:3px; }
::-webkit-scrollbar-thumb{ background:var(--border2);border-radius:99px; }
`;

// ── SUBCOMPONENTES GLOBALES ──────────────────────────────────────────
function Toast({toasts}){
  return <div className="toast-wrap">{toasts.map(t=><div key={t.id} className={`toast ${t.type}`}>{t.type==="ok"?"✅":t.type==="err"?"❌":t.type==="warn"?"⚠️":"ℹ️"} {t.msg}</div>)}</div>;
}

function Ring({pct:p, color, size=64}){
  const r=26, c=2*Math.PI*r, off=c-(p/100)*c;
  return (
    <div className="ring-wrap" style={{width:size,height:size}}>
      <svg width={size} height={size} viewBox="0 0 64 64">
        <circle cx="32" cy="32" r={r} fill="none" stroke="#172540" strokeWidth="6"/>
        <circle cx="32" cy="32" r={r} fill="none" stroke={color} strokeWidth="6"
          strokeDasharray={c} strokeDashoffset={off} strokeLinecap="round"
          style={{transition:"stroke-dashoffset .5s ease"}}/>
      </svg>
      <div className="ring-center">
        <span className="ring-pct" style={{color}}>{p}%</span>
        <span className="ring-lbl">asist.</span>
      </div>
    </div>
  );
}

function PctBar({p}){
  return (
    <div className="pct-bar">
      <div className="pct-track"><div className={fillClass(p)} style={{width:`${p}%`}}/></div>
      <span className={`pct-num ${p>=UMBRAL_REGULAR?"col-g":p>=UMBRAL_RIESGO?"col-o":"col-r"}`}>{p}%</span>
    </div>
  );
}

function Confirm({msg, onOk, onCancel}){
  return (
    <div className="modal-overlay center" onClick={onCancel}>
      <div className="modal-center" style={{background:"var(--s1)",border:"1px solid var(--border2)"}} onClick={e=>e.stopPropagation()}>
        <div style={{fontSize:36,textAlign:"center",marginBottom:12}}>⚠️</div>
        <div style={{fontSize:14,fontWeight:800,textAlign:"center",marginBottom:8}}>¿Confirmar?</div>
        <div style={{fontSize:12,color:"var(--text2)",textAlign:"center",marginBottom:20,lineHeight:1.5}}>{msg}</div>
        <div style={{display:"flex",gap:10}}>
          <button className="btn btn-ghost btn-full" onClick={onCancel}>Cancelar</button>
          <button className="btn btn-danger btn-full" onClick={onOk}>Eliminar</button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// PANTALLA: HOME / SELECCIÓN DE ROL
// ═══════════════════════════════════════════════════════════════════
function HomeScreen({onSelect, materias, alumnos}){
  const [rol, setRol]=useState("alumno");
  return (
    <div className="home-screen">
      <style>{CSS}</style>
      <div className="home-logo">U</div>
      <div className="home-title">UNLaR Asistencia</div>
      <div className="home-sub">Universidad Nacional de La Rioja · Sistema integral</div>
      {[
        {id:"alumno", ico:"🎓", name:"Soy Alumno", desc:"Marcá tu asistencia con código o geolocalización"},
        {id:"docente",ico:"👨‍🏫",name:"Soy Docente",desc:"Panel en tiempo real · reportes · gestión completa"},
      ].map(r=>(
        <div key={r.id} className={`role-card ${rol===r.id?"active":""}`} onClick={()=>setRol(r.id)}>
          <div className="role-ico">{r.ico}</div>
          <div><div className="role-name">{r.name}</div><div className="role-desc">{r.desc}</div></div>
        </div>
      ))}
      <button className="home-btn" onClick={()=>onSelect(rol)}>
        Continuar como {rol==="alumno"?"Alumno":"Docente"} →
      </button>
      <button className="home-link" onClick={()=>onSelect("gestion")}>⚙️ Gestionar materias y alumnos</button>
      <div style={{marginTop:16,fontSize:10,color:"var(--text3)",textAlign:"center"}}>
        {materias.length} materias · {alumnos.length} alumnos · PIN docente: 1234
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// PANTALLA: PIN DOCENTE
// ═══════════════════════════════════════════════════════════════════
function PinScreen({onOk, onBack, titulo="Panel Docente"}){
  const [pin,setPin]=useState("");
  const [err,setErr]=useState(false);
  const press=(k)=>{
    if(k==="del"){ setPin(p=>p.slice(0,-1)); setErr(false); return; }
    if(pin.length>=4) return;
    const np=pin+k;
    setPin(np);
    if(np.length===4){
      if(np===PIN_DOCENTE){ onOk(); }
      else{ setErr(true); setTimeout(()=>{ setPin(""); setErr(false); },600); }
    }
  };
  return (
    <div className="screen" style={{justifyContent:"center",background:"radial-gradient(ellipse at 50% 0%,#0D2A4A,var(--bg) 60%)"}}>
      <style>{CSS}</style>
      <div className="pin-wrap">
        <div className="pin-title">🔒 {titulo}</div>
        <div className="pin-sub">Ingresá tu PIN de acceso</div>
        <div className="pin-dots">
          {[0,1,2,3].map(i=><div key={i} className={`pin-dot ${i<pin.length?"filled":""} ${err?"":""}`} style={err?{borderColor:"var(--red)",background:"var(--red)"}:{}}/>)}
        </div>
        {err && <div style={{textAlign:"center",color:"var(--red)",fontSize:12,marginBottom:12,marginTop:-16}}>PIN incorrecto</div>}
        <div className="pin-numpad">
          {["1","2","3","4","5","6","7","8","9","","0","del"].map((k,i)=>(
            k===""?<div key={i}/>:
            <div key={i} className={`pin-key ${k==="del"?"del":""}`} onClick={()=>press(k)}>
              {k==="del"?"⌫":k}
            </div>
          ))}
        </div>
        <button className="btn btn-ghost btn-full" style={{marginTop:20}} onClick={onBack}>← Volver</button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// PANTALLA: ALUMNO
// ═══════════════════════════════════════════════════════════════════
function AlumnoScreen({onBack, materias, alumnos, registros, setRegistros}){
  const [alumno,setAlumno]=useState(null);
  const [legajo,setLegajo]=useState(""); const [dni,setDni]=useState(""); const [loginErr,setLoginErr]=useState("");
  const [matActiva,setMatActiva]=useState(null);
  const [modo,setModo]=useState("codigo"); // codigo | geo
  const [codigoInput,setCodigoInput]=useState("");
  const [geoState,setGeoState]=useState("idle");
  const [geoInfo,setGeoInfo]=useState(null);
  const [toasts,addToast]=useToast();
  const [tab,setTab]=useState("hoy"); // hoy | historial
  const dia=diaNow();

  const login=()=>{
    setLoginErr("");
    const a=alumnos.find(a=>a.legajo===legajo.trim()&&a.dni===dni.trim());
    if(!a){ setLoginErr("Legajo o DNI incorrectos."); return; }
    setAlumno(a);
  };

  const misM = alumno ? materias.filter(m=>alumno.materias.includes(m.id)) : [];
  const clave = (mId) => `${hoy()}_${mId}_${alumno?.id}`;

  const estadoM=(m)=>{
    if(registros[clave(m.id)]) return "ya";
    if(!m.dias.includes(dia)) return "fuera_dia";
    if(!enHorario(m.inicio,m.fin)) return "fuera_hora";
    return "activa";
  };

  // ── MARCAR con CÓDIGO ──
  const verificarCodigo=()=>{
    const mat=matActiva;
    const codigoActivo=registros[`__codigo__${mat.id}`];
    if(!codigoActivo){ addToast("El docente no activó un código para esta clase","err"); return; }
    if(codigoActivo.code!==codigoInput.trim()){ addToast("Código incorrecto","err"); return; }
    const now=new Date();
    if(now.getTime()-codigoActivo.ts>15*60*1000){ addToast("El código expiró (15 min)","err"); return; }
    guardarAsistencia(mat,"código");
  };

  // ── MARCAR con GEO ──
  const iniciarGeo=(mat)=>{
    setGeoState("requesting"); setGeoInfo(null);
    navigator.geolocation.getCurrentPosition(
      pos=>{
        const {latitude:la,longitude:lo,accuracy:ac}=pos.coords;
        const dist=Math.round(haversine(la,lo,mat.lat,mat.lng));
        setGeoInfo({la,lo,dist,acc:Math.round(ac),radio:mat.radio||80});
        setGeoState("checking");
        setTimeout(()=>setGeoState(dist<=(mat.radio||80)?"ok":"fuera"),1200);
      },
      err=>setGeoState(err.code===1?"denegado":"error"),
      {enableHighAccuracy:true,timeout:12000,maximumAge:0}
    );
  };

  const guardarAsistencia=(mat,metodo)=>{
    const k=clave(mat.id);
    setRegistros(prev=>({...prev,[k]:{alumnoId:alumno.id,materiaId:mat.id,fecha:hoy(),hora:horaNow(),estado:"P",distancia:geoInfo?.dist||null,metodo}}));
    addToast("¡Asistencia registrada! ✓","ok");
    setGeoState("confirmado");
  };

  const volver=()=>{ setMatActiva(null); setGeoState("idle"); setGeoInfo(null); setCodigoInput(""); };

  // ── HISTORIAL ──
  const historial = alumno ? (() => {
    const res=[];
    misM.forEach(m=>{
      Object.entries(registros).filter(([k])=>k.startsWith(`${m.id}_`)).forEach(([k,v])=>{
        if(v[alumno.id]||v.alumnoId===alumno.id){
          const reg=v[alumno.id]||v;
          res.push({fecha:k.split("_")[1],materia:m,reg});
        }
      });
    });
    return res.sort((a,b)=>b.fecha.localeCompare(a.fecha)).slice(0,30);
  })() : [];

  if(!alumno) return (
    <div className="screen">
      <style>{CSS}</style>
      <div className="header">
        <div className="header-back" onClick={onBack}>←</div>
        <div className="header-title">Acceso Alumno<span className="header-sub">UNLaR Asistencia</span></div>
      </div>
      <div className="scrollable pad">
        <div className="card" style={{marginTop:8}}>
          <div className="card-body">
            <div style={{fontSize:16,fontWeight:900,marginBottom:4}}>Iniciar sesión</div>
            <div style={{fontSize:12,color:"var(--text2)",marginBottom:18}}>Ingresá tus credenciales universitarias</div>
            <label className="form-label">Legajo</label>
            <input className="form-input" placeholder="Ej: 2021-0001" value={legajo} onChange={e=>setLegajo(e.target.value)}/>
            <label className="form-label">DNI (sin puntos)</label>
            <input className="form-input" type="password" inputMode="numeric" placeholder="Ej: 41234567" value={dni} onChange={e=>setDni(e.target.value)}/>
            {loginErr && <div style={{background:"rgba(239,68,68,.08)",border:"1px solid rgba(239,68,68,.25)",borderRadius:9,padding:"9px 12px",fontSize:12,color:"var(--red)",marginBottom:10}}>⚠️ {loginErr}</div>}
            <button className="btn btn-primary btn-full" onClick={login}>Ingresar →</button>
            <div style={{marginTop:12,padding:"10px 12px",background:"var(--s2)",borderRadius:9,border:"1px solid var(--border)",fontSize:11,color:"var(--text2)"}}>
              💡 Demo: <span style={{fontFamily:"var(--mono)"}}>2021-0001</span> / <span style={{fontFamily:"var(--mono)"}}>41234567</span>
            </div>
          </div>
        </div>
      </div>
      <Toast toasts={toasts}/>
    </div>
  );

  if(matActiva) return (
    <div className="screen">
      <style>{CSS}</style>
      <div className="header">
        <div className="header-back" onClick={volver}>←</div>
        <div className="header-title">{matActiva.codigo}<span className="header-sub">{matActiva.nombre}</span></div>
      </div>
      <div className="scrollable pad">

        {/* Modo selector */}
        {geoState==="idle" && (
          <>
            <div style={{display:"flex",gap:9,marginBottom:16}}>
              {[{id:"codigo",ico:"🔢",lbl:"Código"},{id:"geo",ico:"📍",lbl:"Ubicación"}].map(m=>(
                <div key={m.id} onClick={()=>setModo(m.id)}
                  style={{flex:1,padding:"14px 8px",borderRadius:"14px",textAlign:"center",cursor:"pointer",background:modo===m.id?"rgba(59,130,246,.12)":"var(--s1)",border:`1px solid ${modo===m.id?"var(--blue2)":"var(--border)"}`,transition:"all .15s"}}>
                  <div style={{fontSize:28,marginBottom:6}}>{m.ico}</div>
                  <div style={{fontSize:12,fontWeight:700,color:modo===m.id?"var(--blue2)":"var(--text2)"}}>{m.lbl}</div>
                </div>
              ))}
            </div>

            {modo==="codigo" && (
              <div className="card">
                <div className="card-body">
                  <div style={{textAlign:"center",marginBottom:14}}>
                    <div style={{fontSize:15,fontWeight:800}}>Ingresá el código de clase</div>
                    <div style={{fontSize:11,color:"var(--text2)",marginTop:3}}>El docente proyecta el código al inicio de la clase</div>
                  </div>
                  <input className="form-input" inputMode="numeric" maxLength={6}
                    style={{textAlign:"center",fontSize:28,fontFamily:"var(--mono)",fontWeight:900,letterSpacing:8}}
                    placeholder="——————" value={codigoInput} onChange={e=>setCodigoInput(e.target.value.replace(/\D/g,""))}/>
                  <button className="btn btn-primary btn-full" disabled={codigoInput.length!==6} onClick={verificarCodigo}>
                    Confirmar código ✓
                  </button>
                </div>
              </div>
            )}

            {modo==="geo" && !matActiva.lat && (
              <div className="card">
                <div className="card-body" style={{textAlign:"center"}}>
                  <div style={{fontSize:32,marginBottom:12}}>📍</div>
                  <div style={{fontSize:14,fontWeight:700,color:"var(--orange)"}}>Aula sin coordenadas</div>
                  <div style={{fontSize:12,color:"var(--text2)",marginTop:6}}>El docente debe configurar las coordenadas GPS del aula en el panel de gestión.</div>
                </div>
              </div>
            )}

            {modo==="geo" && matActiva.lat && (
              <div className="card">
                <div className="card-body" style={{textAlign:"center"}}>
                  <div style={{marginBottom:16}}>
                    <div style={{fontSize:15,fontWeight:800,marginBottom:4}}>Verificación por GPS</div>
                    <div style={{fontSize:11,color:"var(--text2)"}}>Debés estar dentro del radio del aula ({matActiva.radio||80}m)</div>
                  </div>
                  <button className="btn btn-primary btn-full" onClick={()=>{ setGeoState("requesting"); iniciarGeo(matActiva); }}>
                    📍 Verificar mi ubicación
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {/* GEO requesting / checking */}
        {(geoState==="requesting"||geoState==="checking") && (
          <div style={{textAlign:"center",paddingTop:32}}>
            <div className="geo-ring" style={{marginBottom:20}}>
              <div className="geo-pulse"/>
              <div style={{fontSize:34}}>📍</div>
              <div style={{fontSize:12,fontWeight:700,color:"var(--blue2)"}}>{geoState==="requesting"?"Obteniendo GPS...":"Verificando..."}</div>
            </div>
            <div style={{fontSize:12,color:"var(--text2)"}}>Permití el acceso a tu ubicación</div>
          </div>
        )}

        {/* GEO ok */}
        {geoState==="ok" && geoInfo && (
          <div style={{textAlign:"center",paddingTop:20}}>
            <div className="geo-ring ok" style={{marginBottom:20}}>
              <div style={{fontSize:34}}>✅</div>
              <div style={{fontSize:12,fontWeight:700,color:"var(--green)"}}>¡Estás en el aula!</div>
            </div>
            <div className="card" style={{textAlign:"left",marginBottom:16}}>
              <div className="card-body">
                {[{k:"Distancia",v:`${geoInfo.dist} m ✓`},{k:"Radio",v:`${geoInfo.radio} m`},{k:"Precisión GPS",v:`±${geoInfo.acc} m`}].map(r=>(
                  <div key={r.k} className="info-row"><span className="info-key">{r.k}</span><span className="info-val" style={{color:r.k==="Distancia"?"var(--green)":undefined}}>{r.v}</span></div>
                ))}
              </div>
            </div>
            <button className="btn btn-success btn-full" onClick={()=>guardarAsistencia(matActiva,"geo")}>Confirmar asistencia ✓</button>
          </div>
        )}

        {/* GEO fuera */}
        {geoState==="fuera" && geoInfo && (
          <div style={{paddingTop:16}}>
            <div className="geo-ring err" style={{marginBottom:20}}>
              <div style={{fontSize:34}}>📍</div>
              <div style={{fontSize:11,fontWeight:700,color:"var(--red)"}}>Fuera del aula</div>
            </div>
            <div className="card">
              <div className="card-body">
                {[{k:"Tu distancia",v:`${geoInfo.dist} m`},{k:"Radio permitido",v:`${geoInfo.radio} m`},{k:"Te faltan",v:`${geoInfo.dist-geoInfo.radio} m`}].map(r=>(
                  <div key={r.k} className="info-row"><span className="info-key">{r.k}</span><span className="info-val" style={{color:r.k==="Tu distancia"?"var(--red)":r.k==="Radio permitido"?"var(--green)":undefined}}>{r.v}</span></div>
                ))}
              </div>
            </div>
            <button className="btn btn-ghost btn-full" style={{marginTop:10}} onClick={()=>{ setGeoState("requesting"); iniciarGeo(matActiva); }}>🔄 Reintentar</button>
          </div>
        )}

        {/* Confirmado */}
        {geoState==="confirmado" && (
          <div style={{textAlign:"center",paddingTop:24}}>
            <div className="success-circle">🎓</div>
            <div style={{fontSize:20,fontWeight:900,color:"var(--green)",marginBottom:6}}>¡Asistencia registrada!</div>
            <div style={{fontSize:12,color:"var(--text2)",marginBottom:20}}>Tu presencia fue confirmada · {horaNow()}</div>
            <button className="btn btn-ghost btn-full" onClick={volver}>← Volver a mis materias</button>
          </div>
        )}

        {(geoState==="denegado"||geoState==="error") && (
          <div style={{paddingTop:16}}>
            <div style={{background:"rgba(239,68,68,.08)",border:"1px solid rgba(239,68,68,.3)",borderRadius:"14px",padding:20,textAlign:"center",marginBottom:16}}>
              <div style={{fontSize:36,marginBottom:12}}>{geoState==="denegado"?"🚫":"⚠️"}</div>
              <div style={{fontSize:14,fontWeight:800,color:"var(--red)"}}>Sin acceso a ubicación</div>
              <div style={{fontSize:12,color:"var(--text2)",marginTop:6}}>{geoState==="denegado"?"Habilitá la ubicación en tu navegador":"No se pudo obtener tu GPS"}</div>
            </div>
            <button className="btn btn-ghost btn-full" onClick={volver}>← Volver</button>
          </div>
        )}

      </div>
      <Toast toasts={toasts}/>
    </div>
  );

  // LISTA MATERIAS + HISTORIAL
  return (
    <div className="screen">
      <style>{CSS}</style>
      <div className="header">
        <div className="header-back" onClick={onBack}>←</div>
        <div style={{flex:1}}>
          <div className="header-title">Mis materias</div>
          <div className="header-sub">{alumno.nombre} · {alumno.legajo}</div>
        </div>
        <div className="av" style={{width:32,height:32,background:avColor(alumno.id),fontSize:11}}>{initials(alumno.nombre)}</div>
      </div>

      {/* Tabs */}
      <div style={{display:"flex",borderBottom:"1px solid var(--border)",background:"var(--s1)"}}>
        {[{id:"hoy",l:"Hoy"},{id:"historial",l:"Historial"}].map(t=>(
          <div key={t.id} onClick={()=>setTab(t.id)}
            style={{flex:1,padding:"10px",textAlign:"center",fontSize:12,fontWeight:700,cursor:"pointer",borderBottom:`2px solid ${tab===t.id?"var(--blue2)":"transparent"}`,color:tab===t.id?"var(--blue2)":"var(--text2)"}}>
            {t.l}
          </div>
        ))}
      </div>

      <div className="scrollable pad pad-b">
        {tab==="hoy" && (
          <>
            <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:14}}>
              <div className="info-chip">📅 {dia}</div>
              <div className="info-chip">🕐 {horaNow()}</div>
            </div>
            {misM.length===0 && <div className="empty-state"><div className="empty-ico">📚</div><p>No tenés materias asignadas</p></div>}
            {misM.map(m=>{
              const est=estadoM(m);
              const yaReg=registros[clave(m.id)];
              return (
                <div key={m.id} className="card" style={{borderLeft:`3px solid ${est==="activa"?m.color:est==="ya"?"var(--blue2)":"var(--border)"}`}}
                  onClick={()=>{ if(est==="activa"){ setMatActiva(m); setGeoState("idle"); } else if(est==="ya") addToast("Ya registraste asistencia hoy en esta materia","info"); else addToast(est==="fuera_hora"?"Fuera del horario (±15min)":"Esta materia no tiene clase hoy","warn"); }}>
                  <div style={{padding:"13px 14px"}}>
                    <div style={{display:"flex",alignItems:"flex-start",gap:10}}>
                      <div style={{flex:1}}>
                        <div style={{fontSize:14,fontWeight:800,marginBottom:2}}>{m.nombre}</div>
                        <div style={{fontSize:11,color:"var(--text2)",marginBottom:8}}>{m.docente}</div>
                        <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
                          <span className="info-chip" style={{fontSize:9}}>🏛️ {m.aula}</span>
                          <span className="info-chip" style={{fontSize:9}}>🕐 {m.inicio}–{m.fin}</span>
                          <span className="info-chip" style={{fontSize:9}}>📅 {m.dias.slice(0,2).join(" / ")}</span>
                        </div>
                      </div>
                      <div>
                        {est==="ya"?<span className="chip chip-P">✓ Listo</span>
                         :est==="activa"?<span className="chip chip-P" style={{background:"rgba(59,130,246,.12)",color:"var(--blue2)",borderColor:"rgba(59,130,246,.3)"}}>● Marcar</span>
                         :<span className="chip" style={{background:"var(--s2)",color:"var(--text3)",border:"1px solid var(--border)"}}>{est==="fuera_hora"?"Sin horario":"Sin clase"}</span>}
                      </div>
                    </div>
                    {yaReg && <div style={{marginTop:9,padding:"7px 10px",background:"rgba(59,130,246,.07)",borderRadius:8,border:"1px solid rgba(59,130,246,.15)",fontSize:10,color:"var(--text2)"}}>
                      Registrado a las <b style={{fontFamily:"var(--mono)"}}>{yaReg.hora}</b> · vía {yaReg.metodo}
                    </div>}
                  </div>
                </div>
              );
            })}
            <button className="btn btn-ghost btn-full" style={{marginTop:4}} onClick={()=>setAlumno(null)}>Cerrar sesión</button>
          </>
        )}

        {tab==="historial" && (
          <>
            {/* Resumen por materia */}
            {misM.map(m=>{
              let cl=0,pr=0;
              Object.entries(registros).forEach(([k,v])=>{ if(!k.startsWith(`${m.id}_`)) return; cl++; if((v[alumno.id]||v.alumnoId===alumno.id)) pr++; });
              const p=pct(pr,cl);
              return (
                <div key={m.id} className="card" style={{borderLeft:`3px solid ${m.color}`}}>
                  <div style={{padding:"12px 14px",display:"flex",alignItems:"center",gap:12}}>
                    <Ring pct={p} color={colorPct(p)} size={60}/>
                    <div style={{flex:1}}>
                      <div style={{fontSize:13,fontWeight:800}}>{m.nombre}</div>
                      <div style={{fontSize:10,color:"var(--text2)",marginBottom:6}}>{cl} clases · {pr} presente</div>
                      <PctBar p={p}/>
                      <div style={{marginTop:5}}>
                        <span className={`status-badge sb-${statusPct(p)}`}>{statusLabel(p)}</span>
                        {p<UMBRAL_REGULAR && cl>0 && <span style={{fontSize:10,color:"var(--orange)",marginLeft:8}}>
                          Necesitás {Math.max(0,Math.ceil(cl*0.75)-pr)} clases más
                        </span>}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
            <div className="divider"/>
            <div className="section-label">Últimos registros</div>
            {historial.length===0 && <div className="empty-state"><div className="empty-ico">📋</div><p>Sin registros aún</p></div>}
            {historial.map((r,i)=>(
              <div key={i} className="list-row" style={{cursor:"default"}}>
                <div style={{width:36,height:36,borderRadius:9,background:`${r.materia.color}22`,border:`1px solid ${r.materia.color}44`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,fontWeight:800,color:r.materia.color}}>{r.materia.codigo}</div>
                <div className="list-info">
                  <div className="list-name" style={{fontSize:12}}>{r.materia.nombre}</div>
                  <div className="list-sub">{r.fecha} · {r.reg?.hora||"—"}</div>
                </div>
                <span className="chip chip-P">✓ P</span>
              </div>
            ))}
          </>
        )}
      </div>
      <Toast toasts={toasts}/>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// PANTALLA: DOCENTE (tabs: live | código | materias | alumnos | reportes | notif)
// ═══════════════════════════════════════════════════════════════════
function DocenteScreen({onBack, materias, setMaterias, alumnos, setAlumnos, registros, setRegistros}){
  const [tab,setTab]=useState("live");
  const [matSel,setMatSel]=useState(materias[0]?.id||null);
  const [alumnoModal,setAlumnoModal]=useState(null);
  const [codigoActivo,setCodigoActivo]=useState(null); // {code, ts, matId, segundosLeft}
  const [toasts,addToast]=useToast();
  const [confirm,setConfirm]=useState(null);
  const [notifs,setNotifs]=usePersist("unlar_notifs",[]);
  const [tickSec,setTickSec]=useState(0);
  const timerRef=useRef(null);

  const HOY=hoy(), DIA=diaNow();

  useEffect(()=>{
    const t=setInterval(()=>setTickSec(x=>x+1),1000);
    return ()=>clearInterval(t);
  },[]);

  // Genera notificaciones automáticas de alumnos en riesgo
  useEffect(()=>{
    const nuevas=[];
    alumnos.forEach(a=>{
      a.materias.forEach(mId=>{
        const m=materias.find(x=>x.id===mId); if(!m) return;
        let cl=0,pr=0;
        Object.entries(registros).forEach(([k,v])=>{ if(!k.startsWith(`${mId}_`)||k.startsWith("__")) return; cl++; if(v[a.id]||v.alumnoId===a.id) pr++; });
        const p=pct(pr,cl);
        if(cl>=4 && p<UMBRAL_REGULAR && p>=UMBRAL_RIESGO){
          const key=`risk_${a.id}_${mId}`;
          if(!notifs.find(n=>n.key===key)){
            nuevas.push({id:Date.now()+Math.random(),key,tipo:"warn",titulo:`⚠️ ${a.nombre.split(",")[0]} en riesgo`,msg:`${p}% en ${m.nombre} — necesita regularizar`,ts:new Date().toLocaleTimeString("es-AR",{hour:"2-digit",minute:"2-digit"}),leida:false});
          }
        }
      });
    });
    if(nuevas.length>0) setNotifs(p=>[...nuevas,...p].slice(0,50));
  },[registros]);

  const mat=materias.find(m=>m.id===matSel);
  const alumnosM=mat?alumnos.filter(a=>a.materias.includes(mat.id)):[];
  const getR=(aId,mId)=>registros[`${HOY}_${mId}_${aId}`]||null;

  const statsHoy=(()=>{ const t=alumnosM.length, p=alumnosM.filter(a=>getR(a.id,matSel)).length; return {t,p,a:t-p,pct:pct(p,t)}; })();
  const global=(()=>{ let t=0,p=0; materias.forEach(m=>alumnos.filter(a=>a.materias.includes(m.id)).forEach(a=>{ t++; if(getR(a.id,m.id)) p++; })); return {t,p,pct:pct(p,t)}; })();
  const clasesActivas=materias.filter(m=>m.dias.includes(DIA)&&enHorario(m.inicio,m.fin)).length;
  const enRiesgo=alumnos.filter(a=>{ let s=[]; a.materias.forEach(mId=>{ let cl=0,pr=0; Object.entries(registros).forEach(([k,v])=>{ if(!k.startsWith(`${mId}_`)||k.startsWith("__")) return; cl++; if(v[a.id]||v.alumnoId===a.id) pr++; }); if(cl>0) s.push(pct(pr,cl)); }); const avg=s.length?Math.round(s.reduce((a,b)=>a+b,0)/s.length):100; return avg<UMBRAL_REGULAR; }).length;

  // Tendencia 7 días
  const tendencia=(()=>{
    const days=[]; for(let d=6;d>=0;d--){ const f=new Date(); f.setDate(f.getDate()-d); const fs=f.toISOString().split("T")[0]; let t=0,p=0; materias.forEach(m=>{ const k=`${m.id}_${fs}`; if(!registros[k]) return; alumnos.filter(a=>a.materias.includes(m.id)).forEach(a=>{ t++; if(registros[k]?.[a.id]) p++; }); }); days.push({d:DIAS_SHORT[f.getDay()],pct:pct(p,t),hay:t>0}); }
    return days;
  })();
  const maxT=Math.max(...tendencia.map(x=>x.pct),1);

  // ── CÓDIGO DE CLASE ──
  const generarCodigo=(mId)=>{
    const code=genCodigo();
    const entry={code,ts:Date.now(),matId:mId};
    setRegistros(prev=>({...prev,[`__codigo__${mId}`]:entry}));
    setCodigoActivo({...entry,segundosLeft:900});
    addToast(`Código ${code} generado para ${materias.find(m=>m.id===mId)?.codigo}`,"info");
  };

  // Countdown código
  useEffect(()=>{
    if(!codigoActivo) return;
    const elapsed=Math.floor((Date.now()-codigoActivo.ts)/1000);
    const left=900-elapsed;
    if(left<=0){ setCodigoActivo(null); addToast("Código expirado","warn"); return; }
    setCodigoActivo(prev=>prev?{...prev,segundosLeft:left}:null);
  },[tickSec]);

  const revocarCodigo=(mId)=>{ setRegistros(prev=>{ const n={...prev}; delete n[`__codigo__${mId}`]; return n; }); setCodigoActivo(null); addToast("Código revocado","info"); };

  const marcarManual=(alumnoId,mId,estado)=>{
    setRegistros(prev=>({...prev,[`${HOY}_${mId}_${alumnoId}`]:{alumnoId,materiaId:mId,fecha:HOY,hora:horaNow(),estado,metodo:"manual"}}));
    addToast(`Marcado ${estado==="P"?"presente":"ausente"} manualmente`,"ok");
  };

  const TABS=[
    {id:"live",ico:"🟢",lbl:"En vivo"},
    {id:"codigo",ico:"🔢",lbl:"Código"},
    {id:"alumnos",ico:"👥",lbl:"Alumnos"},
    {id:"reportes",ico:"📊",lbl:"Reportes"},
    {id:"notif",ico:"🔔",lbl:"Alertas",badge:notifs.filter(n=>!n.leida).length},
  ];

  return (
    <div className="screen">
      <style>{CSS}</style>

      {/* HEADER */}
      <div className="header">
        <div className="header-logo">U</div>
        <div style={{flex:1}}>
          <div className="header-title">Panel Docente</div>
          <div className="header-sub">{DIA} · {horaNow()}{clasesActivas>0?" · "+clasesActivas+" clase(s) activa(s)":""}</div>
        </div>
        <div style={{display:"flex",gap:6}}>
          {clasesActivas>0&&<div className="live-badge"><div className="live-dot"/>Live</div>}
          <div className="header-back" onClick={onBack}>←</div>
        </div>
      </div>

      <div className="scrollable pad pad-b">

        {/* ═══ EN VIVO ═══ */}
        {tab==="live" && (
          <>
            {/* KPIs */}
            <div className="kpi-grid">
              <div className="kpi bl"><div className="kpi-lbl">Presentes hoy</div><div className="kpi-val">{global.p}<span className="kpi-unit">/{global.t}</span></div><div className="kpi-ico">📋</div><div className="kpi-sub">{global.pct}% del padrón</div></div>
              <div className="kpi gr"><div className="kpi-lbl">% Global</div><div className="kpi-val">{global.pct}<span className="kpi-unit">%</span></div><div className="kpi-ico">✅</div></div>
              <div className="kpi rd"><div className="kpi-lbl">En riesgo</div><div className="kpi-val">{enRiesgo}</div><div className="kpi-ico">⚠️</div><div className="kpi-sub">{'<'}75% asistencia</div></div>
              <div className="kpi or"><div className="kpi-lbl">Clases activas</div><div className="kpi-val">{clasesActivas}</div><div className="kpi-ico">🏛️</div></div>
            </div>

            {/* Mini chart tendencia */}
            <div className="card">
              <div className="card-h"><div className="card-title">📈 Tendencia semanal</div></div>
              <div className="card-body">
                <div className="mini-chart">
                  {tendencia.map((d,i)=>(
                    <div key={i} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center"}}>
                      <div className="mini-bar" style={{height:`${d.hay?(d.pct/maxT)*48:4}px`,background:d.hay?(d.pct>=UMBRAL_REGULAR?"var(--green)":d.pct>=UMBRAL_RIESGO?"var(--orange)":"var(--red)"):"var(--s3)"}}/>
                      <div className="mini-day">{d.d}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Selector materia */}
            <div className="pill-scroll" style={{marginBottom:10}}>
              {materias.map(m=>(
                <div key={m.id} className={`pill ${matSel===m.id?"sel":""}`} onClick={()=>setMatSel(m.id)}>
                  <span className="pill-dot" style={{background:m.color}}/>
                  {m.codigo}
                </div>
              ))}
            </div>

            {mat && (
              <div className="card">
                <div style={{padding:"13px 14px",borderBottom:"1px solid var(--border)",display:"flex",gap:12,alignItems:"center"}}>
                  <div style={{flex:1}}>
                    <div style={{fontSize:14,fontWeight:800,marginBottom:2}}>{mat.nombre}</div>
                    <div style={{fontSize:10,color:"var(--text2)",marginBottom:7}}>{mat.docente} · {mat.aula}</div>
                    <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
                      <span className="info-chip" style={{fontSize:9}}>🕐 {mat.inicio}–{mat.fin}</span>
                      {mat.dias.includes(DIA)&&enHorario(mat.inicio,mat.fin)&&<div className="live-badge" style={{fontSize:9}}><div className="live-dot"/>En curso</div>}
                    </div>
                  </div>
                  <Ring pct={statsHoy.pct} color={colorPct(statsHoy.pct)} size={62}/>
                </div>

                {/* Stat strip */}
                <div className="stat-strip">
                  {[{v:statsHoy.p,l:"Presentes",c:"var(--green)"},{v:statsHoy.a,l:"Ausentes",c:"var(--red)"},{v:statsHoy.t,l:"Total",c:"var(--text)"},{v:`${statsHoy.pct}%`,l:"Asistencia",c:colorPct(statsHoy.pct)}].map(s=>(
                    <div key={s.l} className="stat-cell"><div className="stat-val" style={{color:s.c,fontSize:s.l==="Asistencia"?14:18}}>{s.v}</div><div className="stat-lbl">{s.l}</div></div>
                  ))}
                </div>

                {/* Lista alumnos */}
                <div style={{paddingBottom:4}}>
                  <div style={{padding:"8px 14px 4px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                    <span className="section-label" style={{marginBottom:0}}>Alumnos ({alumnosM.length})</span>
                    <div style={{display:"flex",gap:6}}>
                      <button className="btn btn-success btn-sm" onClick={()=>{ alumnosM.forEach(a=>marcarManual(a.id,matSel,"P")); }}>✓ Todos</button>
                      <button className="btn btn-danger btn-sm" onClick={()=>{ alumnosM.forEach(a=>marcarManual(a.id,matSel,"A")); }}>✗ Ninguno</button>
                    </div>
                  </div>
                  {alumnosM.map(a=>{
                    const reg=getR(a.id,matSel);
                    return (
                      <div key={a.id} className="list-row" onClick={()=>setAlumnoModal({a,mat})}>
                        <div className="av" style={{width:38,height:38,background:reg?avColor(a.id):"var(--s3)",fontSize:12,border:reg?`2px solid ${avColor(a.id)}44`:"2px solid var(--border)"}}>
                          {initials(a.nombre)}
                        </div>
                        <div className="list-info">
                          <div className="list-name">{a.nombre}</div>
                          <div className="list-sub">{a.legajo}{reg&&` · ${reg.hora} · ${reg.distancia?reg.distancia+"m":reg.metodo}`}</div>
                        </div>
                        <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:5}}>
                          {reg?<span className="chip chip-P">✓ P</span>:<span className="chip chip-A">✗ A</span>}
                          {reg&&<span style={{fontSize:8,color:"var(--text3)",fontFamily:"var(--mono)"}}>{reg.metodo==="geo"?"📍":"🔢"}</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}

        {/* ═══ CÓDIGO DE CLASE ═══ */}
        {tab==="codigo" && (
          <>
            <div className="section-label">Generá un código de 6 dígitos para que los alumnos marquen asistencia</div>
            {codigoActivo && (
              <div className="card" style={{borderTop:`3px solid var(--blue2)`,marginBottom:14}}>
                <div className="card-body" style={{textAlign:"center"}}>
                  <div style={{fontSize:11,fontWeight:700,color:"var(--text2)",marginBottom:4}}>CÓDIGO ACTIVO · {materias.find(m=>m.id===codigoActivo.matId)?.nombre}</div>
                  <div className="codigo-display">{codigoActivo.code}</div>
                  <div className="codigo-timer">
                    <div className="codigo-bar"><div className="codigo-fill" style={{width:`${(codigoActivo.segundosLeft/900)*100}%`,background:codigoActivo.segundosLeft<180?"var(--red)":"var(--blue2)"}}/></div>
                    <span style={{fontFamily:"var(--mono)",fontSize:12,color:codigoActivo.segundosLeft<180?"var(--red)":"var(--text2)",fontWeight:700}}>
                      {Math.floor(codigoActivo.segundosLeft/60)}:{String(codigoActivo.segundosLeft%60).padStart(2,"0")}
                    </span>
                  </div>
                  <div style={{fontSize:11,color:"var(--text2)",marginBottom:14}}>Proyectá este código en el aula · expira en {Math.ceil(codigoActivo.segundosLeft/60)} min</div>
                  <button className="btn btn-danger btn-full" onClick={()=>revocarCodigo(codigoActivo.matId)}>Revocar código</button>
                </div>
              </div>
            )}

            {!codigoActivo && (
              <div className="section-label" style={{color:"var(--text3)"}}>Ningún código activo · seleccioná una materia</div>
            )}

            {materias.map(m=>{
              const codigoM=registros[`__codigo__${m.id}`];
              const activo=codigoM&&(Date.now()-codigoM.ts)<900000;
              const hayClase=m.dias.includes(DIA)&&enHorario(m.inicio,m.fin);
              return (
                <div key={m.id} className="card" style={{borderLeft:`3px solid ${m.color}`}}>
                  <div style={{padding:"12px 14px",display:"flex",alignItems:"center",gap:12}}>
                    <div style={{flex:1}}>
                      <div style={{fontSize:13,fontWeight:800}}>{m.nombre}</div>
                      <div style={{fontSize:10,color:"var(--text2)"}}>{m.aula} · {m.inicio}–{m.fin}</div>
                      {hayClase&&<div style={{marginTop:5}}><div className="live-badge" style={{fontSize:9}}><div className="live-dot"/>En curso ahora</div></div>}
                    </div>
                    {activo
                      ? <div style={{textAlign:"center"}}>
                          <div style={{fontFamily:"var(--mono)",fontSize:22,fontWeight:900,color:"var(--blue2)",letterSpacing:4}}>{codigoM.code}</div>
                          <div style={{fontSize:9,color:"var(--text2)"}}>activo</div>
                        </div>
                      : <button className="btn btn-primary btn-sm" onClick={()=>generarCodigo(m.id)}>🔢 Generar</button>
                    }
                  </div>
                </div>
              );
            })}
          </>
        )}

        {/* ═══ ALUMNOS ═══ */}
        {tab==="alumnos" && (
          <>
            <div className="section-label">Seguimiento individual — todos los alumnos</div>
            {alumnos.map(a=>{
              const misM2=materias.filter(m=>a.materias.includes(m.id));
              const regH=misM2.filter(m=>getR(a.id,m.id)).length;
              const pcts=misM2.map(m=>{ let cl=0,pr=0; Object.entries(registros).forEach(([k,v])=>{ if(!k.startsWith(`${m.id}_`)||k.startsWith("__")) return; cl++; if(v[a.id]||v.alumnoId===a.id) pr++; }); return pct(pr,cl); });
              const avg=pcts.length?Math.round(pcts.reduce((x,y)=>x+y,0)/pcts.length):0;
              return (
                <div key={a.id} className="list-row card" style={{marginBottom:8,borderRadius:"var(--radius)"}} onClick={()=>setAlumnoModal({a,allMats:true})}>
                  <div className="av" style={{width:42,height:42,background:avColor(a.id),fontSize:14}}>{initials(a.nombre)}</div>
                  <div className="list-info">
                    <div className="list-name">{a.nombre}</div>
                    <div className="list-sub" style={{marginBottom:5}}>{a.legajo}</div>
                    <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>
                      {misM2.map(m=>{ const r=getR(a.id,m.id); return <span key={m.id} className="mat-tag" style={{background:`${m.color}22`,color:m.color,border:`1px solid ${m.color}44`}}>{m.codigo}{r?" ✓":" ✗"}</span>; })}
                    </div>
                  </div>
                  <div style={{textAlign:"right",flexShrink:0}}>
                    <div style={{fontSize:14,fontWeight:900,fontFamily:"var(--mono)",color:colorPct(avg)}}>{avg}%</div>
                    <div style={{fontSize:9,color:"var(--text2)",marginTop:2}}>{regH}/{misM2.length} hoy</div>
                    <span className={`status-badge sb-${statusPct(avg)}`} style={{fontSize:8,marginTop:4,display:"inline-block"}}>{statusLabel(avg)}</span>
                  </div>
                </div>
              );
            })}
          </>
        )}

        {/* ═══ REPORTES ═══ */}
        {tab==="reportes" && (
          <>
            <div style={{display:"flex",gap:9,marginBottom:14}}>
              <button className="btn btn-primary" style={{flex:1}} onClick={()=>exportCSV(materias,alumnos,registros)}>📤 Exportar CSV</button>
            </div>

            <div className="section-label">Resumen por materia</div>
            {materias.map(m=>{
              const alumnosM2=alumnos.filter(a=>a.materias.includes(m.id));
              let P=0,A=0,T=0,J=0,clases=0;
              Object.entries(registros).forEach(([k,v])=>{ if(!k.startsWith(`${m.id}_`)||k.startsWith("__")) return; clases++; alumnosM2.forEach(a=>{ const e=v[a.id]; if(!e) A++; else P++; }); });
              const total=clases*alumnosM2.length||1;
              const p=pct(P,total);
              return (
                <div key={m.id} className="card" style={{borderLeft:`3px solid ${m.color}`,marginBottom:10}}>
                  <div style={{padding:"12px 14px"}}>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
                      <div>
                        <div style={{fontSize:13,fontWeight:800}}>{m.nombre}</div>
                        <div style={{fontSize:10,color:"var(--text2)"}}>{m.docente} · {clases} clases · {alumnosM2.length} alumnos</div>
                      </div>
                      <div style={{textAlign:"right"}}>
                        <div style={{fontFamily:"var(--mono)",fontSize:20,fontWeight:900,color:colorPct(p)}}>{p}%</div>
                      </div>
                    </div>
                    <PctBar p={p}/>
                    <div style={{display:"flex",gap:10,marginTop:10}}>
                      {[{l:"P",v:P,c:"var(--green)"},{l:"A",v:A,c:"var(--red)"},{l:"Clases",v:clases,c:"var(--text2)"}].map(s=>(
                        <div key={s.l} style={{fontSize:11,color:"var(--text2)"}}>
                          <span style={{fontWeight:800,color:s.c,fontFamily:"var(--mono)"}}>{s.v}</span> {s.l}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}

            <div className="section-label" style={{marginTop:4}}>Alumnos en riesgo de perder regularidad</div>
            {alumnos.map(a=>{
              const criticas=a.materias.map(mId=>{ const m=materias.find(x=>x.id===mId); let cl=0,pr=0; Object.entries(registros).forEach(([k,v])=>{ if(!k.startsWith(`${mId}_`)||k.startsWith("__")) return; cl++; if(v[a.id]||v.alumnoId===a.id) pr++; }); return {m,cl,pr,p:pct(pr,cl)}; }).filter(s=>s.p<UMBRAL_REGULAR&&s.cl>0);
              if(!criticas.length) return null;
              return (
                <div key={a.id} className="card" style={{marginBottom:9}}>
                  <div style={{padding:"12px 14px"}}>
                    <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:8}}>
                      <div className="av" style={{width:36,height:36,background:avColor(a.id),fontSize:12}}>{initials(a.nombre)}</div>
                      <div><div style={{fontSize:12,fontWeight:800}}>{a.nombre}</div><div style={{fontSize:10,color:"var(--text2)"}}>{a.legajo}</div></div>
                    </div>
                    <div style={{display:"flex",gap:7,flexWrap:"wrap"}}>
                      {criticas.map(({m,p,cl,pr})=>(
                        <div key={m?.id} style={{padding:"6px 10px",borderRadius:9,background:"rgba(239,68,68,.08)",border:"1px solid rgba(239,68,68,.2)",fontSize:11}}>
                          <span style={{fontWeight:800,color:"var(--red)"}}>{m?.codigo}</span>
                          <span style={{color:"var(--text2)",marginLeft:5}}>{p}% ({pr}/{cl})</span>
                          <span style={{color:"var(--orange)",marginLeft:5}}>faltan {Math.max(0,Math.ceil(cl*0.75)-pr)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            }).filter(Boolean)}
          </>
        )}

        {/* ═══ NOTIFICACIONES ═══ */}
        {tab==="notif" && (
          <>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
              <div className="section-label" style={{marginBottom:0}}>Centro de alertas</div>
              {notifs.length>0&&<button className="btn btn-ghost btn-sm" onClick={()=>setNotifs(p=>p.map(n=>({...n,leida:true})))}>Marcar leídas</button>}
            </div>
            {notifs.length===0&&<div className="empty-state"><div className="empty-ico">🔔</div><p>Sin alertas por ahora</p></div>}
            <div className="card">
              {notifs.slice(0,30).map(n=>(
                <div key={n.id} className="notif-row" style={{background:n.leida?"transparent":"rgba(59,130,246,.03)"}} onClick={()=>setNotifs(p=>p.map(x=>x.id===n.id?{...x,leida:true}:x))}>
                  <div className="notif-ico" style={{background:n.tipo==="warn"?"rgba(249,115,22,.12)":"rgba(59,130,246,.12)"}}>
                    {n.tipo==="warn"?"⚠️":"ℹ️"}
                  </div>
                  <div className="notif-body">
                    <div className="notif-title">{n.titulo}</div>
                    <div className="notif-msg">{n.msg}</div>
                    <div className="notif-time">{n.ts}</div>
                  </div>
                  {!n.leida&&<div className="notif-dot"/>}
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* BOTTOM NAV */}
      <div className="bottom-nav">
        {TABS.map(t=>(
          <div key={t.id} className={`bnav-tab ${tab===t.id?"active":""}`} onClick={()=>setTab(t.id)}>
            {t.badge>0&&<div className="bnav-badge">{t.badge}</div>}
            <div className="bnav-ico">{t.ico}</div>
            <div className="bnav-lbl">{t.lbl}</div>
          </div>
        ))}
      </div>

      {/* MODAL DETALLE ALUMNO */}
      {alumnoModal&&(
        <div className="modal-overlay" onClick={()=>setAlumnoModal(null)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <div className="modal-handle"/>
            <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:16}}>
              <div className="av" style={{width:46,height:46,background:avColor(alumnoModal.a.id),fontSize:16,borderRadius:12}}>{initials(alumnoModal.a.nombre)}</div>
              <div><div style={{fontWeight:900,fontSize:15}}>{alumnoModal.a.nombre}</div><div style={{fontSize:11,color:"var(--text2)",fontFamily:"var(--mono)"}}>{alumnoModal.a.legajo}</div></div>
            </div>

            {/* Si es desde live — materia específica */}
            {alumnoModal.mat&&!alumnoModal.allMats&&(()=>{
              const reg=getR(alumnoModal.a.id,alumnoModal.mat.id);
              return (<>
                <div className="section-label">{alumnoModal.mat.nombre}</div>
                <div style={{background:"var(--s2)",borderRadius:"10px",padding:"4px 0",marginBottom:14}}>
                  {[{k:"Estado",v:reg?"✅ Presente":"❌ Ausente",c:reg?"var(--green)":"var(--red)"},{k:"Hora",v:reg?.hora||"—"},{k:"Distancia",v:reg?.distancia?`${reg.distancia} m`:"—"},{k:"Método",v:reg?.metodo||"—"}].map(r=>(
                    <div key={r.k} className="info-row" style={{padding:"10px 14px"}}><span className="info-key">{r.k}</span><span className="info-val" style={{color:r.c}}>{r.v}</span></div>
                  ))}
                </div>
                <div style={{display:"flex",gap:9}}>
                  <button className="btn btn-success btn-full" onClick={()=>{ marcarManual(alumnoModal.a.id,alumnoModal.mat.id,"P"); setAlumnoModal(null); }}>✓ Marcar Presente</button>
                  <button className="btn btn-danger btn-full" onClick={()=>{ marcarManual(alumnoModal.a.id,alumnoModal.mat.id,"A"); setAlumnoModal(null); }}>✗ Marcar Ausente</button>
                </div>
              </>);
            })()}

            {/* Todas las materias */}
            {alumnoModal.allMats&&materias.filter(m=>alumnoModal.a.materias.includes(m.id)).map(m=>{
              let cl=0,pr=0; Object.entries(registros).forEach(([k,v])=>{ if(!k.startsWith(`${m.id}_`)||k.startsWith("__")) return; cl++; if(v[alumnoModal.a.id]||v.alumnoId===alumnoModal.a.id) pr++; });
              const p=pct(pr,cl);
              const reg=getR(alumnoModal.a.id,m.id);
              return (
                <div key={m.id} style={{marginBottom:10,background:"var(--s2)",border:"1px solid var(--border)",borderRadius:"10px",padding:12,borderLeft:`3px solid ${m.color}`}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:7}}>
                    <div><div style={{fontWeight:800,fontSize:13}}>{m.nombre}</div><div style={{fontSize:10,color:"var(--text2)"}}>{cl} clases · {pr} presentes</div></div>
                    {reg?<span className="chip chip-P">✓ Hoy</span>:<span className="chip chip-A">✗ Hoy</span>}
                  </div>
                  <PctBar p={p}/>
                  <div style={{marginTop:5,display:"flex",alignItems:"center",gap:8}}>
                    <span className={`status-badge sb-${statusPct(p)}`}>{statusLabel(p)}</span>
                    {p<UMBRAL_REGULAR&&cl>0&&<span style={{fontSize:9,color:"var(--orange)"}}>Faltan {Math.max(0,Math.ceil(cl*0.75)-pr)} clases</span>}
                  </div>
                </div>
              );
            })}
            <button className="btn btn-ghost btn-full" style={{marginTop:12}} onClick={()=>setAlumnoModal(null)}>Cerrar</button>
          </div>
        </div>
      )}

      <Toast toasts={toasts}/>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// PANTALLA: GESTIÓN CRUD
// ═══════════════════════════════════════════════════════════════════
function GestionScreen({onBack, materias, setMaterias, alumnos, setAlumnos}){
  const [tab,setTab]=useState("materias");
  const [buscar,setBuscar]=useState("");
  const [modalMat,setModalMat]=useState(null);
  const [modalAlu,setModalAlu]=useState(null);
  const [confirm,setConfirm]=useState(null);
  const [toasts,addToast]=useToast();

  const MAT_VACIO={nombre:"",codigo:"",docente:"",aula:"",dias:[],inicio:"08:00",fin:"10:00",color:"#3B82F6",lat:"",lng:"",radio:80};
  const ALU_VACIO={nombre:"",legajo:"",dni:"",email:"",materias:[]};

  const guardarMat=(f)=>{
    if(!f.nombre.trim()||!f.codigo.trim()){ addToast("Completá nombre y código","err"); return; }
    if(!f.dias.length){ addToast("Seleccioná al menos un día","err"); return; }
    const obj={...f,lat:parseFloat(f.lat)||null,lng:parseFloat(f.lng)||null,radio:parseInt(f.radio)||80};
    if(modalMat.modo==="nuevo"){ setMaterias(p=>[...p,{...obj,id:Date.now()}]); addToast("Materia creada ✓","ok"); }
    else{ setMaterias(p=>p.map(m=>m.id===f.id?obj:m)); addToast("Materia actualizada ✓","ok"); }
    setModalMat(null);
  };

  const guardarAlu=(f)=>{
    if(!f.nombre.trim()||!f.legajo.trim()||!f.dni.trim()){ addToast("Completá nombre, legajo y DNI","err"); return; }
    if(modalAlu.modo==="nuevo"){ setAlumnos(p=>[...p,{...f,id:Date.now()}]); addToast("Alumno agregado ✓","ok"); }
    else{ setAlumnos(p=>p.map(a=>a.id===f.id?f:a)); addToast("Alumno actualizado ✓","ok"); }
    setModalAlu(null);
  };

  const elimMat=(m)=>setConfirm({msg:`¿Eliminar "${m.nombre}"? Se quitará de todos los alumnos.`,onOk:()=>{ setMaterias(p=>p.filter(x=>x.id!==m.id)); setAlumnos(p=>p.map(a=>({...a,materias:a.materias.filter(id=>id!==m.id)}))); addToast("Eliminada","ok"); setConfirm(null); }});
  const elimAlu=(a)=>setConfirm({msg:`¿Eliminar a "${a.nombre}"?`,onOk:()=>{ setAlumnos(p=>p.filter(x=>x.id!==a.id)); addToast("Eliminado","ok"); setConfirm(null); }});

  const matF=materias.filter(m=>m.nombre.toLowerCase().includes(buscar.toLowerCase())||m.codigo.toLowerCase().includes(buscar.toLowerCase()));
  const aluF=alumnos.filter(a=>a.nombre.toLowerCase().includes(buscar.toLowerCase())||a.legajo.includes(buscar)||a.dni.includes(buscar));

  return (
    <div className="screen">
      <style>{CSS}</style>
      <div className="header">
        <div className="header-back" onClick={onBack}>←</div>
        <div style={{flex:1}}><div className="header-title">Gestión</div><div className="header-sub">Materias · Alumnos · UNLaR</div></div>
      </div>

      {/* Búsqueda */}
      <div style={{padding:"10px 14px 0",background:"var(--bg)"}}>
        <div className="search-wrap" style={{marginBottom:0}}>
          <span className="search-ico">🔍</span>
          <input className="search-input" placeholder={tab==="materias"?"Buscar materia...":"Buscar alumno..."} value={buscar} onChange={e=>setBuscar(e.target.value)}/>
        </div>
      </div>

      <div className="scrollable pad pad-b" style={{paddingTop:12}}>

        {tab==="materias"&&(
          <>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
              <span className="section-label" style={{marginBottom:0}}>{matF.length} materia(s)</span>
              <button className="btn btn-primary btn-sm" onClick={()=>setModalMat({modo:"nuevo",data:{...MAT_VACIO}})}>+ Nueva</button>
            </div>
            {matF.map(m=>(
              <div key={m.id} className="card" style={{borderLeft:`3px solid ${m.color}`}}>
                <div style={{padding:"12px 14px",display:"flex",gap:10}}>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{display:"flex",alignItems:"center",gap:7,marginBottom:3}}>
                      <span style={{fontWeight:800,fontSize:13}}>{m.nombre}</span>
                      <span style={{fontFamily:"var(--mono)",fontSize:9,background:"var(--s2)",border:"1px solid var(--border)",borderRadius:4,padding:"1px 5px",color:"var(--text2)"}}>{m.codigo}</span>
                    </div>
                    <div style={{fontSize:10,color:"var(--text2)",marginBottom:6}}>👤 {m.docente}</div>
                    <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>
                      <span className="info-chip" style={{fontSize:9}}>🏛️ {m.aula}</span>
                      <span className="info-chip" style={{fontSize:9}}>🕐 {m.inicio}–{m.fin}</span>
                      <span className="info-chip" style={{fontSize:9}}>📅 {m.dias.slice(0,2).join("/")}...</span>
                    </div>
                    <div style={{fontSize:9,color:"var(--text3)",marginTop:5}}>
                      📍 {m.lat?`${m.lat?.toFixed(4)}, ${m.lng?.toFixed(4)} · radio ${m.radio}m`:"Sin coordenadas"} · {alumnos.filter(a=>a.materias.includes(m.id)).length} alumnos
                    </div>
                  </div>
                  <div style={{display:"flex",flexDirection:"column",gap:6}}>
                    <button className="btn btn-ghost btn-sm" onClick={()=>setModalMat({modo:"editar",data:{...m,lat:m.lat||"",lng:m.lng||""}})}>✏️</button>
                    <button className="btn btn-danger btn-sm" onClick={()=>elimMat(m)}>🗑</button>
                  </div>
                </div>
              </div>
            ))}
            {!matF.length&&<div className="empty-state"><div className="empty-ico">📚</div><p>Sin materias{buscar?" encontradas":""}</p></div>}
          </>
        )}

        {tab==="alumnos"&&(
          <>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
              <span className="section-label" style={{marginBottom:0}}>{aluF.length} alumno(s)</span>
              <button className="btn btn-primary btn-sm" onClick={()=>setModalAlu({modo:"nuevo",data:{...ALU_VACIO}})}>+ Nuevo</button>
            </div>
            <div className="card">
              {aluF.map(a=>{
                const misM=materias.filter(m=>a.materias.includes(m.id));
                return (
                  <div key={a.id} className="list-row">
                    <div className="av" style={{width:40,height:40,background:avColor(a.id),fontSize:13}}>{initials(a.nombre)}</div>
                    <div className="list-info">
                      <div className="list-name">{a.nombre}</div>
                      <div className="list-sub">{a.legajo} · {a.dni}</div>
                      <div style={{display:"flex",gap:4,marginTop:5,flexWrap:"wrap"}}>
                        {misM.length===0?<span style={{fontSize:9,color:"var(--text3)"}}>Sin materias</span>:misM.map(m=><span key={m.id} className="mat-tag" style={{background:`${m.color}22`,color:m.color,border:`1px solid ${m.color}44`}}>{m.codigo}</span>)}
                      </div>
                    </div>
                    <div style={{display:"flex",flexDirection:"column",gap:6}}>
                      <button className="btn btn-ghost btn-sm" onClick={()=>setModalAlu({modo:"editar",data:{...a}})}>✏️</button>
                      <button className="btn btn-danger btn-sm" onClick={()=>elimAlu(a)}>🗑</button>
                    </div>
                  </div>
                );
              })}
              {!aluF.length&&<div className="empty-state"><div className="empty-ico">👥</div><p>Sin alumnos{buscar?" encontrados":""}</p></div>}
            </div>
          </>
        )}
      </div>

      {/* Bottom nav */}
      <div className="bottom-nav">
        {[{id:"materias",ico:"📚",lbl:"Materias"},{id:"alumnos",ico:"👥",lbl:"Alumnos"}].map(t=>(
          <div key={t.id} className={`bnav-tab ${tab===t.id?"active":""}`} onClick={()=>{setTab(t.id);setBuscar("");}}>
            <div className="bnav-ico">{t.ico}</div><div className="bnav-lbl">{t.lbl}</div>
          </div>
        ))}
      </div>

      {/* MODAL MATERIA */}
      {modalMat&&<ModalMateria modo={modalMat.modo} data={modalMat.data} onGuardar={guardarMat} onClose={()=>setModalMat(null)}/>}
      {/* MODAL ALUMNO */}
      {modalAlu&&<ModalAlumno modo={modalAlu.modo} data={modalAlu.data} materias={materias} onGuardar={guardarAlu} onClose={()=>setModalAlu(null)}/>}
      {confirm&&<Confirm msg={confirm.msg} onOk={confirm.onOk} onCancel={()=>setConfirm(null)}/>}
      <Toast toasts={toasts}/>
    </div>
  );
}

// ── MODAL MATERIA ────────────────────────────────────────────────────
function ModalMateria({modo,data,onGuardar,onClose}){
  const [f,setF]=useState({...data});
  const s=(k,v)=>setF(p=>({...p,[k]:v}));
  const tDia=d=>setF(p=>({...p,dias:p.dias.includes(d)?p.dias.filter(x=>x!==d):[...p.dias,d]}));
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e=>e.stopPropagation()} style={{maxHeight:"92vh"}}>
        <div className="modal-handle"/>
        <div className="modal-title">{modo==="nuevo"?"➕ Nueva materia":"✏️ Editar materia"}</div>
        <label className="form-label">Nombre *</label>
        <input className="form-input" placeholder="Análisis Matemático I" value={f.nombre} onChange={e=>s("nombre",e.target.value)}/>
        <div className="form-row">
          <div><label className="form-label">Código *</label><input className="form-input" placeholder="AM1" value={f.codigo} onChange={e=>s("codigo",e.target.value.toUpperCase())}/></div>
          <div><label className="form-label">Aula</label><input className="form-input" placeholder="A-101" value={f.aula} onChange={e=>s("aula",e.target.value)}/></div>
        </div>
        <label className="form-label">Docente</label>
        <input className="form-input" placeholder="Dr. Apellido" value={f.docente} onChange={e=>s("docente",e.target.value)}/>
        <div className="form-row">
          <div><label className="form-label">Inicio</label><input type="time" className="form-input" value={f.inicio} onChange={e=>s("inicio",e.target.value)}/></div>
          <div><label className="form-label">Fin</label><input type="time" className="form-input" value={f.fin} onChange={e=>s("fin",e.target.value)}/></div>
        </div>
        <label className="form-label">Días *</label>
        <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:12}}>
          {DIAS.map(d=><button key={d} onClick={()=>tDia(d)} style={{padding:"7px 10px",borderRadius:20,fontSize:11,fontWeight:700,cursor:"pointer",fontFamily:"var(--font)",background:f.dias.includes(d)?"var(--blue)":"var(--s2)",border:f.dias.includes(d)?"1px solid var(--blue2)":"1px solid var(--border2)",color:f.dias.includes(d)?"#fff":"var(--text2)"}}>{d.slice(0,3)}</button>)}
        </div>
        <label className="form-label">Color</label>
        <div className="color-picker">{COLORES_PRESET.map(c=><div key={c} className={`color-swatch ${f.color===c?"sel":""}`} style={{background:c}} onClick={()=>s("color",c)}/>)}</div>
        <div style={{background:"var(--s2)",border:"1px solid var(--border)",borderRadius:"10px",padding:12,marginBottom:12}}>
          <div className="section-label" style={{marginBottom:9}}>📍 Geolocalización del aula</div>
          <div className="form-row-3">
            <div><label className="form-label" style={{fontSize:9}}>Latitud</label><input className="form-input" style={{marginBottom:0,fontSize:12}} placeholder="-29.4132" value={f.lat} onChange={e=>s("lat",e.target.value)}/></div>
            <div><label className="form-label" style={{fontSize:9}}>Longitud</label><input className="form-input" style={{marginBottom:0,fontSize:12}} placeholder="-66.8547" value={f.lng} onChange={e=>s("lng",e.target.value)}/></div>
            <div><label className="form-label" style={{fontSize:9}}>Radio (m)</label><input className="form-input" style={{marginBottom:0,fontSize:12}} type="number" min="10" max="500" value={f.radio} onChange={e=>s("radio",e.target.value)}/></div>
          </div>
          <div style={{fontSize:9,color:"var(--text3)",marginTop:7}}>Google Maps → clic derecho → copiar coordenadas</div>
        </div>
        <div style={{display:"flex",gap:9}}>
          <button className="btn btn-ghost" style={{flex:1}} onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary" style={{flex:2}} onClick={()=>onGuardar(f)}>{modo==="nuevo"?"Crear materia":"Guardar"}</button>
        </div>
      </div>
    </div>
  );
}

// ── MODAL ALUMNO ────────────────────────────────────────────────────
function ModalAlumno({modo,data,materias,onGuardar,onClose}){
  const [f,setF]=useState({...data});
  const s=(k,v)=>setF(p=>({...p,[k]:v}));
  const tMat=id=>setF(p=>({...p,materias:p.materias.includes(id)?p.materias.filter(x=>x!==id):[...p.materias,id]}));
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e=>e.stopPropagation()}>
        <div className="modal-handle"/>
        <div className="modal-title">{modo==="nuevo"?"➕ Nuevo alumno":"✏️ Editar alumno"}</div>
        <label className="form-label">Apellido, Nombre *</label>
        <input className="form-input" placeholder="García, Juan" value={f.nombre} onChange={e=>s("nombre",e.target.value)}/>
        <div className="form-row">
          <div><label className="form-label">Legajo *</label><input className="form-input" placeholder="2024-0001" value={f.legajo} onChange={e=>s("legajo",e.target.value)}/></div>
          <div><label className="form-label">DNI *</label><input className="form-input" placeholder="44000000" value={f.dni} onChange={e=>s("dni",e.target.value)}/></div>
        </div>
        <label className="form-label">Email</label>
        <input className="form-input" type="email" placeholder="alumno@unlar.edu.ar" value={f.email||""} onChange={e=>s("email",e.target.value)}/>
        <label className="form-label">Materias inscripto</label>
        {!materias.length&&<div style={{fontSize:12,color:"var(--text3)",marginBottom:12}}>No hay materias. Creá una primero.</div>}
        <div style={{display:"flex",flexDirection:"column",gap:7,marginBottom:14}}>
          {materias.map(m=>{
            const sel=f.materias.includes(m.id);
            return <div key={m.id} onClick={()=>tMat(m.id)} style={{display:"flex",alignItems:"center",gap:11,padding:"10px 13px",borderRadius:"10px",cursor:"pointer",background:sel?`${m.color}12`:"var(--s2)",border:`1px solid ${sel?m.color+"55":"var(--border)"}`,borderLeft:`3px solid ${sel?m.color:"var(--border)"}`}}>
              <div style={{width:20,height:20,borderRadius:5,background:sel?m.color:"var(--s3)",border:`1px solid ${sel?m.color:"var(--border2)"}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,color:"#fff",flexShrink:0}}>{sel?"✓":""}</div>
              <div style={{flex:1}}><div style={{fontSize:12,fontWeight:700}}>{m.nombre}</div><div style={{fontSize:9,color:"var(--text2)"}}>{m.codigo} · {m.dias.slice(0,2).join(", ")} · {m.inicio}–{m.fin}</div></div>
            </div>;
          })}
        </div>
        <div style={{display:"flex",gap:9}}>
          <button className="btn btn-ghost" style={{flex:1}} onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary" style={{flex:2}} onClick={()=>onGuardar(f)}>{modo==="nuevo"?"Agregar":"Guardar"}</button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// ROOT
// ═══════════════════════════════════════════════════════════════════

export default function App(){
  const [pantalla,setPantalla]=useState("home");
  const [rolSel,setRolSel]=useState("alumno");
  const [pinOk,setPinOk]=useState(false);
  const [materias,setMaterias]=usePersist("unlar2_materias",MAT_INIT);
  const [alumnos,setAlumnos]=usePersist("unlar2_alumnos",ALU_INIT);
  const [registros,setRegistros]=usePersist("unlar2_registros",{});
  const [toasts,addToast]=useToast();

  const ir=(rol)=>{
    if(rol==="alumno"){ setPantalla("alumno"); return; }
    // docente y gestion requieren el mismo PIN
    setPantalla(rol==="gestion" ? "pin_gestion" : "pin");
  };

  if(pantalla==="home") return <><style>{CSS}</style><HomeScreen onSelect={ir} materias={materias} alumnos={alumnos}/><Toast toasts={toasts}/></>;
  if(pantalla==="pin") return <PinScreen titulo="Panel Docente" onOk={()=>setPantalla("docente")} onBack={()=>setPantalla("home")}/>;
  if(pantalla==="pin_gestion") return <PinScreen titulo="Gestión — Acceso restringido" onOk={()=>setPantalla("gestion")} onBack={()=>setPantalla("home")}/>;
  if(pantalla==="alumno") return <AlumnoScreen onBack={()=>setPantalla("home")} materias={materias} alumnos={alumnos} registros={registros} setRegistros={setRegistros}/>;
  if(pantalla==="docente") return <DocenteScreen onBack={()=>setPantalla("home")} materias={materias} setMaterias={setMaterias} alumnos={alumnos} setAlumnos={setAlumnos} registros={registros} setRegistros={setRegistros}/>;
  if(pantalla==="gestion") return <><style>{CSS}</style><GestionScreen onBack={()=>setPantalla("home")} materias={materias} setMaterias={setMaterias} alumnos={alumnos} setAlumnos={setAlumnos}/><Toast toasts={toasts}/></>;
  return null;
}

