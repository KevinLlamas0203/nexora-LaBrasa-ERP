import { createFileRoute } from "@tanstack/react-router";
import { useNexora, money } from "@/lib/store";
import { PageHeader, head } from "@/components/nexora/AppShell";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

export const Route = createFileRoute("/inventario")({
  head: head("Inventario", "Insumos, stock mínimo y kardex de movimientos."),
  component: Inventario,
});

function Inventario() {
  const { ingredients, movements, addStock } = useNexora();
  return (
    <div>
      <PageHeader title="Inventario" subtitle="Se descuenta automáticamente al cobrar según la receta" />
      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full min-w-[560px] text-sm">
          <thead className="bg-muted text-left text-muted-foreground"><tr><th className="p-3">Insumo</th><th className="p-3">Stock</th><th className="p-3">Mínimo</th><th className="p-3">Costo</th><th className="p-3"><span className="sr-only">Acciones</span></th></tr></thead>
          <tbody>{ingredients.map((g) => (
            <tr key={g.id} className="border-t border-border">
              <td className="p-3 font-medium">{g.name}</td>
              <td className="p-3">{g.stock <= g.min ? <span className="flex items-center gap-1 font-semibold text-destructive"><AlertTriangle className="h-4 w-4" aria-hidden />{g.stock} {g.unit} · Bajo</span> : `${g.stock} ${g.unit}`}</td>
              <td className="p-3">{g.min} {g.unit}</td><td className="p-3">{money(g.cost)}/{g.unit}</td>
              <td className="p-3 text-right"><Button size="sm" variant="outline" onClick={() => addStock(g.id, g.min)}>+ Entrada ({g.min} {g.unit})</Button></td>
            </tr>))}</tbody>
        </table>
      </div>
      <h2 className="mb-3 mt-8 font-display text-lg font-semibold">Kardex</h2>
      {movements.length === 0 ? <p className="text-sm text-muted-foreground">Sin movimientos todavía.</p> :
        <ul className="divide-y divide-border rounded-xl border border-border bg-card text-sm">{movements.slice(0, 30).map((m) => (
          <li key={m.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 p-3"><span className="min-w-0 truncate">{ingredients.find((g) => g.id === m.ingredientId)?.name} — {m.reason}</span>
            <span className={m.qty < 0 ? "text-destructive" : "text-success"}>{m.qty > 0 ? "+" : ""}{Math.round(m.qty * 1000) / 1000}</span></li>))}</ul>}
    </div>
  );
}
