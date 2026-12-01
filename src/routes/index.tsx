import { createFileRoute, Link } from "@tanstack/react-router";
import { useNexora, money, tableTotal } from "@/lib/store";
import { PageHeader, head } from "@/components/nexora/AppShell";
import { TrendingUp, Receipt, Armchair, AlertTriangle } from "lucide-react";

export const Route = createFileRoute("/")({
  head: head("Dashboard", "Ventas del día, mesas activas y alertas de inventario de tu restaurante."),
  component: Dashboard,
});

function Dashboard() {
  const { sales, tables, ingredients } = useNexora();
  const total = sales.reduce((s, x) => s + x.total, 0);
  const active = tables.filter((t) => t.status === "ocupada" || t.status === "cuenta");
  const low = ingredients.filter((g) => g.stock <= g.min);
  const counts = new Map<string, number>();
  for (const s of sales) for (const i of s.items) counts.set(i.name, (counts.get(i.name) ?? 0) + i.qty);
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const kpis = [
    { label: "Ventas del día", value: money(total), icon: TrendingUp },
    { label: "Ticket promedio", value: money(sales.length ? total / sales.length : 0), icon: Receipt },
    { label: "Mesas activas", value: `${active.length} / ${tables.length}`, icon: Armchair },
    { label: "Stock bajo", value: String(low.length), icon: AlertTriangle },
  ];
  return (
    <div>
      <section className="relative mb-8 overflow-hidden rounded-2xl bg-brand p-6 text-primary-foreground md:p-8">
        <p className="text-sm font-semibold uppercase tracking-widest opacity-90">Buen servicio hoy</p>
        <h1 className="mt-1 font-display text-3xl font-extrabold md:text-4xl">La Brasa · Centro</h1>
        <p className="mt-2 max-w-lg opacity-90">En curso: {money(active.reduce((s, t) => s + tableTotal(t), 0))} en mesas abiertas.</p>
        <Link to="/comedor" className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-background px-5 font-semibold text-foreground">Ir al comedor</Link>
      </section>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between text-sm text-muted-foreground">{label}<Icon className="h-4 w-4 text-primary" aria-hidden /></div>
            <p className="mt-2 font-display text-2xl font-bold">{value}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5">
          <PageHeader title="Más vendidos" />
          {top.length === 0 ? <p className="text-sm text-muted-foreground">Aún no hay ventas cobradas hoy.</p> :
            <ol className="space-y-2">{top.map(([n, q]) => <li key={n} className="flex justify-between"><span>{n}</span><span className="font-semibold">{q}</span></li>)}</ol>}
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <PageHeader title="Alertas de stock" />
          {low.length === 0 ? <p className="text-sm text-muted-foreground">Todo el inventario está por encima del mínimo.</p> :
            <ul className="space-y-2">{low.map((g) => <li key={g.id} className="flex justify-between"><span>{g.name}</span><span className="font-semibold text-destructive">{g.stock} {g.unit} (mín {g.min})</span></li>)}</ul>}
        </div>
      </div>
    </div>
  );
}
