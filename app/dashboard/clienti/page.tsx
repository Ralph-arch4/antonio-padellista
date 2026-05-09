"use client";
import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/lib/store";
import { dbClients } from "@/lib/db";
import { Users, Plus, Search, ChevronRight, Trash2, X, Loader2, AlertCircle } from "lucide-react";

type Livello = "principiante" | "intermedio" | "avanzato" | "agonista";
type Abbonamento = "attivo" | "scaduto" | "nessuno";
const livelloColor: Record<Livello,string> = { principiante:"#9BAB00", intermedio:"#C9E000", avanzato:"#DBEF3A", agonista:"#FFF176" };
const abbColor: Record<Abbonamento,string> = { attivo:"#22c55e", scaduto:"#f59e0b", nessuno:"#6b7280" };
const abbLabel: Record<Abbonamento,string> = { attivo:"Abbonato", scaduto:"Scaduto", nessuno:"Nessuno" };

interface FormData { name:string; email:string; phone:string; livello:Livello; abbonamento:Abbonamento; partiteMese:string; lezioniMese:string; note:string; }
const emptyForm = (): FormData => ({ name:"", email:"", phone:"", livello:"principiante", abbonamento:"nessuno", partiteMese:"0", lezioniMese:"0", note:"" });

function ClientiInner() {
  const router = useRouter();
  const user = useAppStore(s => s.user);
  const clients = useAppStore(s => s.clients);
  const addClient = useAppStore(s => s.addClient);
  const removeClient = useAppStore(s => s.removeClient);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<FormData>(emptyForm());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const filtered = clients.filter(c => c.name.toLowerCase().includes(search.toLowerCase()) || (c.email ?? "").toLowerCase().includes(search.toLowerCase()));

  async function handleSave() {
    if (!form.name.trim() || !user) return;
    setSaving(true); setError("");
    const payload = {
      userId: user.id, name: form.name.trim(), email: form.email.trim(),
      phone: form.phone.trim(), status: "attivo" as const,
      goal: form.abbonamento, level: form.livello as "principiante" | "intermedio" | "avanzato",
      monthlyFee: parseFloat(form.lezioniMese) || undefined,
      startDate: new Date().toISOString().split("T")[0],
    };
    const nc = addClient(payload);
    try { await dbClients.create({ ...nc }); setShowModal(false); setForm(emptyForm()); router.push("/dashboard/clienti/"+nc.id); }
    catch (e) { removeClient(nc.id); setError(e instanceof Error ? e.message : "Errore"); }
    finally { setSaving(false); }
  }

  return (
    <div className="p-4 pt-20 lg:pt-8 lg:p-8 fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color:"var(--ivory)" }}>Clienti</h1>
          <p className="text-sm mt-0.5" style={{ color:"rgba(245,240,232,0.4)" }}>{clients.length} allievi totali</p>
        </div>
        <button onClick={() => setShowModal(true)} className="accent-btn flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm">
          <Plus size={16} /> Nuovo allievo
        </button>
      </div>

      <div className="relative mb-6">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color:"rgba(245,240,232,0.35)" }} />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cerca per nome o email..."
          className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm outline-none"
          style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(201,224,0,0.15)", color:"var(--ivory)" }} />
      </div>

      {filtered.length===0 && (
        <div className="text-center py-20 card-luxury rounded-2xl">
          <Users size={48} className="mx-auto mb-4" style={{ color:"rgba(201,224,0,0.25)" }} />
          <p className="font-semibold mb-1" style={{ color:"var(--ivory)" }}>{clients.length===0 ? "Nessun allievo ancora" : "Nessun risultato"}</p>
          {clients.length===0 && <button onClick={() => setShowModal(true)} className="accent-btn px-5 py-2.5 rounded-xl text-sm mt-4 inline-flex items-center gap-2"><Plus size={14}/>Aggiungi allievo</button>}
        </div>
      )}

      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map(client => {
          const livello = (client.goal ?? "principiante") as Livello;
          const abb = (client.level ?? "nessuno") as Abbonamento;
          return (
            <Link key={client.id} href={"/dashboard/clienti/"+client.id}
              className="card-luxury rounded-2xl p-5 hover:border-[rgba(201,224,0,0.3)] transition-all group block">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center text-base font-black flex-shrink-0" style={{ background:"rgba(201,224,0,0.15)", color:"#C9E000" }}>
                    {client.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold" style={{ color:"var(--ivory)" }}>{client.name}</p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <div className="w-1.5 h-1.5 rounded-full" style={{ background:abbColor[abb] }} />
                      <span className="text-xs" style={{ color:"rgba(245,240,232,0.5)" }}>{abbLabel[abb]}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={e => { e.preventDefault(); if(confirm("Elimina "+client.name+"?")){ removeClient(client.id); dbClients.remove(client.id).catch(()=>{}); } }}
                    className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-red-500/15 transition-all">
                    <Trash2 size={14} style={{ color:"rgba(239,68,68,0.7)" }} />
                  </button>
                  <ChevronRight size={16} className="opacity-0 group-hover:opacity-100" style={{ color:"var(--accent-light)" }} />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs px-2.5 py-1 rounded-full font-medium capitalize"
                  style={{ background:`${livelloColor[livello]}18`, color:livelloColor[livello] }}>
                  {livello}
                </span>
                <div className="text-xs" style={{ color:"rgba(245,240,232,0.35)" }}>
                  {client.monthlyFee ? `${client.monthlyFee} lez./mese` : ""}
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
          <div className="absolute inset-0" style={{ background:"rgba(0,0,0,0.75)" }} />
          <div className="relative w-full max-w-lg glass-dark rounded-2xl p-6 fade-in max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-black" style={{ color:"var(--ivory)" }}>Nuovo allievo</h2>
              <button onClick={() => setShowModal(false)} className="p-1.5 rounded-lg hover:bg-white/5"><X size={16} style={{ color:"rgba(245,240,232,0.5)" }} /></button>
            </div>
            {error && <div className="mb-4 p-3 rounded-xl flex items-center gap-2 text-xs" style={{ background:"rgba(239,68,68,0.08)", border:"1px solid rgba(239,68,68,0.25)", color:"#f87171" }}><AlertCircle size={13}/> {error}</div>}
            <div className="space-y-4">
              {[{k:"name",l:"Nome completo *",p:"Mario Rossi",t:"text"},{k:"email",l:"Email",p:"email@esempio.com",t:"email"},{k:"phone",l:"Telefono",p:"+39 333...",t:"text"}].map(({k,l,p,t}) => (
                <div key={k}>
                  <label className="block text-xs font-medium mb-1.5" style={{ color:"rgba(245,240,232,0.6)" }}>{l}</label>
                  <input type={t} value={(form as unknown as Record<string,string>)[k]} onChange={e => setForm(f => ({...f,[k]:e.target.value}))}
                    placeholder={p} className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                    style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(201,224,0,0.2)", color:"var(--ivory)" }} />
                </div>
              ))}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color:"rgba(245,240,232,0.6)" }}>Livello padel</label>
                  <select value={form.livello} onChange={e => setForm(f => ({...f,livello:e.target.value as Livello}))} className="w-full px-3 py-2.5 rounded-xl text-sm outline-none" style={{ background:"rgba(26,26,26,1)", border:"1px solid rgba(201,224,0,0.2)", color:"var(--ivory)" }}>
                    <option value="principiante">Principiante</option><option value="intermedio">Intermedio</option><option value="avanzato">Avanzato</option><option value="agonista">Agonista</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color:"rgba(245,240,232,0.6)" }}>Abbonamento</label>
                  <select value={form.abbonamento} onChange={e => setForm(f => ({...f,abbonamento:e.target.value as Abbonamento}))} className="w-full px-3 py-2.5 rounded-xl text-sm outline-none" style={{ background:"rgba(26,26,26,1)", border:"1px solid rgba(201,224,0,0.2)", color:"var(--ivory)" }}>
                    <option value="nessuno">Nessuno</option><option value="attivo">Attivo</option><option value="scaduto">Scaduto</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color:"rgba(245,240,232,0.6)" }}>Partite/mese</label>
                  <input type="number" min="0" value={form.partiteMese} onChange={e => setForm(f => ({...f,partiteMese:e.target.value}))} className="w-full px-3 py-2.5 rounded-xl text-sm outline-none" style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(201,224,0,0.2)", color:"var(--ivory)" }} />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color:"rgba(245,240,232,0.6)" }}>Lezioni/mese</label>
                  <input type="number" min="0" value={form.lezioniMese} onChange={e => setForm(f => ({...f,lezioniMese:e.target.value}))} className="w-full px-3 py-2.5 rounded-xl text-sm outline-none" style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(201,224,0,0.2)", color:"var(--ivory)" }} />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color:"rgba(245,240,232,0.6)" }}>Note</label>
                <textarea value={form.note} onChange={e => setForm(f => ({...f,note:e.target.value}))} rows={2} className="w-full px-3 py-2.5 rounded-xl text-sm outline-none resize-none" style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(201,224,0,0.2)", color:"var(--ivory)" }} />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl text-sm" style={{ border:"1px solid rgba(255,255,255,0.1)", color:"rgba(245,240,232,0.6)" }}>Annulla</button>
              <button onClick={handleSave} disabled={saving||!form.name.trim()} className="flex-1 accent-btn py-2.5 rounded-xl text-sm flex items-center justify-center gap-2">
                {saving ? <Loader2 size={14} className="animate-spin"/> : <Plus size={14}/>}
                {saving ? "Salvataggio..." : "Aggiungi allievo"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ClientiPage() {
  return <Suspense><ClientiInner /></Suspense>;
}
