"use client";
import { useState } from "react";
import { Send, X, CheckCircle2 } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { showToast } from "@/components/Toast";

interface Messaggio { id: string; clientName: string; tipo: string; testo: string; inviatoAt: string; }
const TIPI = [
  { key:"reminder_abbonamento", label:"Rinnovo abbonamento", icon:"💳", template:"Ciao {nome}! Ti ricordo che il tuo abbonamento mensile con Antonio Padellista sta per scadere. Contattami per rinnovarlo! 🎾" },
  { key:"reminder_lezione",     label:"Reminder lezione",    icon:"📅", template:"Ciao {nome}! Ti ricordo la lezione di padel con Antonio. A presto in campo! 🎾" },
  { key:"libero",               label:"Messaggio libero",    icon:"✉️",  template:"" },
];

function uid() { return Math.random().toString(36).slice(2); }

export default function MessaggiPage() {
  const clients = useAppStore(s => s.clients);
  const [selClients, setSelClients] = useState<string[]>([]);
  const [tipo, setTipo] = useState(TIPI[0]);
  const [testo, setTesto] = useState(TIPI[0].template);
  const [sent, setSent] = useState<Messaggio[]>(() => { try { return JSON.parse(localStorage.getItem("ap_msg") ?? "[]"); } catch { return []; } });
  const [sending, setSending] = useState(false);

  function toggleClient(name: string) {
    setSelClients(prev => prev.includes(name) ? prev.filter(n => n!==name) : [...prev, name]);
  }
  function selectTipo(t: typeof TIPI[0]) {
    setTipo(t);
    setTesto(t.template);
  }
  function buildTesto(clientName: string) {
    return testo.replace("{nome}", clientName.split(" ")[0]);
  }
  async function handleSend() {
    if (!selClients.length || !testo.trim()) return;
    setSending(true);
    await new Promise(r => setTimeout(r, 800));
    const newMsgs = selClients.map(name => ({
      id: uid(), clientName: name, tipo: tipo.label,
      testo: buildTesto(name), inviatoAt: new Date().toLocaleString("it-IT"),
    }));
    const all = [...sent, ...newMsgs];
    setSent(all);
    localStorage.setItem("ap_msg", JSON.stringify(all));
    setSelClients([]);
    setSending(false);
    showToast(`Inviato a ${newMsgs.length} ${newMsgs.length===1?"cliente":"clienti"}`);
  }

  return (
    <div className="p-4 pt-20 lg:pt-8 lg:p-8 fade-in max-w-2xl">
      <h1 className="text-2xl font-black mb-6" style={{ color:"var(--ivory)" }}>Messaggi & Reminder</h1>

      {/* Tipo messaggio */}
      <div className="mb-5">
        <p className="text-xs font-bold mb-2 uppercase tracking-wide" style={{ color:"rgba(245,240,232,0.4)" }}>Tipo messaggio</p>
        <div className="flex flex-wrap gap-2">
          {TIPI.map(t => (
            <button key={t.key} onClick={() => selectTipo(t)}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all"
              style={{ background:tipo.key===t.key ? "rgba(201,224,0,0.12)" : "rgba(255,255,255,0.04)", border:`1px solid ${tipo.key===t.key ? "rgba(201,224,0,0.4)" : "rgba(255,255,255,0.07)"}`, color:tipo.key===t.key ? "#C9E000" : "rgba(245,240,232,0.5)" }}>
              <span>{t.icon}</span> {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Selezione clienti */}
      <div className="mb-5">
        <p className="text-xs font-bold mb-2 uppercase tracking-wide" style={{ color:"rgba(245,240,232,0.4)" }}>Destinatari</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {clients.map(c => (
            <button key={c.id} onClick={() => toggleClient(c.name)}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm transition-all text-left"
              style={{ background:selClients.includes(c.name) ? "rgba(201,224,0,0.1)" : "rgba(255,255,255,0.04)", border:`1px solid ${selClients.includes(c.name) ? "rgba(201,224,0,0.4)" : "rgba(255,255,255,0.07)"}`, color:selClients.includes(c.name) ? "#C9E000" : "rgba(245,240,232,0.6)" }}>
              {selClients.includes(c.name) && <CheckCircle2 size={12} style={{ color:"#C9E000", flexShrink:0 }} />}
              <span className="truncate">{c.name}</span>
            </button>
          ))}
          {clients.length===0 && <p className="text-sm col-span-3" style={{ color:"rgba(245,240,232,0.3)" }}>Nessun cliente. Aggiungine uno prima.</p>}
        </div>
      </div>

      {/* Testo */}
      <div className="mb-5">
        <p className="text-xs font-bold mb-2 uppercase tracking-wide" style={{ color:"rgba(245,240,232,0.4)" }}>Testo del messaggio</p>
        <textarea value={testo} onChange={e => setTesto(e.target.value)} rows={4}
          className="w-full px-4 py-3 rounded-xl text-sm outline-none resize-none"
          style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(201,224,0,0.2)", color:"var(--ivory)" }}
          placeholder="Scrivi il messaggio..." />
        <p className="text-xs mt-1" style={{ color:"rgba(245,240,232,0.25)" }}>Usa {"{nome}"} per il nome del cliente</p>
      </div>

      {/* Anteprima */}
      {selClients.length>0 && testo && (
        <div className="mb-5 p-4 rounded-xl" style={{ background:"rgba(201,224,0,0.06)", border:"1px solid rgba(201,224,0,0.15)" }}>
          <p className="text-xs font-bold mb-2" style={{ color:"#C9E000" }}>Anteprima per {selClients[0]}</p>
          <p className="text-sm" style={{ color:"rgba(245,240,232,0.7)" }}>{buildTesto(selClients[0])}</p>
        </div>
      )}

      <button onClick={handleSend} disabled={!selClients.length || !testo.trim() || sending}
        className="flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all disabled:opacity-30"
        style={{ background:"#C9E000", color:"#080608" }}>
        <Send size={16} />
        {sending ? "Invio..." : `Invia a ${selClients.length || 0} ${selClients.length===1?"cliente":"clienti"}`}
      </button>

      {/* Storico */}
      {sent.length>0 && (
        <div className="mt-8">
          <p className="text-xs font-bold mb-3 uppercase tracking-wide" style={{ color:"rgba(245,240,232,0.4)" }}>Storico inviati</p>
          <div className="space-y-2">
            {[...sent].reverse().slice(0,20).map(m => (
              <div key={m.id} className="flex items-start gap-3 p-3 rounded-xl" style={{ background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.06)" }}>
                <CheckCircle2 size={14} style={{ color:"#C9E000", flexShrink:0, marginTop:2 }} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold" style={{ color:"var(--ivory)" }}>{m.clientName}</p>
                  <p className="text-xs" style={{ color:"rgba(245,240,232,0.4)" }}>{m.tipo} · {m.inviatoAt}</p>
                  <p className="text-xs mt-1 truncate" style={{ color:"rgba(245,240,232,0.3)" }}>{m.testo}</p>
                </div>
                <button onClick={() => { const f=sent.filter(x=>x.id!==m.id); setSent(f); localStorage.setItem("ap_msg",JSON.stringify(f)); }} className="p-1 rounded hover:bg-white/5 flex-shrink-0">
                  <X size={11} style={{ color:"rgba(245,240,232,0.3)" }} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
