import { createFileRoute } from "@tanstack/react-router";
import { KDS } from "@/components/nexora/KDS";
import { head } from "@/components/nexora/AppShell";

export const Route = createFileRoute("/barra")({
  head: head("Barra", "Pantalla de barra para bebidas."),
  component: () => <KDS station="barra" title="Barra" />,
});
