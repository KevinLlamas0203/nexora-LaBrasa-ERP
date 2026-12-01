import { useEffect, useState } from "react";
import { useNexora, type Station } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { PageHeader } from "./AppShell";
import { Clock } from "lucide-react";

function useNow() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 5000); return () => clearInterval(t); }, []);
  return now;
}

export function KDS({ station, title }: { station: Station; title: string }) {
  const tables = useNexora((s) => s.tables);
  const advance = useNexora((s) => s.advanceItem);
  const now = useNow();
  const tickets = tables
    .map((t) => ({ t, items: t.items.filter((i) => i.station === station && i.status !== "listo") }))
    .filter((x) => x.items.length > 0)
    .sort((a, b) => Math.min(...a.items.map((i) => i.sentAt)) - Math.min(...b.items.map((i) => i.sentAt)));

  return (
    <div className="dark -mx-4 -my-6 min-h-screen bg-background px-4 py-6 text-foreground md:-mx-8 md:-my-8 md:px-8 md:py-8">
      <PageHeader title={title} subtitle="Pedidos ordenados por antigüedad" />
      {tickets.length === 0 && <p className="rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">Sin pedidos pendientes. ¡Todo al día!</p>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {tickets.map(({ t, items }) => {
          const mins = Math.floor((now - Math.min(...items.map((i) => i.sentAt))) / 60000);
          const level = mins >= 15 ? { c: "bg-destructive text-destructive-foreground", l: "Urgente" } : mins >= 8 ? { c: "bg-warning text-accent-foreground", l: "Atención" } : { c: "bg-success text-primary-foreground", l: "A tiempo" };
          return (
            <article key={t.id} className="overflow-hidden rounded-xl border border-border bg-card">
              <header className={`flex items-center justify-between px-4 py-3 ${level.c}`}>
                <span className="font-display text-lg font-bold">{t.name}</span>
                <span className="flex items-center gap-1 text-sm font-semibold"><Clock className="h-4 w-4" aria-hidden />{mins} min · {level.l}</span>
              </header>
              <ul className="divide-y divide-border">
                {items.map((i) => (
                  <li key={i.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3">
                    <div className="min-w-0">
                      <p className="font-medium">{i.qty}× {i.name}</p>
                      {i.note && <p className="text-sm text-accent">⚑ {i.note}</p>}
                      <p className="text-xs uppercase tracking-wide text-muted-foreground">{i.status === "pendiente" ? "Pendiente" : "En preparación"}</p>
                    </div>
                    <Button size="lg" variant={i.status === "pendiente" ? "secondary" : "default"} onClick={() => advance(t.id, i.id)}>
                      {i.status === "pendiente" ? "Preparar" : "Listo"}
                    </Button>
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>
    </div>
  );
}
