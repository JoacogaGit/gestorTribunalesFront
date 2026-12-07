import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, FileText, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Checkbox } from "@/components/ui/checkbox";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useVocaliaActual } from "@/context/VocaliaContext";
import { useSoloLectura } from "@/hooks/useSoloLectura";
import { usePlantillasPlazo, type PlantillaPlazo } from "@/hooks/usePlantillasPlazo";
import { calcularVencimiento, hoyArgentina, TipoDias } from "@/lib/plazos";
import { formatLocalDate } from "@/lib/parseDate";
import type { EventoInput } from "@/hooks/useEventoMutations";

let cacheInhabiles: Set<string> | null = null;

interface Props { saving?: boolean; onCancel: () => void; onSubmit: (v: EventoInput) => void }

export default function PlazoFormInline({ saving, onCancel, onSubmit }: Props) {
  const [titulo, setTitulo] = useState("");
  const [dias, setDias] = useState("");
  const [tipo, setTipo] = useState<TipoDias>("habiles");
  const [inicio, setInicio] = useState(hoyArgentina());
  const [inhabiles, setInhabiles] = useState<Set<string> | null>(cacheInhabiles);
  const [guardarPlantilla, setGuardarPlantilla] = useState(false);
  const [nombrePlantilla, setNombrePlantilla] = useState("");
  const { vocalia } = useVocaliaActual();
  const soloLectura = useSoloLectura();
  const { plantillas, crear, borrar } = usePlantillasPlazo(vocalia?.tribunalId);

  const usarPlantilla = (p: PlantillaPlazo) => {
    setTitulo(p.titulo);
    setDias(String(p.dias));
    setTipo(p.tipo_dias);
    setInicio(hoyArgentina());
    setGuardarPlantilla(false);
  };

  const borrarPlantilla = (p: PlantillaPlazo) => {
    if (!window.confirm(`¿Borrar la plantilla "${p.nombre}"? Se borra para toda la oficina.`)) return;
    borrar.mutate(p.id, {
      onSuccess: () => toast.success("Plantilla borrada"),
      onError: () => toast.error("No se pudo borrar la plantilla"),
    });
  };

  useEffect(() => {
    if (cacheInhabiles) return;
    supabase.from("dias_inhabiles").select("fecha").then(({ data }) => {
      cacheInhabiles = new Set((data ?? []).map((r) => String(r.fecha).slice(0, 10)));
      setInhabiles(cacheInhabiles);
    });
  }, []);

  const n = parseInt(dias, 10);
  const valido = titulo.trim() && n > 0 && /^\d{4}-\d{2}-\d{2}$/.test(inicio);
  const venc = useMemo(
    () => (valido && (tipo === "corridos" || inhabiles) ? calcularVencimiento(inicio, n, tipo, inhabiles ?? new Set()) : null),
    [valido, inicio, n, tipo, inhabiles],
  );

  return (
    <form
      className="rounded-md border border-border bg-card p-3 space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (!venc) return;
        if (guardarPlantilla && !soloLectura) {
          const nombre = nombrePlantilla.trim() || titulo.trim();
          crear.mutate(
            { nombre, titulo: titulo.trim(), dias: n, tipo_dias: tipo },
            {
              onSuccess: () => toast.success(`Plantilla "${nombre}" guardada para la oficina`),
              onError: () => toast.error("No se pudo guardar la plantilla"),
            },
          );
        }
        onSubmit({
          titulo: titulo.trim(), tipo_evento: "Plazo",
          descripcion: `Plazo de ${n} días ${tipo === "habiles" ? "hábiles" : "corridos"} desde ${formatLocalDate(inicio)}`,
          fecha: venc, categoria_personalizada_id: null,
        });
      }}
    >
      {plantillas.length > 0 && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" size="sm" variant="outline" className="w-full justify-start">
              <FileText className="mr-1.5 h-3.5 w-3.5" /> Usar plantilla
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="max-h-[50vh] w-72 overflow-y-auto">
            <DropdownMenuLabel className="text-xs">Plantillas de la oficina</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {plantillas.map((p) => (
              <DropdownMenuItem key={p.id} onSelect={() => usarPlantilla(p)} className="flex items-center gap-2 text-sm">
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{p.nombre}</span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {p.dias} días {p.tipo_dias === "habiles" ? "hábiles" : "corridos"}
                  </span>
                </span>
                {!soloLectura && (
                  <button
                    type="button"
                    aria-label={`Borrar plantilla ${p.nombre}`}
                    className="rounded p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); borrarPlantilla(p); }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      <div className="space-y-1"><Label>Título</Label><Input value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Ej: Vence traslado" /></div>
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1"><Label>Cantidad de días</Label><Input type="number" min={1} value={dias} onChange={(e) => setDias(e.target.value)} /></div>
        <div className="space-y-1"><Label>Desde</Label><Input type="date" value={inicio} onChange={(e) => setInicio(e.target.value)} /></div>
      </div>
      <div className="flex gap-2">
        {(["habiles", "corridos"] as TipoDias[]).map((t) => (
          <Button key={t} type="button" size="sm" variant={tipo === t ? "default" : "outline"} onClick={() => setTipo(t)}>
            {t === "habiles" ? "Días hábiles" : "Días corridos"}
          </Button>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">
        {venc ? <>Vence el <strong className="text-foreground">{formatLocalDate(venc)}</strong></> : tipo === "habiles" && !inhabiles && valido ? "Calculando…" : "Completá título y días para ver el vencimiento."}
      </p>
      {!soloLectura && vocalia?.tribunalId && (
        <div className="space-y-2">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground">
            <Checkbox checked={guardarPlantilla} onCheckedChange={(v) => setGuardarPlantilla(v === true)} />
            Guardar como plantilla
          </label>
          {guardarPlantilla && (
            <Input
              value={nombrePlantilla}
              onChange={(e) => setNombrePlantilla(e.target.value)}
              placeholder={titulo.trim() ? `Nombre de la plantilla (por defecto: ${titulo.trim()})` : "Nombre de la plantilla"}
              aria-label="Nombre de la plantilla"
            />
          )}
        </div>
      )}
      <div className="flex justify-end gap-2">
        <Button type="button" size="sm" variant="ghost" onClick={onCancel}>Cancelar</Button>
        <Button type="submit" size="sm" disabled={!venc || saving}>{saving && <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />}Guardar plazo</Button>
      </div>
    </form>
  );
}
