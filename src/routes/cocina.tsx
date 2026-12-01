import { createFileRoute } from "@tanstack/react-router";
import { KDS } from "@/components/nexora/KDS";
import { head } from "@/components/nexora/AppShell";

export const Route = createFileRoute("/cocina")({
  head: head("Cocina", "Pantalla de cocina con semáforo de tiempos."),
  component: () => <KDS station="cocina" title="Cocina (KDS)" />,
});
