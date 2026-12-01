import { createFileRoute } from "@tanstack/react-router";
import { useNexora, money } from "@/lib/store";
import { PageHeader, head } from "@/components/nexora/AppShell";
import { Switch } from "@/components/ui/switch";

export const Route = createFileRoute("/menu")({
  head: head("Menú", "Platillos, precios, estaciones y disponibilidad."),
  component: Menu,
});

function Menu() {
  const { menu, ingredients, toggleAvailable } = useNexora();
  const cats = [...new Set(menu.map((m) => m.category))];
  return (
    <div>
      <PageHeader title="Menú" subtitle="Marca un platillo como agotado con un toque" />
      {cats.map((c) => (
        <section key={c} className="mb-8">
          <h2 className="mb-3 font-display text-lg font-semibold">{c}</h2>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {menu.filter((m) => m.category === c).map((m) => {
              const cost = m.recipe.reduce((s, r) => s + r.qty * (ingredients.find((g) => g.id === r.ingredientId)?.cost ?? 0), 0);
              return (
                <div key={m.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 rounded-xl border border-border bg-card p-4">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{m.name}</p>
                    <p className="text-sm text-muted-foreground">{money(m.price)} · {m.station === "cocina" ? "Cocina" : "Barra"}</p>
                    <p className="text-xs text-muted-foreground">Food cost: {m.price ? Math.round((cost / m.price) * 100) : 0}%</p>
                  </div>
                  <label className="flex flex-col items-end gap-1 text-xs"><Switch checked={m.available} onCheckedChange={() => toggleAvailable(m.id)} aria-label={`Disponible: ${m.name}`} />{m.available ? "Disponible" : "Agotado"}</label>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
