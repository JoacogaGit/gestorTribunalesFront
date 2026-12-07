import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface PlantillaPlazo {
  id: string;
  nombre: string;
  titulo: string;
  dias: number;
  tipo_dias: "habiles" | "corridos";
}

/** Plantillas de plazo compartidas por toda la oficina. */
export function usePlantillasPlazo(tribunalId: string | null | undefined) {
  const qc = useQueryClient();
  const key = ["plantillas-plazo", tribunalId];

  const query = useQuery({
    queryKey: key,
    enabled: !!tribunalId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("plantillas_plazo")
        .select("id, nombre, titulo, dias, tipo_dias")
        .eq("tribunal_id", tribunalId!)
        .order("nombre");
      if (error) throw error;
      return (data ?? []) as PlantillaPlazo[];
    },
  });

  const crear = useMutation({
    mutationFn: async (p: Omit<PlantillaPlazo, "id">) => {
      if (!tribunalId) throw new Error("Sin oficina");
      const { error } = await supabase.from("plantillas_plazo").insert({ ...p, tribunal_id: tribunalId });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
  });

  const borrar = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("plantillas_plazo").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
  });

  return { plantillas: query.data ?? [], crear, borrar };
}
