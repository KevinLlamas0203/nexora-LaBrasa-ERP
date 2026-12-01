import { create } from "zustand";

export type Station = "cocina" | "barra";
export type TableStatus = "libre" | "ocupada" | "cuenta" | "limpiar" | "reservada";
export type ItemStatus = "pendiente" | "preparando" | "listo";

export interface MenuItem { id: string; name: string; category: string; price: number; station: Station; available: boolean; recipe: { ingredientId: string; qty: number }[] }
export interface Ingredient { id: string; name: string; unit: string; stock: number; min: number; cost: number }
export interface OrderItem { id: string; menuItemId: string; name: string; price: number; qty: number; note: string; station: Station; status: ItemStatus; sentAt: number }
export interface Table { id: string; name: string; zone: string; seats: number; status: TableStatus; guests: number; openedAt: number | null; items: OrderItem[] }
export interface Movement { id: string; ingredientId: string; qty: number; reason: string; at: number }
export interface Sale { id: string; table: string; total: number; tip: number; method: string; at: number; items: { name: string; qty: number }[] }

let seq = 0;
const uid = (p: string) => `${p}-${Date.now().toString(36)}-${(seq++).toString(36)}`;

const ingredients: Ingredient[] = [
  { id: "res", name: "Carne de res", unit: "kg", stock: 12, min: 4, cost: 220 },
  { id: "tortilla", name: "Tortilla", unit: "pza", stock: 300, min: 80, cost: 1.5 },
  { id: "queso", name: "Queso Oaxaca", unit: "kg", stock: 3, min: 2, cost: 140 },
  { id: "lechuga", name: "Lechuga", unit: "pza", stock: 10, min: 4, cost: 18 },
  { id: "tequila", name: "Tequila", unit: "L", stock: 6, min: 2, cost: 380 },
  { id: "limon", name: "Limón", unit: "kg", stock: 1.5, min: 2, cost: 35 },
  { id: "cafe", name: "Café en grano", unit: "kg", stock: 4, min: 1, cost: 300 },
];

const menu: MenuItem[] = [
  { id: "m1", name: "Tacos de arrachera", category: "Fuertes", price: 165, station: "cocina", available: true, recipe: [{ ingredientId: "res", qty: 0.18 }, { ingredientId: "tortilla", qty: 3 }] },
  { id: "m2", name: "Quesadilla", category: "Entradas", price: 85, station: "cocina", available: true, recipe: [{ ingredientId: "queso", qty: 0.08 }, { ingredientId: "tortilla", qty: 1 }] },
  { id: "m3", name: "Ensalada Nexora", category: "Entradas", price: 120, station: "cocina", available: true, recipe: [{ ingredientId: "lechuga", qty: 0.5 }] },
  { id: "m4", name: "Hamburguesa brava", category: "Fuertes", price: 189, station: "cocina", available: true, recipe: [{ ingredientId: "res", qty: 0.2 }] },
  { id: "m5", name: "Margarita", category: "Bebidas", price: 110, station: "barra", available: true, recipe: [{ ingredientId: "tequila", qty: 0.06 }, { ingredientId: "limon", qty: 0.05 }] },
  { id: "m6", name: "Paloma", category: "Bebidas", price: 95, station: "barra", available: true, recipe: [{ ingredientId: "tequila", qty: 0.05 }] },
  { id: "m7", name: "Café americano", category: "Bebidas", price: 45, station: "barra", available: true, recipe: [{ ingredientId: "cafe", qty: 0.015 }] },
  { id: "m8", name: "Flan napolitano", category: "Postres", price: 70, station: "cocina", available: true, recipe: [] },
];

const zones = ["Salón", "Terraza", "Barra"];
const tables: Table[] = Array.from({ length: 12 }, (_, i) => ({
  id: `t${i + 1}`, name: `Mesa ${i + 1}`, zone: zones[i < 6 ? 0 : i < 10 ? 1 : 2] ?? "Salón",
  seats: i % 3 === 0 ? 6 : 4, status: i === 3 ? "reservada" : "libre", guests: 0, openedAt: null, items: [],
}));

export const tableTotal = (t: Table) => t.items.reduce((s, i) => s + i.price * i.qty, 0);

interface State {
  tables: Table[]; menu: MenuItem[]; ingredients: Ingredient[]; movements: Movement[]; sales: Sale[];
  shiftOpen: boolean; float: number;
  openTable: (id: string, guests: number) => void;
  addItem: (tableId: string, m: MenuItem, note: string) => void;
  removeItem: (tableId: string, itemId: string) => void;
  advanceItem: (tableId: string, itemId: string) => void;
  requestBill: (id: string) => void;
  pay: (id: string, method: string, tip: number) => void;
  cleanTable: (id: string) => void;
  toggleAvailable: (id: string) => void;
  addStock: (id: string, qty: number) => void;
  openShift: (float: number) => void;
  closeShift: () => void;
}

const patchTable = (tables: Table[], id: string, fn: (t: Table) => Table) => tables.map((t) => (t.id === id ? fn(t) : t));

export const useNexora = create<State>((set) => ({
  tables, menu, ingredients, movements: [], sales: [], shiftOpen: false, float: 0,
  openTable: (id, guests) => set((s) => ({ tables: patchTable(s.tables, id, (t) => ({ ...t, status: "ocupada", guests, openedAt: Date.now() })) })),
  addItem: (tableId, m, note) => set((s) => ({ tables: patchTable(s.tables, tableId, (t) => ({ ...t, status: "ocupada", openedAt: t.openedAt ?? Date.now(),
    items: [...t.items, { id: uid("i"), menuItemId: m.id, name: m.name, price: m.price, qty: 1, note, station: m.station, status: "pendiente", sentAt: Date.now() }] })) })),
  removeItem: (tableId, itemId) => set((s) => ({ tables: patchTable(s.tables, tableId, (t) => ({ ...t, items: t.items.filter((i) => i.id !== itemId || i.status !== "pendiente") })) })),
  advanceItem: (tableId, itemId) => set((s) => ({ tables: patchTable(s.tables, tableId, (t) => ({ ...t, items: t.items.map((i) => i.id !== itemId ? i : { ...i, status: i.status === "pendiente" ? "preparando" : "listo" }) })) })),
  requestBill: (id) => set((s) => ({ tables: patchTable(s.tables, id, (t) => ({ ...t, status: "cuenta" })) })),
  pay: (id, method, tip) => set((s) => {
    const t = s.tables.find((x) => x.id === id);
    if (!t) return s;
    const ings = s.ingredients.map((g) => ({ ...g }));
    const movements: Movement[] = [];
    for (const it of t.items) {
      const m = s.menu.find((x) => x.id === it.menuItemId);
      for (const r of m?.recipe ?? []) {
        const g = ings.find((x) => x.id === r.ingredientId);
        if (g) { g.stock = Math.round((g.stock - r.qty * it.qty) * 1000) / 1000; movements.push({ id: uid("mv"), ingredientId: g.id, qty: -r.qty * it.qty, reason: `Venta ${t.name}: ${it.name}`, at: Date.now() }); }
      }
    }
    const sale: Sale = { id: uid("s"), table: t.name, total: tableTotal(t), tip, method, at: Date.now(), items: t.items.map((i) => ({ name: i.name, qty: i.qty })) };
    return { ingredients: ings, movements: [...movements, ...s.movements], sales: [sale, ...s.sales],
      tables: patchTable(s.tables, id, (x) => ({ ...x, status: "limpiar", items: [], guests: 0, openedAt: null })) };
  }),
  cleanTable: (id) => set((s) => ({ tables: patchTable(s.tables, id, (t) => ({ ...t, status: "libre" })) })),
  toggleAvailable: (id) => set((s) => ({ menu: s.menu.map((m) => (m.id === id ? { ...m, available: !m.available } : m)) })),
  addStock: (id, qty) => set((s) => ({ ingredients: s.ingredients.map((g) => (g.id === id ? { ...g, stock: g.stock + qty } : g)),
    movements: [{ id: uid("mv"), ingredientId: id, qty, reason: "Entrada por compra", at: Date.now() }, ...s.movements] })),
  openShift: (float) => set({ shiftOpen: true, float }),
  closeShift: () => set({ shiftOpen: false }),
}));

export const money = (n: number) => n.toLocaleString("es-MX", { style: "currency", currency: "MXN" });
