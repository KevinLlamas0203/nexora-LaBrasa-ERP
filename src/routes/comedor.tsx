import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useNexora, money, tableTotal, type Table, type TableStatus } from "@/lib/store";
import { PageHeader, head } from "@/components/nexora/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Users, Circle, Utensils, Receipt, Sparkles, CalendarClock, Trash2, Check } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/comedor")({
  head: head("Comedor", "Mapa de mesas y toma de comandas."),
  component: Comedor,
});

const statusMeta: Record<TableStatus, { label: string; cls: string; icon: typeof Circle }> = {
  libre: { label: "Libre", cls: "border-border bg-card", icon: Circle },
  ocupada: { label: "Ocupada", cls: "border-primary bg-primary/10", icon: Utensils },
  cuenta: { label: "Cuenta pedida", cls: "border-accent bg-accent/30", icon: Receipt },
  limpiar: { label: "Por limpiar", cls: "border-destructive bg-destructive/10", icon: Sparkles },
  reservada: { label: "Reservada", cls: "border-muted-foreground border-dashed bg-muted", icon: CalendarClock },
};

function Comedor() {
  const tables = useNexora((s) => s.tables);
  const [sel, setSel] = useState<string | null>(null);
  const zones = [...new Set(tables.map((t) => t.zone))];
  const current = tables.find((t) => t.id === sel);
  return (
    <div>
      <PageHeader title="Comedor" subtitle="Toca una mesa para abrirla o comandar" />
      <ul className="mb-6 flex flex-wrap gap-3 text-sm" aria-label="Leyenda">
        {Object.entries(statusMeta).map(([k, m]) => <li key={k} className={`flex items-center gap-2 rounded-full border px-3 py-1 ${m.cls}`}><m.icon className="h-3.5 w-3.5" aria-hidden />{m.label}</li>)}
      </ul>
      {zones.map((z) => (
        <section key={z} className="mb-8">
          <h2 className="mb-3 font-display text-lg font-semibold">{z}</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {tables.filter((t) => t.zone === z).map((t) => {
              const m = statusMeta[t.status];
              return (
                <button key={t.id} onClick={() => setSel(t.id)} aria-label={`${t.name}, ${m.label}`}
                  className={`flex aspect-square flex-col justify-between rounded-2xl border-2 p-3 text-left transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-ring ${m.cls}`}>
                  <span className="flex items-center justify-between text-xs font-medium"><span className="flex items-center gap-1"><m.icon className="h-3.5 w-3.5" aria-hidden />{m.label}</span></span>
                  <span className="font-display text-xl font-bold">{t.name.replace("Mesa ", "")}</span>
                  <span className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Users className="h-3 w-3" aria-hidden />{t.guests || t.seats}</span>
                    {t.items.length > 0 && <span className="font-semibold text-foreground">{money(tableTotal(t))}</span>}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
      <Sheet open={!!current} onOpenChange={(o) => !o && setSel(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
          {current && <TablePanel table={current} onClose={() => setSel(null)} />}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function TablePanel({ table, onClose }: { table: Table; onClose: () => void }) {
  const { menu, openTable, addItem, removeItem, requestBill, cleanTable } = useNexora();
  const [guests, setGuests] = useState(2);
  const [note, setNote] = useState("");
  const [cat, setCat] = useState("Entradas");
  const cats = [...new Set(menu.map((m) => m.category))];
  return (
    <>
      <SheetHeader><SheetTitle className="font-display text-2xl">{table.name} · {statusMeta[table.status].label}</SheetTitle></SheetHeader>
      <div className="space-y-5 px-4 pb-6">
        {(table.status === "libre" || table.status === "reservada") && (
          <div className="rounded-xl bg-muted p-4">
            <label className="text-sm font-medium" htmlFor="guests">Comensales</label>
            <div className="mt-2 flex gap-2">
              <Input id="guests" type="number" min={1} max={20} value={guests} onChange={(e) => setGuests(Number(e.target.value))} className="w-24" />
              <Button className="flex-1" size="lg" onClick={() => { openTable(table.id, guests); toast.success(`${table.name} abierta`); }}>Abrir mesa</Button>
            </div>
          </div>
        )}
        {table.status === "limpiar" && <Button size="lg" className="w-full" onClick={() => { cleanTable(table.id); onClose(); }}><Sparkles className="h-4 w-4" />Marcar como limpia</Button>}
        {(table.status === "ocupada" || table.status === "cuenta") && (
          <>
            <div>
              <div className="mb-3 flex gap-2 overflow-x-auto">{cats.map((c) => <Button key={c} size="sm" variant={c === cat ? "default" : "outline"} onClick={() => setCat(c)}>{c}</Button>)}</div>
              <Input placeholder="Nota para el ítem (ej. sin cebolla)" value={note} onChange={(e) => setNote(e.target.value)} aria-label="Nota" />
              <div className="mt-3 grid grid-cols-2 gap-2">
                {menu.filter((m) => m.category === cat).map((m) => (
                  <button key={m.id} disabled={!m.available} onClick={() => { addItem(table.id, m, note); setNote(""); toast.success(`${m.name} enviado a ${m.station}`); }}
                    className="min-h-16 rounded-xl border border-border bg-card p-3 text-left text-sm transition-colors hover:border-primary disabled:opacity-40">
                    <span className="block font-medium">{m.name}</span>
                    <span className="text-muted-foreground">{m.available ? money(m.price) : "Agotado"}</span>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <h3 className="mb-2 font-display font-semibold">Comanda</h3>
              {table.items.length === 0 ? <p className="text-sm text-muted-foreground">Aún no hay ítems.</p> : (
                <ul className="divide-y divide-border rounded-xl border border-border">
                  {table.items.map((i) => (
                    <li key={i.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-3 py-2 text-sm">
                      <div className="min-w-0"><p className="truncate font-medium">{i.name}</p>{i.note && <p className="text-xs text-muted-foreground">{i.note}</p>}
                        <p className="flex items-center gap-1 text-xs">{i.status === "listo" ? <><Check className="h-3 w-3 text-success" />Listo</> : i.status === "preparando" ? "En preparación" : "Pendiente"}</p></div>
                      <div className="flex items-center gap-2"><span>{money(i.price)}</span>
                        {i.status === "pendiente" && <Button size="icon" variant="ghost" aria-label={`Quitar ${i.name}`} onClick={() => removeItem(table.id, i.id)}><Trash2 className="h-4 w-4" /></Button>}</div>
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-3 flex justify-between font-display text-lg font-bold"><span>Total</span><span>{money(tableTotal(table))}</span></p>
            </div>
            {table.status === "ocupada" && table.items.length > 0 && <Button size="lg" variant="secondary" className="w-full" onClick={() => { requestBill(table.id); toast("Cuenta enviada a caja"); }}><Receipt className="h-4 w-4" />Pedir cuenta</Button>}
          </>
        )}
      </div>
    </>
  );
}
