"use client";
import { useMemo } from "react";
import Link from "next/link";
import { useAppStore } from "@/lib/store";
import { Users, CalendarDays, MessageSquare, TrendingUp } from "lucide-react";

export default function DashboardPage() {
  const user    = useAppStore(s => s.user);
  const clients = useAppStore(s => s.clients);
  const firstName = user?.name?.split(" ")[0] ?? "Antonio";

  const { totali, abbonati, oggi } = useMemo(() => {
    const now = new Date().toISOString().slice(0, 10);
    const appts = (typeof window !== "undefined" ? JSON.parse(localStorage.getItem("appts") ?? "[]") : []) as Array<{ date: string }>;
    return {
      totali: clients.length,
      abbonati: clients.filter(c => (c as unknown as { abbonamento: string }).abbonamento === "attivo").length,
      oggi: appts.filter(a => a.date === now).length,
    };
  }, [clients]);

  return (
    <div className="p-4 pt-20 lg:pt-8 lg:p-8 fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-black" style={{ color: "var(--ivory)" }}>
          Ciao, <span className="accent-text">{firstName}</span> 🎾
        </h1>
        <p className="text-sm mt-1" style={{ color: "rgba(245,240,232,0.45)" }}>
          Ecco il tuo studio oggi
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
        {[
          { label: "Clienti totali",  value: totali,   icon: Users,         color: "#C9E000" },
          { label: "Abbonati attivi", value: abbonati, icon: TrendingUp,    color: "#DBEF3A" },
          { label: "Lezioni oggi",    value: oggi,     icon: CalendarDays,  color: "#9BAB00" },
          { label: "Messaggi",        value: "—",      icon: MessageSquare, color: "#C9E000" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card-luxury rounded-2xl p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs mb-1" style={{ color: "rgba(245,240,232,0.45)" }}>{label}</p>
                <p className="text-3xl font-black" style={{ color: "var(--ivory)" }}>{value}</p>
              </div>
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${color}22` }}>
                <Icon size={17} style={{ color }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { href: "/dashboard/clienti",    icon: "👥", label: "Gestisci Clienti",   desc: "Visualizza e modifica la tua lista allievi" },
          { href: "/dashboard/calendario", icon: "📅", label: "Calendario",          desc: "Vedi e aggiungi appuntamenti" },
          { href: "/dashboard/messaggi",   icon: "📣", label: "Invia Reminder",      desc: "Manda promemoria ad abbonamento o lezione" },
        ].map(({ href, icon, label, desc }) => (
          <Link key={href} href={href}
            className="card-luxury rounded-2xl p-5 hover:opacity-80 transition-all block">
            <div className="text-3xl mb-3">{icon}</div>
            <p className="font-bold mb-1" style={{ color: "var(--ivory)" }}>{label}</p>
            <p className="text-sm" style={{ color: "rgba(245,240,232,0.45)" }}>{desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
