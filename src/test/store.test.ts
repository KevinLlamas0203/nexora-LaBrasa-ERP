import { describe, it, expect } from "vitest";
import { useNexora } from "@/lib/store";

describe("cobro", () => {
  it("descuenta inventario según receta al cobrar y registra kardex", () => {
    const s = useNexora.getState();
    const tacos = s.menu.find((m) => m.id === "m1")!;
    const before = s.ingredients.find((g) => g.id === "tortilla")!.stock;
    s.addItem("t1", tacos, "");
    useNexora.getState().pay("t1", "Efectivo", 0);
    const after = useNexora.getState();
    expect(after.ingredients.find((g) => g.id === "tortilla")!.stock).toBe(before - 3);
    expect(after.movements.some((m) => m.ingredientId === "tortilla" && m.qty === -3)).toBe(true);
    expect(after.tables.find((t) => t.id === "t1")!.status).toBe("limpiar");
    expect(after.sales[0]!.total).toBe(165);
  });
});
