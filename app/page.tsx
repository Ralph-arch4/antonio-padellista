import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="min-h-screen" style={{ background: "#080608", color: "#F5F0E8" }}>
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4"
        style={{ background: "rgba(8,6,8,0.92)", backdropFilter: "blur(12px)", borderBottom: "1px solid rgba(201,224,0,0.12)" }}>
        <span className="font-black tracking-wide" style={{ color: "#C9E000" }}>🎾 Antonio Padellista</span>
        <Link href="/login" className="px-4 py-2 rounded-xl text-sm font-bold" style={{ background: "#C9E000", color: "#080608" }}>Accedi</Link>
      </nav>
      <section className="relative min-h-screen flex items-center justify-center text-center px-6 pt-20">
        <div className="absolute inset-0 pointer-events-none" aria-hidden>
          <div style={{ position:"absolute",top:"35%",left:"50%",transform:"translate(-50%,-50%)",width:700,height:700,borderRadius:"50%",background:"radial-gradient(circle,rgba(201,224,0,0.07) 0%,transparent 70%)" }} />
        </div>
        <div className="relative max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-8 text-xs font-bold tracking-widest uppercase"
            style={{ background:"rgba(201,224,0,0.1)",border:"1px solid rgba(201,224,0,0.25)",color:"#C9E000" }}>
            🏝️ Istruttore di Padel · Sicilia
          </div>
          <h1 className="text-4xl sm:text-6xl font-black leading-tight mb-4" style={{ color:"#F5F0E8" }}>
            &ldquo;La pallina deve essere
            <span style={{ display:"block",background:"linear-gradient(135deg,#C9E000,#DBEF3A)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",backgroundClip:"text" }}>
              accarezzata come
            </span>
            una Bella donna&rdquo;
          </h1>
          <p className="text-base font-semibold mb-2" style={{ color:"rgba(201,224,0,0.8)" }}>— Antonio, Istruttore di Padel</p>
          <p className="text-base mt-6 max-w-xl mx-auto" style={{ color:"rgba(245,240,232,0.5)" }}>
            Gestisci allievi, prenota lezioni e monitora i progressi. Il padel è tecnica, eleganza e passione.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center mt-10">
            <Link href="/register" className="px-8 py-3.5 rounded-2xl text-base font-bold hover:opacity-90 transition-all"
              style={{ background:"#C9E000",color:"#080608" }}>Inizia ora — è gratis</Link>
            <Link href="/login" className="px-8 py-3.5 rounded-2xl text-base font-medium hover:opacity-80 transition-all"
              style={{ border:"1px solid rgba(201,224,0,0.25)",color:"rgba(245,240,232,0.7)" }}>Accedi al gestionale</Link>
          </div>
        </div>
      </section>
      <section className="px-6 py-16 max-w-4xl mx-auto">
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { icon:"👥", title:"Registro Clienti", desc:"Livello, abbonamento, partite mensili e storico di ogni allievo." },
            { icon:"📅", title:"Calendario Lezioni", desc:"Vista mensile, settimanale e giornaliera. Appuntamenti in 2 tap." },
            { icon:"📣", title:"Reminder & Messaggi", desc:"Invia promemoria abbonamento o lezione direttamente dall'app." },
          ].map(({ icon, title, desc }) => (
            <div key={title} className="rounded-2xl p-5"
              style={{ background:"rgba(255,255,255,0.03)",border:"1px solid rgba(201,224,0,0.1)" }}>
              <div className="text-3xl mb-3">{icon}</div>
              <p className="font-bold mb-1" style={{ color:"#F5F0E8" }}>{title}</p>
              <p className="text-sm" style={{ color:"rgba(245,240,232,0.45)" }}>{desc}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="px-6 py-12 text-center">
        <div className="inline-block p-8 rounded-3xl" style={{ background:"rgba(201,224,0,0.06)",border:"1px solid rgba(201,224,0,0.18)" }}>
          <p className="text-xl font-black mb-2" style={{ color:"#F5F0E8" }}>Pronto a giocare?</p>
          <p className="text-sm mb-5" style={{ color:"rgba(245,240,232,0.45)" }}>Registrati gratis e inizia a gestire i tuoi allievi oggi.</p>
          <Link href="/register" className="inline-block px-8 py-3 rounded-2xl font-bold" style={{ background:"#C9E000",color:"#080608" }}>
            Crea account
          </Link>
        </div>
      </section>
      <footer className="text-center py-8 text-xs" style={{ color:"rgba(245,240,232,0.2)" }}>© 2026 Antonio Padellista · Sicilia 🎾</footer>
    </div>
  );
}
