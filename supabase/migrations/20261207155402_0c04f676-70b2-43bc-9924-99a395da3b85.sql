CREATE TABLE public.plantillas_plazo (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tribunal_id uuid NOT NULL REFERENCES public.tribunales(id) ON DELETE CASCADE,
  nombre text NOT NULL,
  titulo text NOT NULL,
  dias int NOT NULL,
  tipo_dias text NOT NULL CHECK (tipo_dias IN ('habiles','corridos')),
  creado_por uuid DEFAULT auth.uid(),
  created_at timestamptz DEFAULT now()
);
CREATE INDEX plantillas_plazo_tribunal_id_idx ON public.plantillas_plazo (tribunal_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.plantillas_plazo TO authenticated;
GRANT ALL ON public.plantillas_plazo TO service_role;

ALTER TABLE public.plantillas_plazo ENABLE ROW LEVEL SECURITY;

CREATE POLICY "plantillas_plazo_select" ON public.plantillas_plazo
  FOR SELECT TO authenticated
  USING (public.es_miembro_tribunal(tribunal_id) OR public.es_superadmin());

CREATE POLICY "plantillas_plazo_insert" ON public.plantillas_plazo
  FOR INSERT TO authenticated
  WITH CHECK ((public.es_miembro_tribunal(tribunal_id) AND NOT public.es_lector_tribunal(tribunal_id)) OR public.es_superadmin());

CREATE POLICY "plantillas_plazo_update" ON public.plantillas_plazo
  FOR UPDATE TO authenticated
  USING ((public.es_miembro_tribunal(tribunal_id) AND NOT public.es_lector_tribunal(tribunal_id)) OR public.es_superadmin())
  WITH CHECK ((public.es_miembro_tribunal(tribunal_id) AND NOT public.es_lector_tribunal(tribunal_id)) OR public.es_superadmin());

CREATE POLICY "plantillas_plazo_delete" ON public.plantillas_plazo
  FOR DELETE TO authenticated
  USING ((public.es_miembro_tribunal(tribunal_id) AND NOT public.es_lector_tribunal(tribunal_id)) OR public.es_superadmin());

CREATE TABLE public.preferencias_lista_usuario (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id uuid NOT NULL DEFAULT auth.uid(),
  list_key text NOT NULL,
  cols_hidden jsonb,
  cols_custom jsonb,
  col_order jsonb,
  updated_at timestamptz DEFAULT now(),
  UNIQUE (usuario_id, list_key)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.preferencias_lista_usuario TO authenticated;
GRANT ALL ON public.preferencias_lista_usuario TO service_role;

ALTER TABLE public.preferencias_lista_usuario ENABLE ROW LEVEL SECURITY;

CREATE POLICY "preferencias_lista_select" ON public.preferencias_lista_usuario
  FOR SELECT TO authenticated USING (usuario_id = auth.uid());
CREATE POLICY "preferencias_lista_insert" ON public.preferencias_lista_usuario
  FOR INSERT TO authenticated WITH CHECK (usuario_id = auth.uid());
CREATE POLICY "preferencias_lista_update" ON public.preferencias_lista_usuario
  FOR UPDATE TO authenticated USING (usuario_id = auth.uid()) WITH CHECK (usuario_id = auth.uid());
CREATE POLICY "preferencias_lista_delete" ON public.preferencias_lista_usuario
  FOR DELETE TO authenticated USING (usuario_id = auth.uid());

CREATE OR REPLACE FUNCTION public.superadmin_ultimo_movimiento()
RETURNS TABLE(tribunal_id uuid, ultimo_movimiento timestamptz)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT v.tribunal_id,
         MAX(GREATEST(c.updated_at, c.created_at, e.ult)) AS ultimo_movimiento
  FROM public.causas c
  JOIN public.vocalias v ON v.id = c.vocalia_id
  LEFT JOIN (
    SELECT ev.causa_id,
           MAX(GREATEST(ev.created_at, ev.updated_at, ev.borrado_en)) AS ult
    FROM public.eventos ev
    GROUP BY ev.causa_id
  ) e ON e.causa_id = c.id
  WHERE public.es_superadmin()
  GROUP BY v.tribunal_id;
$$;

REVOKE EXECUTE ON FUNCTION public.superadmin_ultimo_movimiento() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.superadmin_ultimo_movimiento() TO authenticated, service_role;