/** Ordena oficinas por último movimiento: la más reciente arriba y las que no tienen movimiento al final. */
export function ordenarPorUltimoMovimiento<T extends { ultimo_movimiento: string | null }>(oficinas: T[]): T[] {
  const ms = (v: string | null) => {
    if (!v) return null;
    const t = new Date(v).getTime();
    return isNaN(t) ? null : t;
  };
  return [...oficinas].sort((a, b) => {
    const ta = ms(a.ultimo_movimiento);
    const tb = ms(b.ultimo_movimiento);
    if (ta === null && tb === null) return 0;
    if (ta === null) return 1;
    if (tb === null) return -1;
    return tb - ta;
  });
}
