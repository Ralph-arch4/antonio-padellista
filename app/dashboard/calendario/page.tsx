"use client";
import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Plus, X } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { showToast } from "@/components/Toast";

type Vista = "mensile" | "giornaliero";
interface Appt { id: string; clientName: string; date: string; time: string; durata: number; tipo: "lezione" | "partita" | "altro"; note?: string; }
const TIPI = { lezione: { label: "Lezione", color: "#C9E000" }, partita: { label: "Partita", color: "#DBEF3A" }, altro: { label: "Altro", color: "#9BAB00" } };
const GIORNI = ["Lun","Mar","Mer","Gio","Ven","Sab","Dom"];
const MESI = ["Gennaio","Febbraio","Marzo","Aprile","Maggio","Giugno","Luglio","Agosto","Settembre","Ottobre","Novembre","Dicembre"];
function uid() { return Math.random().toString(36).slice(2); }

export default function CalendarioPage() {
  const clients = useAppStore(s => s.clients);
  const [vista, setVista] = useState<Vista>("mensile");
  const [data, setData] = useState(new Date());
  const [appts, setAppts] = useState<Appt[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [selDate, setSelDate] = useState("");
  const [form, setForm] = useState({ clientName: "", time: "10:00", durata: 60, tipo: "lezione" as Appt["tipo"], note: "" });

  useEffect(() => { try { setAppts(JSON.parse(localStorage.getItem("ap_appts") ?? "[]")); } catch {} }, []);
  function save(list: Appt[]) { setAppts(list); localStorage.setItem("ap_appts", JSON.stringify(list)); }
  function add() {
    if (!form.clientName || !selDate) return;
    save([...appts, { id: uid(), ...form, date: selDate }]);
    setShowModal(false);
    setForm({ clientName: "", time: "10:00", durata: 60, tipo: "lezione", note: "" });
    showToast("Appuntamento aggiunto");
  }

  const year = data.getFullYear(), month = data.getMonth();
  const firstDow = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayStr = new Date().toISOString().slice(0, 10);
  const dateStr = (d: number) => `${year}-${String(month+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;

  return (
    <div className="p-4 pt-20 lg:pt-8 lg:p-8 fade-in">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <h1 className="text-2xl font-black" style={{ color:"var(--ivory)" }}>Calendario</h1>
        <div className="flex gap-2">
          {(["mensile","giornaliero"] as Vista[]).map(v => (
            <button key={v} onClick={() => setVista(v)} className="px-3 py-1.5 rounded-xl text-xs font-bold capitalize"
              style={{ background: vista===v ? "#C9E000" : "rgba(255,255,255,0.05)", color: vista===v ? "#080608" : "rgba(245,240,232,0.5)" }}>
              {v}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between mb-4">
        <button onClick={() => setData(d => { const n=new Date(d); n.setMonth(n.getMonth()-1); return n; })} className="p-2 rounded-xl" style={{ background:"rgba(255,255,255,0.06)" }}><ChevronLeft size={16} style={{ color:"var(--ivory)" }} /></button>
        <p className="font-bold" style={{ color:"var(--ivory)" }}>{MESI[month]} {year}</p>
        <button onClick={() => setData(d => { const n=new Date(d); n.setMonth(n.getMonth()+1); return n; })} className="p-2 rounded-xl" style={{ background:"rgba(255,255,255,0.06)" }}><ChevronRight size={16} style={{ color:"var(--ivory)" }} /></button>
      </div>

      {vista === "mensile" && (
        <div>
          <div className="grid grid-cols-7 mb-1">
            {GIORNI.map(g => <div key={g} className="text-center text-xs py-1 font-bold" style={{ color:"rgba(245,240,232,0.3)" }}>{g}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: firstDow }, (_,i) => <div key={"e"+i} />)}
            {Array.from({ length: daysInMonth }, (_,i) => {
              const d = i+1, ds = dateStr(d), dayAppts = appts.filter(a => a.date===ds);
              const isToday = ds===todayStr;
              return (
                <button key={d} onClick={() => { setSelDate(ds); setShowModal(true); }}
                  className="rounded-xl p-1.5 text-left min-h-[56px] transition-all hover:opacity-80"
                  style={{ background: isToday ? "rgba(201,224,0,0.12)" : "rgba(255,255,255,0.03)", border:`1px solid ${isToday ? "rgba(201,224,0,0.4)" : "rgba(255,255,255,0.06)"}` }}>
                  <p className="text-xs font-bold mb-0.5" style={{ color: isToday ? "#C9E000" : "rgba(245,240,232,0.55)" }}>{d}</p>
                  {dayAppts.slice(0,2).map(a => (
                    <div key={a.id} className="rounded px-1 mb-0.5 truncate" style={{ background:`${TIPI[a.tipo].color}22`, color:TIPI[a.tipo].color, fontSize:"0.58rem", fontWeight:700 }}>
                      {a.time} {a.clientName}
                    </div>
                  ))}
                  {dayAppts.length>2 && <div style={{ fontSize:"0.55rem", color:"rgba(245,240,232,0.3)" }}>+{dayAppts.length-2}</div>}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {vista === "giornaliero" && (
        <div className="space-y-2">
          {appts.sort((a,b) => (a.date+a.time)<(b.date+b.time)?-1:1).map(a => (
            <div key={a.id} className="flex items-center gap-3 p-3 rounded-xl group" style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.07)" }}>
              <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background:TIPI[a.tipo].color }} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold" style={{ color:"var(--ivory)" }}>{a.clientName}</p>
                <p className="text-xs" style={{ color:"rgba(245,240,232,0.4)" }}>{a.date} · {a.time} · {a.durata}min · {TIPI[a.tipo].label}</p>
                {a.note && <p className="text-xs mt-0.5" style={{ color:"rgba(245,240,232,0.3)" }}>{a.note}</p>}
              </div>
              <button onClick={() => save(appts.filter(x => x.id!==a.id))} className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg" style={{ background:"rgba(239,68,68,0.1)" }}>
                <X size={12} style={{ color:"rgba(239,68,68,0.7)" }} />
              </button>
            </div>
          ))}
          {appts.length===0 && <p className="text-center py-10 text-sm" style={{ color:"rgba(245,240,232,0.3)" }}>Nessun appuntamento.</p>}
        </div>
      )}

      <button onClick={() => { setSelDate(todayStr); setShowModal(true); }} className="fixed bottom-6 right-6 w-14 h-14 rounded-2xl flex items-center justify-center z-40 transition-all hover:opacity-90" style={{ background:"#C9E000", color:"#080608" }}>
        <Plus size={22} />
      </button>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4" onClick={() => setShowModal(false)}>
          <div className="absolute inset-0" style={{ background:"rgba(0,0,0,0.75)" }} />
          <div className="relative w-full max-w-md rounded-2xl p-6 fade-in" style={{ background:"#130E0E", border:"1px solid rgba(201,224,0,0.15)" }} onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <p className="font-black" style={{ color:"var(--ivory)" }}>{selDate}</p>
              <button onClick={() => setShowModal(false)} className="p-1.5 rounded-lg hover:bg-white/5"><X size={16} style={{ color:"rgba(245,240,232,0.5)" }} /></button>
            </div>
            <div className="space-y-3">
              <select value={form.clientName} onChange={e => setForm(f => ({...f, clientName:e.target.value}))} className="w-full px-3 py-2.5 rounded-xl text-sm outline-none" style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(201,224,0,0.2)", color:"var(--ivory)" }}>
                <option value="">Seleziona cliente...</option>
                {clients.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                <option value="Ospite">Ospite</option>
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input type="time" value={form.time} onChange={e => setForm(f => ({...f,time:e.target.value}))} className="px-3 py-2.5 rounded-xl text-sm outline-none" style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(201,224,0,0.2)", color:"var(--ivory)" }} />
                <select value={form.durata} onChange={e => setForm(f => ({...f,durata:Number(e.target.value)}))} className="px-3 py-2.5 rounded-xl text-sm outline-none" style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(201,224,0,0.2)", color:"var(--ivory)" }}>
                  {[30,45,60,90,120].map(d => <option key={d} value={d}>{d} min</option>)}
                </select>
              </div>
              <div className="flex gap-2">
                {(["lezione","partita","altro"] as const).map(t => (
                  <button key={t} onClick={() => setForm(f => ({...f,tipo:t}))} className="flex-1 py-2 rounded-xl text-xs font-bold capitalize"
                    style={{ background:form.tipo===t ? `${TIPI[t].color}22`:"rgba(255,255,255,0.04)", border:`1px solid ${form.tipo===t?TIPI[t].color:"rgba(255,255,255,0.07)"}`, color:form.tipo===t?TIPI[t].color:"rgba(245,240,232,0.4)" }}>
                    {TIPI[t].label}
                  </button>
                ))}
              </div>
              <textarea value={form.note} onChange={e => setForm(f => ({...f,note:e.target.value}))} placeholder="Note..." rows={2} className="w-full px-3 py-2.5 rounded-xl text-sm outline-none resize-none" style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(201,224,0,0.2)", color:"var(--ivory)" }} />
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl text-sm" style={{ border:"1px solid rgba(255,255,255,0.1)", color:"rgba(245,240,232,0.5)" }}>Annulla</button>
              <button onClick={add} disabled={!form.clientName} className="flex-1 py-2.5 rounded-xl text-sm font-bold disabled:opacity-30" style={{ background:"#C9E000", color:"#080608" }}>Aggiungi</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
