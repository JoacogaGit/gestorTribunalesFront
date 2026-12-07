import { supabase } from "@/integrations/supabase/client";

export interface ColPropia { key: string; label: string }
export interface PrefsLista {
  cols_hidden: string[] | null;
  cols_custom: ColPropia[] | null;
  col_order: string[] | null;
}

/** Preferencias guardadas del usuario para una lista. null = no hay fila; undefined = no se pudo consultar. */
export async function cargarPrefsLista(listKey: string): Promise<PrefsLista | null | undefined> {
  const { data, error } = await supabase
    .from("preferencias_lista_usuario")
    .select("cols_hidden, cols_custom, col_order")
    .eq("list_key", listKey)
    .maybeSingle();
  if (error) { console.warn("[prefs lista] no se pudieron leer", error); return undefined; }
  if (!data) return null;
  const arr = <T,>(v: unknown): T[] | null => (Array.isArray(v) ? (v as T[]) : null);
  return {
    cols_hidden: arr<string>(data.cols_hidden),
    cols_custom: arr<ColPropia>(data.cols_custom),
    col_order: arr<string>(data.col_order),
  };
}

/** Guarda (crea o actualiza) solo los campos indicados; no bloquea la pantalla. */
export function guardarPrefsLista(usuarioId: string, listKey: string, patch: Partial<PrefsLista>) {
  void supabase
    .from("preferencias_lista_usuario")
    .upsert(
      { usuario_id: usuarioId, list_key: listKey, ...patch, updated_at: new Date().toISOString() } as never,
      { onConflict: "usuario_id,list_key" },
    )
    .then(({ error }) => { if (error) console.warn("[prefs lista] no se pudieron guardar", error); });
}
