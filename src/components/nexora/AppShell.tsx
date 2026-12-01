import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { LayoutDashboard, Armchair, ChefHat, Wine, Wallet, BookOpen, Boxes } from "lucide-react";

const nav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/comedor", label: "Comedor", icon: Armchair },
  { to: "/cocina", label: "Cocina", icon: ChefHat },
  { to: "/barra", label: "Barra", icon: Wine },
  { to: "/caja", label: "Caja", icon: Wallet },
  { to: "/menu", label: "Menú", icon: BookOpen },
  { to: "/inventario", label: "Inventario", icon: Boxes },
] as const;

export function Logo() {
  return (
    <div className="flex items-center gap-2">
      <img src="/favicon.svg" alt="" className="h-9 w-9" />
      <span className="font-display text-xl font-extrabold tracking-tight">Nexora</span>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background md:grid md:grid-cols-[232px_minmax(0,1fr)]">
      <aside className="sticky top-0 z-30 bg-sidebar text-sidebar-foreground md:h-screen md:border-r md:border-sidebar-border">
        <div className="flex items-center justify-between px-4 py-3 md:block md:px-5 md:py-6">
          <Logo />
          <p className="hidden text-xs text-sidebar-foreground/60 md:mt-1 md:block">La Brasa · Sucursal Centro</p>
        </div>
        <nav aria-label="Principal" className="flex gap-1 overflow-x-auto px-2 pb-2 md:flex-col md:px-3">
          {nav.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} activeOptions={{ exact: to === "/" }}
              className="flex min-h-11 shrink-0 items-center gap-3 rounded-lg px-3 text-sm font-medium text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-2 focus-visible:outline-sidebar-ring data-[status=active]:bg-sidebar-primary data-[status=active]:text-sidebar-primary-foreground">
              <Icon className="h-4 w-4 shrink-0" aria-hidden />
              {label}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="min-w-0 px-4 py-6 md:px-8 md:py-8">{children}</main>
    </div>
  );
}

export function PageHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <div className="mb-6 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
      <div className="min-w-0">
        <h1 className="font-display text-2xl font-bold tracking-tight md:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

export const head = (title: string, description: string) => () => ({
  meta: [
    { title: `${title} · Nexora` }, { name: "description", content: description },
    { property: "og:title", content: `${title} · Nexora` }, { property: "og:description", content: description },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ],
});
