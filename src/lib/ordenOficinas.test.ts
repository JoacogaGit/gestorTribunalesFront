import { describe, it, expect } from "vitest";
import { ordenarPorUltimoMovimiento } from "./ordenOficinas";

describe("orden de oficinas en el panel superadmin", () => {
  it("pone la de movimiento más reciente arriba y las sin movimiento al final", () => {
    const r = ordenarPorUltimoMovimiento([
      { id: "sin", ultimo_movimiento: null },
      { id: "vieja", ultimo_movimiento: "2026-01-10T10:00:00Z" },
      { id: "nueva", ultimo_movimiento: "2026-12-01T10:00:00Z" },
    ]);
    expect(r.map((o) => o.id)).toEqual(["nueva", "vieja", "sin"]);
  });
});
