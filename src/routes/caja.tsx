import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useNexora, money, tableTotal } from "@/lib/store";
import { PageHeader, head } from "@/components/nexora/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export const Route = createFileRoute("/caja")({
  head: head("Caja", "Cobro de cuentas, propinas y corte de turno."),
  component: Caja,
});

const methods = ["Efectivo", "Tarjeta", "Transferencia SPEI", "CoDi / QR"];

function Caja() {
  const { tables, sales, shiftOpen, float, openShift, closeShift, pay } = useNexora();
  const [fl, setFl] = useState(1000);
  const [sel, setSel] = useState<string | null>(null);
  const [method, setMethod] = useState("Efectivo");
  const [tipPct, setTipPct] = useState(10);
  const [cash, setCash] = useState(0);
  const pending = tables.filter((t) => t.items.length > 0);
  const t = pending.find((x) => x.id === sel);
  const sub = t ? tableTotal(t) : 0;
  const tip = Math.round(sub * tipPct) / 100;
  const byMethod = methods.map((m) => ({ m, v: sales.filter((s) => s.method === m).reduce((a, s) => a + s.total + s.tip, 0) }));

  if (!shiftOpen) return (
    <div className="mx-auto max-w-md">
      <PageHeader title="Caja" subtitle="Abre tu turno para empezar a cobrar" />
      <div className="rounded-xl border border-border bg-card p-6">
        <label htmlFor="float" className="text-sm font-medium">Fondo inicial</label>
        <Input id="float" type="number" value={fl} onChange={(e) => setFl(Number(e.target.value))} className="mt-2" />
        <Button size="lg" className="mt-4 w-full" onClick={() => openShift(fl)}>Abrir turno</Button>
      </div>
    </div>
  );

  return (
    <div>
      <PageHeader title="Caja" subtitle={`Turno abierto · fondo ${money(float)}`}>
        <Button variant="outline" onClick={() => { closeShift(); toast.success("Corte Z realizado"); }}>Corte Z</Button>
      </PageHeader>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div>
          <h2 className="mb-3 font-display font-semibold">Cuentas abiertas</h2>
          {pending.length === 0 ? <p className="rounded-xl border border-dashed border-border p-8 text-center text-muted-foreground">No hay cuentas por cobrar.</p> :
            <div className="grid gap-3 sm:grid-cols-2">{pending.map((x) => (
              <button key={x.id} onClick={() => setSel(x.id)} className={`rounded-xl border-2 bg-card p-4 text-left ${sel === x.id ? "border-primary" : "border-border"}`}>
                <p className="flex justify-between font-display font-bold"><span>{x.name}</span><span>{money(tableTotal(x))}</span></p>
                <p className="text-sm text-muted-foreground">{x.items.length} ítems · {x.status === "cuenta" ? "Cuenta pedida" : "En consumo"}</p>
              </button>))}</div>}
          <h2 className="mb-3 mt-8 font-display font-semibold">Corte X</h2>
          <div className="rounded-xl border border-border bg-card p-4 text-sm">
            {byMethod.map(({ m, v }) => <p key={m} className="flex justify-between py-1"><span>{m}</span><span>{money(v)}</span></p>)}
            <p className="mt-2 flex justify-between border-t border-border pt-2 font-semibold"><span>Efectivo esperado en caja</span><span>{money(float + (byMethod[0]?.v ?? 0))}</span></p>
          </div>
        </div>
        <aside className="h-fit rounded-xl border border-border bg-card p-5">
          {!t ? <p className="text-muted-foreground">Selecciona una cuenta para cobrar.</p> : (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold">Cobrar {t.name}</h2>
              <ul className="space-y-1 text-sm">{t.items.map((i) => <li key={i.id} className="flex justify-between"><span>{i.name}</span><span>{money(i.price)}</span></li>)}</ul>
              <div><p className="mb-2 text-sm font-medium">Propina</p><div className="flex gap-2">{[0, 10, 15, 20].map((p) => <Button key={p} size="sm" variant={tipPct === p ? "default" : "outline"} onClick={() => setTipPct(p)}>{p}%</Button>)}</div></div>
              <div><p className="mb-2 text-sm font-medium">Método de pago</p><div className="grid grid-cols-2 gap-2">{methods.map((m) => <Button key={m} variant={method === m ? "default" : "outline"} onClick={() => setMethod(m)}>{m}</Button>)}</div></div>
              {method === "Efectivo" && <div><label htmlFor="cash" className="text-sm font-medium">Recibido</label><Input id="cash" type="number" value={cash || ""} onChange={(e) => setCash(Number(e.target.value))} className="mt-1" />
                {cash > 0 && <p className="mt-1 text-sm">Cambio: <strong>{money(Math.max(0, cash - sub - tip))}</strong></p>}</div>}
              <div className="border-t border-border pt-3 text-sm"><p className="flex justify-between"><span>Subtotal (IVA incl.)</span><span>{money(sub)}</span></p><p className="flex justify-between"><span>Propina</span><span>{money(tip)}</span></p>
                <p className="mt-1 flex justify-between font-display text-xl font-bold"><span>Total</span><span>{money(sub + tip)}</span></p></div>
              <Button size="lg" className="w-full bg-brand" disabled={method === "Efectivo" && cash > 0 && cash < sub + tip}
                onClick={() => { pay(t.id, method, tip); setSel(null); setCash(0); toast.success("Cobro registrado e inventario descontado"); }}>Cobrar {money(sub + tip)}</Button>
            </div>)}
        </aside>
      </div>
    </div>
  );
}
