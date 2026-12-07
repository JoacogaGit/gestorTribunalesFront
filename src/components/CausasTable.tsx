import { forwardRef, memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { emitCausasChanged } from "@/lib/causasBus";
import FilaSegura from "@/components/FilaSegura";
import { patchEstadoDesdeMenu } from "@/lib/reglasListas";
import { hoyArgentina } from "@/lib/terminacion";
import { guardarMemoriaVista, leerMemoriaVista } from "@/lib/memoriaVistaLista";
import { publicarVista, retirarVista } from "@/lib/vistaExportable";
import { cumpleFiltroEstadoSubestado, opcionesEstadoFiltro, opcionesSubestadoFiltro } from "@/lib/filtrosEstado";
import { ESTADOS_CON_SUBESTADOS, TIPOS_RECURSO_MENU, estadoPrincipalDb, patchSubestado } from "@/lib/subestadosPorEstado";
import { createPortal } from "react-dom";
import { useIsMobile } from "@/hooks/use-mobile";
import { Causa, getCaratula, getProximityColor, EstadoCausa, etiquetaEstadoLibertad } from "@/data/mockCausas";
import CausaDetail from "./CausaDetail";
import CausaFormDialog from "./forms/CausaFormDialog";
import { useSoloLectura } from "@/hooks/useSoloLectura";
import { useSubestadosTramite } from "@/hooks/useSubestadosTramite";
import { Pencil, Check, Search, Copy, Plus, X, ExternalLink, ChevronDown, MoveRight, Trash2, ArrowUp, ArrowDown, ArrowUpDown, Paperclip, Loader2, Palette, Eraser, Filter, Zap, Lock, LockOpen } from "lucide-react";
import { useCategoriasVocalia, useCausasConCategoria } from "@/hooks/useCategoriasVocalia";
import { useVocaliaActual } from "@/context/VocaliaContext";
import {
  Table, TableHeader, TableBody, TableHead, TableRow, TableCell,
} from "@/components/ui/table";
import { toast } from "sonner";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuLabel, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger, ContextMenuLabel, ContextMenuSeparator, ContextMenuSub, ContextMenuSubTrigger, ContextMenuSubContent,
} from "@/components/ui/context-menu";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useCausaMutations } from "@/hooks/useCausaMutations";
import { useProximasAnotacionesPorCausa } from "@/hooks/useProximasAnotacionesPorCausa";
import { getSemaforoText } from "@/lib/eventoMapper";
import { useListZoom, zoomTableClass } from "@/hooks/useListZoom";
import { useAuth } from "@/context/AuthContext";
import { cargarPrefsLista, guardarPrefsLista, type ColPropia, type PrefsLista } from "@/lib/preferenciasLista";
import { supabase } from "@/integrations/supabase/client";
import { fireCausaResync } from "@/lib/gcalSync";
import {
  DndContext, PointerSensor, useSensor, useSensors, closestCenter, DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext, horizontalListSortingStrategy, useSortable, arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { formatLocalDate, parseLocalTime } from "@/lib/parseDate";
import { expedienteSortKey } from "@/lib/expedienteSort";

const PALETA_COLORES: { hex: string; label: string }[] = [
  { hex: "#FCA5A5", label: "Rojo" },
  { hex: "#FDBA74", label: "Naranja" },
  { hex: "#FCD34D", label: "Amarillo" },
  { hex: "#86EFAC", label: "Verde" },
  { hex: "#7DD3FC", label: "Celeste" },
  { hex: "#93C5FD", label: "Azul" },
  { hex: "#C4B5FD", label: "Violeta" },
  { hex: "#F9A8D4", label: "Rosa" },
];

function SortableHead({
  id, children, className, onClick, title,
}: {
  id: string;
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  title?: string;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    cursor: isDragging ? "grabbing" : "grab",
  };
  return (
    <TableHead
      ref={setNodeRef}
      data-tour-column={id}
      style={style}
      className={className}
      onClick={onClick}
      title={title}
      {...attributes}
      {...listeners}
    >
      {children}
    </TableHead>
  );
}

const libertadBadge: Record<string, string> = {
  Detenido: "bg-alert-urgent/15 text-alert-urgent",
  Excarcelado: "bg-alert-ok/15 text-alert-ok",
  Rebelde: "bg-alert-warning/15 text-alert-warning",
  Paradero: "bg-alert-warning/15 text-alert-warning",
  SJP: "bg-alert-info/15 text-alert-info",
};

const DELITO_MAX_CARACTERES = 55;

/** Corta textos largos (delitos) en un límite legible, sin cortar una palabra a la mitad. */
function truncarTexto(texto: string | null | undefined, max: number): string {
  const t = (texto ?? "").trim();
  if (t.length <= max) return t;
  const corte = t.slice(0, max);
  const enPalabra = /\s/.test(t[max]);
  const base = enPalabra ? corte : (corte.replace(/\s+\S*$/, "") || corte);
  return `${base.trimEnd()}…`;
}

const estadosCausa: EstadoCausa[] = ["En trámite", "Delegada", "En juicio", "Terminada", "Queja en Corte", "Casación", "REX", "Apelación", "TSJ", "Para sacar sentencia", "Para comunicar"];

interface ColDef {
  key: string;
  label: string;
  render: (c: Causa) => React.ReactNode;
  cellClass?: string;
  headClass?: string;
  /** Function returning a value used for sorting. Numbers, strings or undefined. */
  sortValue?: (c: Causa) => string | number | undefined;
}

function fmtDate(d?: string) {
  return formatLocalDate(d);
}

interface Props {
  causas: Causa[];
  allCausas?: Causa[];
  title?: string;
  listKey?: string;
  vocalia?: number;
  onUpdateCausa?: (causa: Causa) => void;
  onDeleteCausa?: (id: string) => void;
  onCreateCausa?: (causa: Causa) => void;
  onImportCausa?: (causa: Causa) => void;
  /** Allow changing case status from context menu (used for "all" / dashboard view). */
  onChangeEstado?: (causa: Causa, nuevoEstado: EstadoCausa) => void;
  /** Refetch de la lista tras una mutación CRUD. */
  onMutated?: () => void;
  /** Click en el punto azul de "causa conexa" cuando hay match. */
  onNavigateToConexa?: (causaId: string) => void;
  /** Si está seteado y matchea una fila, abre su detalle automáticamente. */
  openCausaId?: string | null;
  /** Llamado cuando se consume el openCausaId. */
  onOpenedCausa?: () => void;
  /** Acción extra opcional que se agrega al menú contextual de cada fila. */
  extraRowAction?: { label: string; onClick: (causa: Causa) => void; destructive?: boolean };
  /** Si el usuario es admin de la oficina: habilita marcar/desmarcar causa secreta. */
  esAdmin?: boolean;
  /** Marcar/desmarcar una causa como secreta (solo admin). */
  onToggleSecreta?: (causa: Causa) => void;
  /** Listas personalizadas a las que se puede agregar la causa desde el menú contextual. */
  listasParaAsignar?: { id: string; nombre: string }[];
  /** Agregar la causa a una lista personalizada. */
  onAsignarALista?: (causa: Causa, listaId: string) => void;
  /** Clave de columna que se mueve temporalmente al 3er lugar (después de N° y Carátula). */
  priorityColumnKey?: string | null;
  /** Modo compacto: más filas visibles, menos alto por fila. */
  compact?: boolean;
  /** Hide the duplicate status controls only in the dashboard toolbar. */
  ocultarFiltrosEstado?: boolean;
}

const PAGE_SIZE = 100;

interface CausaRowProps {
  causa: Causa;
  index: number;
  rowColor: string | null;
  visibleColumns: ColDef[];
  onOpen: (causa: Causa) => void;
}

const CausaRow = memo(forwardRef<HTMLTableRowElement, CausaRowProps & React.HTMLAttributes<HTMLTableRowElement>>(
  ({ causa, index, rowColor, visibleColumns, onOpen, ...rest }, ref) => (
    <TableRow
      ref={ref}
      {...rest}
      className={`cursor-pointer hover:bg-primary/5 transition-colors ${causa.secreta ? "causa-secreta-row" : ""}`}
      style={rowColor ? { backgroundColor: rowColor, color: "#111827" } : undefined}
      onClick={(e) => { rest.onClick?.(e); onOpen(causa); }}
    >
      <TableCell className="text-right pr-2 text-[11px] tabular-nums w-10" style={rowColor ? { color: "inherit", opacity: 0.7 } : undefined}>{index}</TableCell>
      {visibleColumns.map((col) => (
        <TableCell key={col.key} className={col.cellClass} style={rowColor ? { color: "inherit" } : undefined}>{col.render(causa)}</TableCell>
      ))}
    </TableRow>
  ),
));
CausaRow.displayName = "CausaRow";

export default function CausasTable({
  causas, allCausas, title, listKey, vocalia = 1,
  onUpdateCausa, onDeleteCausa, onCreateCausa, onImportCausa, onChangeEstado, onMutated,
  onNavigateToConexa, openCausaId, onOpenedCausa, extraRowAction, priorityColumnKey,
  esAdmin = false, onToggleSecreta, listasParaAsignar, onAsignarALista,
  compact = false, ocultarFiltrosEstado = false,
}: Props) {
  const { vocalia: vocaliaActual } = useVocaliaActual();
  // Memoria de la vista (búsqueda, filtros, orden, página, scroll) por espacio + lista.
  const memoriaKey = listKey ? `${vocaliaActual?.id ?? "-"}:${listKey}` : null;
  const memoriaInicial = useMemo(() => leerMemoriaVista(memoriaKey), [memoriaKey]);
  const [selected, setSelected] = useState<Causa | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const [customTitle, setCustomTitle] = useState(title || "");
  const [search, setSearch] = useState(memoriaInicial.search ?? "");
  const [searchFocus, setSearchFocus] = useState(false);
  const [sortBy, setSortBy] = useState<{ key: string; dir: "asc" | "desc" } | null>(memoriaInicial.sortBy ?? null);
  const [confirmDelete, setConfirmDelete] = useState<Causa | null>(null);
  const muts = useCausaMutations();
  const { zoom } = useListZoom();
  const { user } = useAuth();
  const [categoriaFiltroId, setCategoriaFiltroId] = useState<string | null>(memoriaInicial.categoriaFiltroId ?? null);
  const { categorias: categoriasVocalia } = useCategoriasVocalia(vocaliaActual?.id ?? null);
  const { ids: causasIdsConCategoria } = useCausasConCategoria(categoriaFiltroId);
  const categoriaFiltroNombre = categoriasVocalia.find((c) => c.id === categoriaFiltroId)?.nombre_categoria;

  const isMobile = useIsMobile();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const soloLectura = useSoloLectura();
  const { subestados } = useSubestadosTramite(vocaliaActual?.id ?? null);
  const [subestadosFiltro, setSubestadosFiltro] = useState<string[]>(memoriaInicial.subestadosFiltro ?? []);
  const toggleSubestadoFiltro = (nombre: string) =>
    setSubestadosFiltro((prev) => prev.includes(nombre) ? prev.filter((n) => n !== nombre) : [...prev, nombre]);
  const [estadosFiltro, setEstadosFiltro] = useState<string[]>(memoriaInicial.estadosFiltro ?? []);
  const toggleEstadoFiltro = (nombre: string) =>
    setEstadosFiltro((prev) => prev.includes(nombre) ? prev.filter((n) => n !== nombre) : [...prev, nombre]);
  const opcionesEstado = useMemo(() => {
    const base = opcionesEstadoFiltro(causas);
    // Mantener visibles los estados ya elegidos aunque hoy no haya causas con ellos.
    return [...base, ...estadosFiltro.filter((e) => !base.includes(e))];
  }, [causas, estadosFiltro]);
  const opcionesSubestado = useMemo(() => {
    const base = opcionesSubestadoFiltro(subestados.map((s) => s.nombre), causas);
    return [...base, ...subestadosFiltro.filter((e) => !base.includes(e))];
  }, [subestados, causas, subestadosFiltro]);
  const [duplicarDe, setDuplicarDe] = useState<Causa | null>(null);
  useEffect(() => {
    guardarMemoriaVista(memoriaKey, { search, sortBy, categoriaFiltroId, subestadosFiltro, estadosFiltro });
  }, [memoriaKey, search, sortBy, categoriaFiltroId, subestadosFiltro, estadosFiltro]);


  // Override local de colores (optimistic). Sobreescribe c.colorDestacado.
  const [localColors, setLocalColors] = useState<Record<string, string | null>>({});
  const colorOf = (c: Causa): string | null =>
    c.id in localColors ? localColors[c.id] : (c.colorDestacado ?? null);

  const handleSetColor = async (c: Causa, nuevoColor: string | null) => {
    const previo = colorOf(c);
    setLocalColors((m) => ({ ...m, [c.id]: nuevoColor }));
    const { error } = await supabase
      .from("causas")
      .update({ color_destacado: nuevoColor })
      .eq("id", c.id);
    if (error) {
      // Revertir
      setLocalColors((m) => ({ ...m, [c.id]: previo }));
      toast.error(`No se pudo guardar el color: ${error.message}`);
      return;
    }
    emitCausasChanged();
  };

  // Cambio de estado desde el click derecho: se guarda y todas las listas se refrescan al instante.
  const handleCambiarEstado = async (c: Causa, nuevo: EstadoCausa) => {
    const patch = patchEstadoDesdeMenu(nuevo);
    if (!patch) return;
    if (patch.estado_causa === "terminada" && !c.fechaTerminacion) patch.fecha_terminacion = hoyArgentina();
    const { data: ses } = await supabase.auth.getSession();
    const uid = ses.session?.user.id ?? null;
    if (uid) patch.modificado_por = uid;
    const { error } = await supabase.from("causas").update(patch as never).eq("id", c.id);
    if (error) {
      toast.error(`No se pudo cambiar el estado: ${error.message}`);
      return;
    }
    toast.success(`Estado: ${nuevo}`);
    fireCausaResync(c.id);
    emitCausasChanged();
    onMutated?.();
  };


  /** Guarda un cambio hecho desde el click derecho y refresca todas las listas. */
  const guardarPatchMenu = async (c: Causa, patch: Record<string, unknown>, mensaje: string) => {
    const { data: ses } = await supabase.auth.getSession();
    const uid = ses.session?.user.id ?? null;
    if (uid) patch.modificado_por = uid;
    const { error } = await supabase.from("causas").update(patch as never).eq("id", c.id);
    if (error) { toast.error(`No se pudo guardar: ${error.message}`); return; }
    toast.success(mensaje);
    fireCausaResync(c.id);
    emitCausasChanged();
    onMutated?.();
  };

  const handleEditarSubestado = (c: Causa, estadoDestino: string, nombre: string) => {
    const patch = patchSubestado(c, estadoDestino, nombre, subestados);
    const etiquetaEstado = ESTADOS_CON_SUBESTADOS.find((e) => e.value === estadoDestino)?.label ?? estadoDestino;
    const quitado = !patch.estado_causa && !patch.subestados.includes(nombre);
    void guardarPatchMenu(c, { ...patch }, quitado ? `Subestado quitado: ${nombre}` : `${etiquetaEstado} · ${nombre}`);
  };

  const handleTipoRecurso = (c: Causa, tipo: string, etiqueta: string) => {
    const patch: Record<string, unknown> = { estado_causa: "recurso", tipo_recurso: tipo };
    if (estadoPrincipalDb(c.estadoCausa) !== "recurso") {
      const deRecurso = new Set(subestados.filter((s) => s.estado_causa === "recurso").map((s) => s.nombre));
      patch.subestados = (c.subestados ?? []).filter((s) => deRecurso.has(s));
    }
    void guardarPatchMenu(c, patch, `Recurso · ${etiqueta}`);
  };

  // Sensor de drag (distance 5 permite que el click siga funcionando para ordenar).
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  // Próximas anotaciones (eventos con fecha) por causa.
  // Solo de las causas de la página visible (no de toda la oficina de golpe).
  const [causaIds, setCausaIds] = useState<string[]>([]);
  const { map: proximasMap } = useProximasAnotacionesPorCausa(causaIds);

  // Auto-abrir detalle cuando navegan desde una causa conexa.
  useEffect(() => {
    if (!openCausaId) return;
    const found = causas.find((c) => c.id === openCausaId);
    if (found) {
      setSelected(found);
      onOpenedCausa?.();
    }
  }, [openCausaId, causas, onOpenedCausa]);

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    const r = await muts.borrarCausa(confirmDelete.id);
    if (r.ok !== true) { toast.error(r.error); return; }
    toast.success("Causa eliminada");
    setConfirmDelete(null);
    onMutated?.();
  };

  const allColumns: ColDef[] = useMemo(() => [
    {
      key: "numero",
      label: "N° Causa",
      headClass: "whitespace-nowrap",
      cellClass: "font-mono text-sm font-bold whitespace-nowrap",
      sortValue: (c) => expedienteSortKey(c.numero),
      render: (c) => {
        const conexaId = c.causaConexaId ?? null;
        const conexaTexto = c.causaConexaTexto ?? null;
        const hasConexa = !!(conexaId || conexaTexto);
        const hasPdf = (c.adjuntos || []).length > 0;
        const numEl = c.link
          ? <a href={c.link} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="text-primary hover:underline inline-flex items-center gap-1">{c.numero}<ExternalLink className="w-3 h-3" /></a>
          : <span className="text-primary">{c.numero}</span>;
        return (
          <div className="flex items-center gap-1.5">
            {numEl}
            {c.flagrancia && (
              <span
                title="Causa en flagrancia"
                className="inline-flex items-center gap-0.5 rounded-full bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-amber-600 dark:text-amber-400"
              >
                <Zap className="w-2.5 h-2.5" /> FLAG
              </span>
            )}
            {c.violenciaGenero && (
              <span title={`Violencia de género (Ley 26.485)${c.tiposViolenciaGenero?.length ? " · " + c.tiposViolenciaGenero.join(", ") : ""}`} className="inline-flex items-center rounded-full bg-fuchsia-500/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-fuchsia-600 dark:text-fuchsia-400">VG</span>
            )}
            {c.delegada && (
              <span title={c.estadoCausa === "Terminada" ? "Delegada que terminó" : "Causa delegada"} className="inline-flex items-center rounded-full bg-sky-500/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-sky-600 dark:text-sky-400">
                {c.estadoCausa === "Terminada" ? "DELEG · TERMINÓ" : "DELEG"}
              </span>
            )}
            {c.art196bis && (
              <span title="196bis / NN" className="inline-flex items-center rounded-full bg-violet-500/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-violet-600 dark:text-violet-400">
                196BIS
              </span>
            )}
            {c.secreta && (
              <span title="Causa secreta: solo la ve el administrador" className="inline-flex items-center gap-0.5 rounded-full bg-slate-500/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                <Lock className="w-2.5 h-2.5" /> SECRETA
              </span>
            )}
            {hasConexa && (
              <TooltipProvider delayDuration={150}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (conexaId && onNavigateToConexa) onNavigateToConexa(conexaId);
                      }}
                      disabled={!conexaId}
                      className={`w-2 h-2 rounded-full bg-sky-400 ring-1 ring-sky-400/40 ${conexaId ? "cursor-pointer hover:ring-2 hover:ring-sky-400/70" : "cursor-help"} disabled:cursor-help`}
                      aria-label="Causa conexa"
                    />
                  </TooltipTrigger>
                  <TooltipContent side="top" className="text-xs">
                    {conexaId
                      ? <span>Conexa con: <span className="font-mono">{conexaTexto || "(vinculada)"}</span> — clic para abrir</span>
                      : <span>Conexa: <span className="font-mono">{conexaTexto}</span></span>}
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
            {hasPdf && (
              <TooltipProvider delayDuration={150}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Paperclip className="w-3 h-3 text-muted-foreground" onClick={(e) => e.stopPropagation()} />
                  </TooltipTrigger>
                  <TooltipContent side="top" className="text-xs">
                    {(c.adjuntos || []).length} archivo(s) PDF
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </div>
        );
      },
    },
    {
      key: "numeroInterno",
      label: "N° Interno",
      headClass: "whitespace-nowrap",
      cellClass: "font-mono text-xs whitespace-nowrap",
      sortValue: (c) => c.numeroInterno ?? "",
      render: (c) => c.numeroInterno
        ? <span className="text-muted-foreground">{c.numeroInterno}</span>
        : <span className="text-muted-foreground/60">—</span>,
    },
    {
      key: "despachante",
      label: "Despachante",
      headClass: "whitespace-nowrap w-20 text-center",
      cellClass: "text-xs font-mono text-center whitespace-nowrap",
      sortValue: (c) => c.despachante ?? "",
      render: (c) => c.despachante
        ? <span className="inline-block px-1.5 py-0.5 rounded bg-muted/60 text-foreground/80">{c.despachante}</span>
        : <span className="text-muted-foreground/60">—</span>,
    },

    {
      key: "caratula", label: "Carátula",
      cellClass: "text-[15px] font-semibold text-foreground max-w-[250px] break-words whitespace-normal align-top",
      sortValue: (c) => listKey === "detenidos" ? (c.imputados[0]?.nombre ?? "") : getCaratula(c),
      render: (c) => {
        const texto = listKey === "detenidos" ? (c.imputados[0]?.nombre || "—") : getCaratula(c);
        return c.link
          ? <span className="line-clamp-2"><a href={c.link} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="hover:underline inline-flex items-baseline gap-1">{texto}<ExternalLink className="w-3 h-3 shrink-0 opacity-70" /></a></span>
          : <span className="line-clamp-2">{texto}</span>;
      },
    },
    {
      key: "delito", label: "Delito",
      cellClass: "text-xs text-muted-foreground max-w-[250px] break-words whitespace-normal align-top",
      sortValue: (c) => c.delito,
      render: (c) => <span title={c.delito}>{truncarTexto(c.delito, DELITO_MAX_CARACTERES)}</span>,
    },
    {
      key: "libertad", label: "Libertad",
      cellClass: "max-w-[180px] align-top",
      sortValue: (c) => etiquetaEstadoLibertad((c.imputados ?? [])[0]?.estadoLibertad),
      render: (c) => {
        const imputados = c.imputados ?? [];
        if (imputados.length === 0) return <span className="text-muted-foreground/60">—</span>;
        return (
          <div className="flex flex-wrap gap-1">
            {imputados.map((imp, i) => (
              <span key={i} title={imp.nombre || undefined} className={`text-[10px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap ${libertadBadge[imp.estadoLibertad] ?? "bg-muted text-muted-foreground"}`}>{etiquetaEstadoLibertad(imp.estadoLibertad)}</span>
            ))}
          </div>
        );
      },
    },
    { key: "estado", label: "Estado", cellClass: "text-xs text-foreground max-w-[120px] break-words whitespace-normal align-top", sortValue: (c) => c.estadoCausa, render: (c) => c.estadoCausa },
    {
      key: "subestado", label: "Subestado",
      headClass: "whitespace-nowrap",
      cellClass: "text-xs text-muted-foreground max-w-[140px] break-words whitespace-normal align-top",
      sortValue: (c) => (c.subestados ?? []).join(", "),
      render: (c) => (c.subestados ?? []).length > 0
        ? (
          <div className="flex flex-wrap gap-1">
            {(c.subestados ?? []).map((s) => (
              <span key={s} className="inline-block px-1.5 py-0.5 rounded bg-muted/60 text-foreground/80 text-[10px]">{s}</span>
            ))}
          </div>
        )
        : <span className="text-muted-foreground/60">—</span>,
    },
    {
      key: "firmante", label: "Firmante",
      cellClass: "text-xs text-muted-foreground max-w-[160px] break-words whitespace-normal align-top",
      sortValue: (c) => c.firmante ?? "",
      render: (c) => c.firmante ? c.firmante : <span className="text-muted-foreground/60">—</span>,
    },
    {
      key: "modoInicio", label: "Modo de inicio", headClass: "whitespace-nowrap",
      cellClass: "text-xs text-muted-foreground whitespace-nowrap",
      sortValue: (c) => c.modoInicio ?? "",
      render: (c) => c.modoInicio
        ? <span className="inline-block px-1.5 py-0.5 rounded bg-muted/60 text-foreground/80">{c.modoInicio}</span>
        : <span className="text-muted-foreground/60">—</span>,
    },
    {
      key: "fiscaliaInterviniente", label: "Fiscalía interviniente",
      cellClass: "text-xs text-muted-foreground max-w-[180px] break-words whitespace-normal align-top",
      sortValue: (c) => c.fiscaliaInterviniente ?? "",
      render: (c) => c.fiscaliaInterviniente ? c.fiscaliaInterviniente : <span className="text-muted-foreground/60">—</span>,
    },
    {
      key: "ultimoMovimiento", label: "Último movimiento", headClass: "whitespace-nowrap",
      cellClass: "text-xs text-muted-foreground whitespace-nowrap",
      sortValue: (c) => parseLocalTime(c.ultimoMovimiento) || Number.MAX_SAFE_INTEGER,
      render: (c) => c.ultimoMovimiento ? fmtDate(c.ultimoMovimiento) : <span className="text-muted-foreground/60">—</span>,
    },
    {
      key: "modoTerminacion", label: "Modo de terminación", headClass: "whitespace-nowrap",
      cellClass: "text-xs text-muted-foreground max-w-[180px] break-words whitespace-normal align-top",
      sortValue: (c) => c.modoTerminacion ?? "",
      render: (c) => c.modoTerminacion ? c.modoTerminacion : <span className="text-muted-foreground/60">—</span>,
    },
    {
      key: "fechaTerminacion", label: "Fecha de terminación", headClass: "whitespace-nowrap",
      cellClass: "text-xs text-muted-foreground whitespace-nowrap",
      sortValue: (c) => parseLocalTime(c.fechaTerminacion) || Number.MAX_SAFE_INTEGER,
      render: (c) => c.fechaTerminacion ? fmtDate(c.fechaTerminacion) : <span className="text-muted-foreground/60">—</span>,
    },
    { key: "defensor", label: "Defensor", cellClass: "text-xs text-muted-foreground max-w-[200px] break-words whitespace-normal align-top", sortValue: (c) => c.imputados[0]?.defensor.nombre || "", render: (c) => c.imputados[0]?.defensor.nombre || "—" },
    { key: "lugarDetencion", label: "Lugar de detención", cellClass: "text-xs text-muted-foreground max-w-[180px] break-words whitespace-normal align-top", sortValue: (c) => c.imputados[0]?.lugarDetencion || "", render: (c) => c.imputados.map((i) => i.lugarDetencion).filter(Boolean).join(", ") || "—" },

    {
      key: "tipoProceso", label: "Tipo",
      headClass: "whitespace-nowrap w-12 text-center",
      cellClass: "text-[10px] text-center font-semibold whitespace-nowrap",
      sortValue: (c) => c.tipoProceso || "",
      render: (c) => {
        if (!c.tipoProceso) return <span className="text-muted-foreground">—</span>;
        const label = c.tipoProceso === "unipersonal" ? "UNIP" : "COL";
        return <span className="inline-block px-1.5 py-0.5 rounded bg-muted/60 text-foreground/80">{label}</span>;
      },
    },
    {
      key: "fechaIngreso", label: "Fecha de ingreso", headClass: "whitespace-nowrap",
      cellClass: "text-xs text-muted-foreground whitespace-nowrap",
      sortValue: (c) => parseLocalTime(c.fechaIngreso),
      render: (c) => c.fechaIngreso ? fmtDate(c.fechaIngreso) : <span className="text-muted-foreground/60">—</span>,
    },
    {
      key: "prescripcion", label: "Prescripción", headClass: "whitespace-nowrap",
      sortValue: (c) => {
        const all = [c.fechaPrescripcion, ...(c.fechasPrescripcionExtra || []).map((f) => f.fecha)].filter(Boolean);
        const future = all.map((d) => parseLocalTime(d)).sort((a, b) => a - b);
        return future[0] ?? Number.MAX_SAFE_INTEGER;
      },
      render: (c) => {
        const all = [c.fechaPrescripcion, ...(c.fechasPrescripcionExtra || []).map((f) => f.fecha)].filter(Boolean);
        if (all.length === 0) return <span className="text-xs text-muted-foreground">—</span>;
        return (
          <div className="space-y-0.5 text-xs whitespace-nowrap">
            {all.map((f, i) => (
              <div key={i} className={getProximityColor(f)}>{fmtDate(f)}</div>
            ))}
          </div>
        );
      },
    },
    {
      key: "pp", label: "PP Vence", headClass: "whitespace-nowrap",
      sortValue: (c) => parseLocalTime(c.fechaVencimientoPP),
      render: (c) => (
        <span className={`text-xs whitespace-nowrap ${c.fechaVencimientoPP ? getProximityColor(c.fechaVencimientoPP) : "text-muted-foreground"}`}>
          {fmtDate(c.fechaVencimientoPP)}
          {c.fechaVencimientoPP && c.fechaVencimientoPPCalculado && (
            <span className="ml-1 text-[10px] font-normal text-muted-foreground/70" title="Calculado automáticamente: fecha de detención + 2 años">(calc.)</span>
          )}
        </span>
      ),
    },
    {
      key: "vtoPena",
      label: "Vto. Pena",
      headClass: "whitespace-nowrap",
      sortValue: (c: Causa) => {
        const fechas = c.imputados
          .map((i) => i.fechaVencimientoPena)
          .filter((f): f is string => !!f)
          .map((f) => parseLocalTime(f));
        return fechas.length ? Math.min(...fechas) : Number.MAX_SAFE_INTEGER;
      },
      render: (c: Causa) => {
        const items = c.imputados
          .map((i) => ({ nombre: i.nombre, fecha: i.fechaVencimientoPena, nota: i.vencimientoPenaNota }))
          .filter((x): x is { nombre: string; fecha: string; nota: string | undefined } => !!x.fecha);
        if (items.length === 0) return <span className="text-xs text-muted-foreground">—</span>;
        items.sort((a, b) => parseLocalTime(a.fecha) - parseLocalTime(b.fecha));
        return (
          <div className="space-y-0.5 text-xs whitespace-nowrap max-h-[48px] overflow-hidden">
            {items.map((it, i) => (
              <div key={i}>
                <div className={getProximityColor(it.fecha)}>{fmtDate(it.fecha)}</div>
                {it.nota && <div className="max-w-[180px] whitespace-normal break-words text-[10px] leading-tight text-muted-foreground">{it.nota}</div>}
              </div>
            ))}
          </div>
        );
      },
    },
    {
      key: "otrosIntervinientes", label: "Otros intervinientes",
      cellClass: "text-xs text-muted-foreground max-w-[200px] break-words whitespace-normal align-top",
      sortValue: (c) => (c.otrosIntervinientes || []).map((o) => o.nombre).join(", "),
      render: (c) => (c.otrosIntervinientes && c.otrosIntervinientes.length > 0)
        ? <div className="space-y-0.5 max-h-[48px] overflow-hidden">{c.otrosIntervinientes.map((o, i) => <div key={i}><span className="font-medium text-foreground/80">{o.rol}:</span> {o.nombre}</div>)}</div>
        : <span className="text-muted-foreground">—</span>,
    },
    {
      key: "eventosConFecha", label: "Eventos con fecha", headClass: "whitespace-nowrap",
      sortValue: (c) => {
        const p = proximasMap.get(c.id)?.proximaConFecha;
        return p ? parseLocalTime(p.fecha_hora) : Number.MAX_SAFE_INTEGER;
      },
      render: (c) => {
        const r = proximasMap.get(c.id);
        const p = r?.proximaConFecha;
        const legacy = c.agenda || [];
        if (!p && legacy.length === 0) return <span className="text-xs text-muted-foreground">—</span>;
        return (
          <div className="space-y-0.5 text-xs">
            {p && (
              <div className="flex items-center gap-1.5 whitespace-nowrap">
                <span className="truncate max-w-[140px]">
                  {p.titulo.length > 22 ? `${p.titulo.slice(0, 22)}…` : p.titulo}
                </span>
                <span className={getSemaforoText(p.fecha_hora)}>
                  {fmtDate(p.fecha_hora)}
                </span>
                {r && r.totalConFecha > 1 && (
                  <span className="text-[10px] text-muted-foreground bg-muted/60 rounded px-1">+{r.totalConFecha - 1}</span>
                )}
              </div>
            )}
            {legacy.map((ag, i) => (
              <div key={i} className={getProximityColor(ag.fecha)}>
                {ag.texto.substring(0, 20)}{ag.texto.length > 20 ? "…" : ""} — {fmtDate(ag.fecha)}
              </div>
            ))}
          </div>
        );
      },
    },
    {
      key: "notas", label: "Notas", headClass: "whitespace-nowrap",
      sortValue: (c) => {
        const s = proximasMap.get(c.id)?.proximaSinFecha;
        return s ? -new Date(s.created_at).getTime() : Number.MAX_SAFE_INTEGER;
      },
      render: (c) => {
        const r = proximasMap.get(c.id);
        const s = r?.proximaSinFecha;
        if (!s) return <span className="text-xs text-muted-foreground">—</span>;
        return (
          <div className="flex items-center gap-1.5 text-xs whitespace-nowrap">
            <span className="truncate max-w-[160px]">
              {s.titulo.length > 26 ? `${s.titulo.slice(0, 26)}…` : s.titulo}
            </span>
            {r && r.totalSinFecha > 1 && (
              <span className="text-[10px] text-muted-foreground bg-muted/60 rounded px-1">+{r.totalSinFecha - 1}</span>
            )}
          </div>
        );
      },
    },
  ], [listKey, onNavigateToConexa, proximasMap]);

  const storageKey = listKey ? `cols-hidden-${listKey}` : null;
  const customColsKey = listKey ? `cols-custom-${listKey}` : null;
  const initialHidden = (() => {
    if (!storageKey) return new Set<string>(["numeroInterno"]);
    const raw = localStorage.getItem(storageKey);
    let set: Set<string>;
    try { set = new Set<string>(JSON.parse(raw || "[]")); } catch { set = new Set<string>(); }
    // One-time migration: "numeroInterno" comienza OCULTA por default.
    const migKey = `${storageKey}:numeroInterno-default-applied`;
    if (raw === null || !localStorage.getItem(migKey)) {
      set.add("numeroInterno");
      localStorage.setItem(storageKey, JSON.stringify([...set]));
      localStorage.setItem(migKey, "1");
    }
    return set;
  })();

  const initialCustom = (() => {
    if (!customColsKey) return [] as { key: string; label: string }[];
    try { return JSON.parse(localStorage.getItem(customColsKey) || "[]"); } catch { return []; }
  })();
  const [hiddenCols, setHiddenCols] = useState<Set<string>>(initialHidden);
  const [customCols, setCustomCols] = useState<{ key: string; label: string }[]>(initialCustom);
  const [showAddCol, setShowAddCol] = useState(false);
  const [newColLabel, setNewColLabel] = useState("");

  // Las preferencias de columnas se guardan por usuario en la base; localStorage queda como caché.
  const prefsTocadas = useRef(false);
  const guardarPrefs = (patch: Partial<PrefsLista>) => {
    prefsTocadas.current = true;
    if (listKey && user?.id) guardarPrefsLista(user.id, listKey, patch);
  };

  const persistCustomCols = (next: { key: string; label: string }[]) => {
    setCustomCols(next);
    if (customColsKey) localStorage.setItem(customColsKey, JSON.stringify(next));
    guardarPrefs({ cols_custom: next });
  };

  const addCustomCol = () => {
    const label = newColLabel.trim();
    if (!label) return;
    const key = `custom-${Date.now()}`;
    persistCustomCols([...customCols, { key, label }]);
    setNewColLabel("");
    setShowAddCol(false);
    toast.success(`Categoría "${label}" agregada`);
  };

  const removeCustomCol = (key: string) => persistCustomCols(customCols.filter((c) => c.key !== key));

  const toggleCol = (key: string) => {
    const next = new Set(hiddenCols);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    setHiddenCols(next);
    if (storageKey) localStorage.setItem(storageKey, JSON.stringify([...next]));
    guardarPrefs({ cols_hidden: [...next] });
  };

  const customColDefs: ColDef[] = useMemo(() => customCols.map((cc) => ({
    key: cc.key,
    label: cc.label,
    cellClass: "text-xs text-muted-foreground max-w-[200px] break-words whitespace-normal align-top",
    sortValue: (c) => (c.extra?.[cc.key] || "").toString(),
    render: (c) => {
      const val = c.extra?.[cc.key] || "";
      return (
        <input
          defaultValue={val}
          onClick={(e) => e.stopPropagation()}
          onBlur={(e) => {
            const v = e.target.value;
            if (v === val) return;
            const extra = { ...(c.extra || {}), [cc.key]: v };
            onUpdateCausa?.({ ...c, extra });
          }}
          placeholder="—"
          className="w-full bg-transparent text-xs text-foreground placeholder:text-muted-foreground outline-none focus:ring-1 focus:ring-primary rounded px-1 py-0.5"
        />
      );
    },
  })), [customCols, onUpdateCausa]);

  const fullColumns = useMemo(() => [...allColumns, ...customColDefs], [allColumns, customColDefs]);

  // ===== Orden personalizado de columnas por usuario (localStorage) =====
  const columnOrderKey = listKey && user?.id ? `column-order:${listKey}:${user.id}` : null;
  const [columnOrder, setColumnOrder] = useState<string[]>(() => {
    if (!columnOrderKey) return [];
    try { return JSON.parse(localStorage.getItem(columnOrderKey) || "[]"); } catch { return []; }
  });
  // Re-cargar si cambia el listKey o el user.
  useEffect(() => {
    if (!columnOrderKey) { setColumnOrder([]); return; }
    try { setColumnOrder(JSON.parse(localStorage.getItem(columnOrderKey) || "[]")); }
    catch { setColumnOrder([]); }
  }, [columnOrderKey]);

  // Al abrir la lista: traer las preferencias guardadas del usuario. Si todavía no
  // tiene, se suben una sola vez las que había en este dispositivo.
  useEffect(() => {
    if (!listKey || !user?.id) return;
    const uid = user.id;
    let cancelado = false;
    prefsTocadas.current = false;
    const leerLocal = <T,>(k: string | null, def: T): T => {
      if (!k) return def;
      try { return JSON.parse(localStorage.getItem(k) || "null") ?? def; } catch { return def; }
    };
    cargarPrefsLista(listKey).then((prefs) => {
      if (cancelado || prefs === undefined || prefsTocadas.current) return;
      const kHidden = `cols-hidden-${listKey}`;
      const kCustom = `cols-custom-${listKey}`;
      const kOrder = `column-order:${listKey}:${uid}`;
      if (prefs === null) {
        guardarPrefsLista(uid, listKey, {
          cols_hidden: leerLocal<string[]>(kHidden, []),
          cols_custom: leerLocal<ColPropia[]>(kCustom, []),
          col_order: leerLocal<string[]>(kOrder, []),
        });
        return;
      }
      if (prefs.cols_hidden) {
        setHiddenCols(new Set(prefs.cols_hidden));
        localStorage.setItem(kHidden, JSON.stringify(prefs.cols_hidden));
      }
      if (prefs.cols_custom) {
        setCustomCols(prefs.cols_custom);
        localStorage.setItem(kCustom, JSON.stringify(prefs.cols_custom));
      }
      if (prefs.col_order) {
        setColumnOrder(prefs.col_order);
        localStorage.setItem(kOrder, JSON.stringify(prefs.col_order));
      }
    });
    return () => { cancelado = true; };
  }, [listKey, user?.id]);

  const orderedFullColumns = useMemo(() => {
    if (columnOrder.length === 0) return fullColumns;
    const byKey = new Map(fullColumns.map((c) => [c.key, c]));
    const ordered: ColDef[] = [];
    for (const k of columnOrder) {
      const col = byKey.get(k);
      if (col) { ordered.push(col); byKey.delete(k); }
    }
    // Append columnas nuevas (no incluidas en el orden guardado) al final.
    for (const col of fullColumns) if (byKey.has(col.key)) ordered.push(col);
    return ordered;
  }, [fullColumns, columnOrder]);

  const visibleColumns = useMemo(() => {
    const cols = orderedFullColumns.filter((c) => !hiddenCols.has(c.key));
    if (!priorityColumnKey) return cols;
    const idx = cols.findIndex((c) => c.key === priorityColumnKey);
    let col: ColDef | undefined;
    if (idx === -1) {
      // La columna está oculta: la mostramos temporalmente mientras dure el filtro.
      col = orderedFullColumns.find((c) => c.key === priorityColumnKey);
      if (!col) return cols;
    } else {
      [col] = cols.splice(idx, 1);
    }
    // Insertar en 3er lugar (después de N° de expediente y carátula) si esas columnas existen.
    const target = Math.min(2, cols.length);
    cols.splice(target, 0, col);
    return cols;
  }, [orderedFullColumns, hiddenCols, priorityColumnKey]);
  const displayTitle = customTitle || title;

  const handleDragEndColumn = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const currentOrder = visibleColumns.map((c) => c.key);
    const oldIdx = currentOrder.indexOf(String(active.id));
    const newIdx = currentOrder.indexOf(String(over.id));
    if (oldIdx < 0 || newIdx < 0) return;
    const reorderedVisible = arrayMove(currentOrder, oldIdx, newIdx);
    // Construir orden completo: visibles reordenadas + ocultas en su posición original relativa al final.
    const hiddenKeys = orderedFullColumns.filter((c) => hiddenCols.has(c.key)).map((c) => c.key);
    const next = [...reorderedVisible, ...hiddenKeys];
    setColumnOrder(next);
    if (columnOrderKey) localStorage.setItem(columnOrderKey, JSON.stringify(next));
    guardarPrefs({ col_order: next });
  };

  const handleHeaderSort = (key: string) => {
    if (sortBy?.key === key) {
      if (sortBy.dir === "asc") setSortBy({ key, dir: "desc" });
      else setSortBy(null);
    } else {
      setSortBy({ key, dir: "asc" });
    }
  };

  const filtered = causas.filter((c) => {
    if (categoriaFiltroId && !causasIdsConCategoria.has(c.id)) return false;
    if (!cumpleFiltroEstadoSubestado(c, estadosFiltro, subestadosFiltro)) return false;
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      c.numero.toLowerCase().includes(q) ||
      getCaratula(c).toLowerCase().includes(q) ||
      c.delito.toLowerCase().includes(q) ||
      c.imputados.some((i) => i.nombre.toLowerCase().includes(q))
    );
  });

  const sorted = (() => {
    if (!sortBy) return filtered;
    const col = fullColumns.find((c) => c.key === sortBy.key);
    if (!col?.sortValue) return filtered;
    const arr = [...filtered];
    arr.sort((a, b) => {
      const va = col.sortValue!(a);
      const vb = col.sortValue!(b);
      if (va === undefined || va === null) return 1;
      if (vb === undefined || vb === null) return -1;
      if (typeof va === "number" && typeof vb === "number") return va - vb;
      return String(va).localeCompare(String(vb), "es", { numeric: true });
    });
    if (sortBy.dir === "desc") arr.reverse();
    return arr;
  })();

  // Publica las filas visibles (filtros y orden aplicados) para "Excel → Solo esta lista".
  const exportOwner = useRef(Symbol("causas-table"));
  useEffect(() => {
    publicarVista(exportOwner.current, { titulo: customTitle || title || "", listKey, filas: sorted });
  });
  useEffect(() => {
    const owner = exportOwner.current;
    return () => retirarVista(owner);
  }, []);

  const [page, setPage] = useState(memoriaInicial.page ?? 1);
  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  // Volver a la página 1 solo cuando el usuario cambia búsqueda/filtros/orden,
  // no cuando la lista se refresca sola (eso haría saltar la vista).
  const primerRender = useRef(true);
  useEffect(() => {
    if (primerRender.current) { primerRender.current = false; return; }
    setPage(1);
  }, [search, categoriaFiltroId, sortBy?.key, sortBy?.dir, estadosFiltro, subestadosFiltro]);
  useEffect(() => {
    if (sorted.length > 0 && page > totalPages) setPage(totalPages);
  }, [page, totalPages, sorted.length]);
  useEffect(() => { guardarMemoriaVista(memoriaKey, { page }); }, [memoriaKey, page]);
  const shouldPaginate = sorted.length > PAGE_SIZE;
  const pageStart = shouldPaginate ? (page - 1) * PAGE_SIZE : 0;
  const visibleRows = shouldPaginate ? sorted.slice(pageStart, pageStart + PAGE_SIZE) : sorted;
  const idsPaginaKey = useMemo(() => [...new Set(visibleRows.map((c) => c.id))].join(","), [visibleRows]);
  useEffect(() => { setCausaIds(idsPaginaKey ? idsPaginaKey.split(",") : []); }, [idsPaginaKey]);

  // Posición de scroll: se guarda al desplazarse y se restaura al volver a la lista.
  const scrollMovilRef = useRef<HTMLDivElement | null>(null);
  const scrollTablaRef = useRef<HTMLDivElement | null>(null);
  const scrollRestaurado = useRef(false);
  const guardarScroll = (e: React.UIEvent<HTMLDivElement>) => {
    guardarMemoriaVista(memoriaKey, { scrollTop: e.currentTarget.scrollTop });
  };
  useLayoutEffect(() => {
    if (scrollRestaurado.current || visibleRows.length === 0) return;
    scrollRestaurado.current = true;
    const top = memoriaInicial.scrollTop ?? 0;
    if (top <= 0) return;
    const el = isMobile ? scrollMovilRef.current : scrollTablaRef.current;
    if (el) el.scrollTop = top;
  }, [visibleRows.length, isMobile, memoriaInicial.scrollTop]);

  const handleCreate = () => {
    setShowCreate(true);
  };

  const importable = (allCausas || []).filter((c) => !causas.some((x) => x.id === c.id));

  return (
    <>
      <div
        className="flex flex-1 min-h-0 flex-col overflow-hidden"
      >
      <div className={`flex items-center justify-between gap-3 flex-wrap shrink-0 ${compact ? "mb-1" : "mb-2"}`}>
        {displayTitle && (
          <div className="flex items-center gap-2 group">
            {editingTitle ? (
              <div className="flex items-center gap-2">
                <input
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && setEditingTitle(false)}
                  className="text-lg font-display font-semibold text-foreground bg-muted/50 px-3 py-1 rounded-md outline-none border border-border"
                  autoFocus
                />
                <button onClick={() => setEditingTitle(false)} className="p-1 text-alert-ok hover:text-alert-ok/80">
                  <Check className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <>
                <h2 className={`font-display font-semibold text-foreground ${compact ? "text-base" : "text-lg"}`}>{displayTitle}</h2>
                <button
                  onClick={() => { setCustomTitle(displayTitle || ""); setEditingTitle(true); }}
                  className="p-1 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-foreground transition-opacity"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </div>
        )}
        <div className={isMobile ? "flex w-full flex-wrap items-center gap-2" : "flex items-center gap-2 ml-auto"}>
          {onCreateCausa && !soloLectura && (
            <Button data-tour="nueva-causa" size="sm" onClick={handleCreate} className="shadow-sm">
              <Plus className="w-3.5 h-3.5 mr-1" /> Nueva causa
            </Button>
          )}
          {(() => {
            const bar = (
              <div
            className={isMobile ? "relative w-full basis-full" : "relative md:order-last"}
          >
            {<Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />}
            
            <input
              
              data-tour="buscador"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onFocus={() => setSearchFocus(true)}
              onBlur={() => setSearchFocus(false)}
              placeholder="Buscar..."
              className={"pl-9 pr-3 py-1.5 text-sm bg-muted/50 border border-border rounded-md text-foreground placeholder:text-muted-foreground outline-none focus:ring-1 focus:ring-primary " + (isMobile ? "w-full text-base" : "w-48")}
            />
            {isMobile && search && (
              <button
                type="button"
                aria-label="Cerrar búsqueda"
                onPointerDown={(e) => { e.preventDefault(); setSearch(""); (document.activeElement as HTMLElement | null)?.blur(); }}
                className="absolute right-1 top-1/2 -translate-y-1/2 p-2 text-muted-foreground hover:text-foreground shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
            );
            return bar;
          })()}
          {sortBy && (
            <button
              onClick={() => setSortBy(null)}
              className="text-[10px] text-muted-foreground hover:text-foreground bg-muted/40 px-2 py-1 rounded-md flex items-center gap-1"
              title="Quitar ordenamiento"
            >
              <X className="w-3 h-3" /> Orden: {fullColumns.find((c) => c.key === sortBy.key)?.label} ({sortBy.dir})
            </button>
          )}
          {!ocultarFiltrosEstado && opcionesEstado.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger
                data-tour="filtro-estado"
                className={`flex items-center gap-1 px-2 py-1.5 text-xs rounded-md transition-colors ${
                  estadosFiltro.length > 0 ? "bg-primary/15 text-primary hover:bg-primary/20" : "text-muted-foreground hover:text-foreground bg-muted/40"
                }`}
                title="Filtrar por estado de la causa"
              >
                <Filter className="w-3 h-3" />
                {estadosFiltro.length > 0
                  ? `Estado: ${estadosFiltro.length === 1 ? estadosFiltro[0] : estadosFiltro.length}`
                  : "Estado"}
                <ChevronDown className="w-3 h-3" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" collisionPadding={12} className="w-56 max-h-[min(70vh,520px)] overflow-y-auto overscroll-contain">
                <DropdownMenuLabel className="text-xs">Estado de la causa</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={(e) => { e.preventDefault(); setEstadosFiltro([]); }} className="text-xs flex items-center gap-2">
                  <input type="checkbox" readOnly checked={estadosFiltro.length === 0} className="accent-primary" />
                  Todos
                </DropdownMenuItem>
                {opcionesEstado.map((est) => (
                  <DropdownMenuItem key={est} onSelect={(e) => { e.preventDefault(); toggleEstadoFiltro(est); }} className="text-xs flex items-center gap-2">
                    <input type="checkbox" readOnly checked={estadosFiltro.includes(est)} className="accent-primary" />
                    <span className="truncate">{est}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          {!ocultarFiltrosEstado && opcionesSubestado.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger
                data-tour="filtro-subestado"
                className={`flex items-center gap-1 px-2 py-1.5 text-xs rounded-md transition-colors ${
                  subestadosFiltro.length > 0 ? "bg-primary/15 text-primary hover:bg-primary/20" : "text-muted-foreground hover:text-foreground bg-muted/40"
                }`}
                title="Filtrar por subestados de trámite"
              >
                <Filter className="w-3 h-3" />
                {subestadosFiltro.length > 0
                  ? `Subestados: ${subestadosFiltro.length === 1 ? subestadosFiltro[0] : subestadosFiltro.length}`
                  : "Subestado"}
                <ChevronDown className="w-3 h-3" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" collisionPadding={12} className="w-56 max-h-[min(70vh,520px)] overflow-y-auto overscroll-contain">
                <DropdownMenuLabel className="text-xs">Subestados de trámite</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={(e) => { e.preventDefault(); setSubestadosFiltro([]); }} className="text-xs flex items-center gap-2">
                  <input type="checkbox" readOnly checked={subestadosFiltro.length === 0} className="accent-primary" />
                  Todos
                </DropdownMenuItem>
                {opcionesSubestado.map((nombre) => (
                  <DropdownMenuItem key={nombre} onSelect={(e) => { e.preventDefault(); toggleSubestadoFiltro(nombre); }} className="text-xs flex items-center gap-2">
                    <input type="checkbox" readOnly checked={subestadosFiltro.includes(nombre)} className="accent-primary" />
                    <span className="truncate">{nombre}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          {categoriasVocalia.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger
                className={`flex items-center gap-1 px-2 py-1.5 text-xs rounded-md transition-colors ${
                  categoriaFiltroId
                    ? "bg-primary/15 text-primary hover:bg-primary/20"
                    : "text-muted-foreground hover:text-foreground bg-muted/40"
                }`}
                title="Filtrar por categoría"
              >
                <Filter className="w-3 h-3" />
                {categoriaFiltroId ? `Categoría: ${categoriaFiltroNombre}` : "Filtrar por categoría"}
                <ChevronDown className="w-3 h-3" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuLabel className="text-xs">Solo causas con entrada en…</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onSelect={(e) => { e.preventDefault(); setCategoriaFiltroId(null); }}
                  className="text-xs flex items-center gap-2"
                >
                  <input type="radio" readOnly checked={categoriaFiltroId === null} className="accent-primary" />
                  Todas las causas
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                {categoriasVocalia.map((cat) => (
                  <DropdownMenuItem
                    key={cat.id}
                    onSelect={(e) => { e.preventDefault(); setCategoriaFiltroId(cat.id); }}
                    className="text-xs flex items-center gap-2"
                  >
                    <input type="radio" readOnly checked={categoriaFiltroId === cat.id} className="accent-primary" />
                    <span className="truncate">{cat.nombre_categoria}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          {categoriaFiltroId && (
            <button
              onClick={() => setCategoriaFiltroId(null)}
              className="text-[10px] text-muted-foreground hover:text-foreground bg-muted/40 px-2 py-1 rounded-md flex items-center gap-1"
              title="Quitar filtro de categoría"
            >
              <X className="w-3 h-3" /> Quitar filtro
            </button>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger data-tour="columnas" className="flex items-center gap-1 px-2 py-1.5 text-xs text-muted-foreground hover:text-foreground bg-muted/40 rounded-md">
              Categorías <ChevronDown className="w-3 h-3" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" collisionPadding={12} className="w-64 max-h-[min(70vh,520px)] overflow-y-auto overscroll-contain">
              <DropdownMenuLabel className="text-xs">Mostrar / Ocultar</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {allColumns.map((col) => (
                <DropdownMenuItem key={col.key} onSelect={(e) => { e.preventDefault(); toggleCol(col.key); }} className="text-xs flex items-center gap-2">
                  <input type="checkbox" readOnly checked={!hiddenCols.has(col.key)} className="accent-primary" />
                  {col.label}
                </DropdownMenuItem>
              ))}
              {customCols.length > 0 && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuLabel className="text-xs">Personalizadas</DropdownMenuLabel>
                  {customCols.map((col) => (
                    <DropdownMenuItem key={col.key} onSelect={(e) => e.preventDefault()} className="text-xs flex items-center gap-2 group">
                      <input type="checkbox" readOnly checked={!hiddenCols.has(col.key)} onClick={() => toggleCol(col.key)} className="accent-primary" />
                      <span className="flex-1 truncate" onClick={() => toggleCol(col.key)}>{col.label}</span>
                      <button
                        onClick={(e) => { e.stopPropagation(); removeCustomCol(col.key); }}
                        className="text-alert-urgent/60 hover:text-alert-urgent opacity-0 group-hover:opacity-100"
                        title="Eliminar categoría"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </DropdownMenuItem>
                  ))}
                </>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={(e) => { e.preventDefault(); setShowAddCol(true); }} className="text-xs flex items-center gap-2 text-primary">
                <Plus className="w-3 h-3" /> Agregar categoría
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {isMobile && (
        <div className="flex flex-1 min-h-0 flex-col gap-2 overflow-y-auto overscroll-contain pb-4 pr-1">
          {visibleRows.map((c, idx) => {
            const rowColor = colorOf(c);
            const rk = c.rowKey ?? c.id;
            const expanded = expandedId === rk;
            return (
              <FilaSegura key={rk} modo="tarjeta" numero={c.numero}>
              <div

                className={`elevated-card rounded-xl p-3 border-l-4 ${c.secreta ? "causa-secreta-row" : ""}`}
                style={{ borderLeftColor: rowColor || "hsl(var(--border))" }}
              >
                <button
                  type="button"
                  onClick={() => setExpandedId(expanded ? null : rk)}
                  className="w-full text-left min-h-[44px]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-mono text-sm text-primary flex items-center gap-1.5">
                        {pageStart + idx + 1}. {c.numero}
                        {c.flagrancia && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-bold uppercase text-amber-600 dark:text-amber-400">
                            <Zap className="w-2.5 h-2.5" /> FLAG
                          </span>
                        )}
                        {c.violenciaGenero && (
                  <span title={`Violencia de género (Ley 26.485)${c.tiposViolenciaGenero?.length ? " · " + c.tiposViolenciaGenero.join(", ") : ""}`} className="inline-flex items-center rounded-full bg-fuchsia-500/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-fuchsia-600 dark:text-fuchsia-400">VG</span>
                )}
                        {c.delegada && (
                          <span className="inline-flex items-center rounded-full bg-sky-500/15 px-1.5 py-0.5 text-[9px] font-bold uppercase text-sky-600 dark:text-sky-400">{c.estadoCausa === "Terminada" ? "DELEG · TERMINÓ" : "DELEG"}</span>
                        )}
                        {c.art196bis && (
                          <span className="inline-flex items-center rounded-full bg-violet-500/15 px-1.5 py-0.5 text-[9px] font-bold uppercase text-violet-600 dark:text-violet-400">196BIS</span>
                        )}
                      </p>
                      <p className="text-sm font-medium text-foreground break-words">{getCaratula(c)}</p>
                    </div>
                    <ChevronDown className={`w-4 h-4 shrink-0 mt-1 text-muted-foreground transition-transform ${expanded ? "rotate-180" : ""}`} />
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[13px] text-muted-foreground">
                    <span><span className="opacity-60">Estado:</span> {c.estadoCausa}</span>
                    <span><span className="opacity-60">Imputado:</span> {c.imputados?.[0]?.nombre ?? "—"}</span>
                    <span><span className="opacity-60">Prescripción:</span> {c.fechaPrescripcion || "—"}</span>
                    <span><span className="opacity-60">Despachante:</span> {c.despachante || "—"}</span>
                  </div>
                </button>

                {expanded && (
                  <div className="mt-3 border-t border-border/60 pt-3 space-y-1.5">
                    {visibleColumns.map((col) => (
                      <div key={col.key} className="flex gap-2 text-[13px]">
                        <span className="text-muted-foreground/70 shrink-0 min-w-[110px]">{col.label}</span>
                        <span className="break-words min-w-0 text-foreground">{col.render(c)}</span>
                      </div>
                    ))}
                    <Button className="w-full mt-2 min-h-[44px]" onClick={() => setSelected(c)}>
                      Ver detalles
                    </Button>
                  </div>
                )}
              </div>
              </FilaSegura>
            );
          })}
          {sorted.length === 0 && (
            <p className="text-center text-muted-foreground py-8 text-sm">
              {search ? "Sin resultados" : "Sin causas en esta categoría"}
            </p>
          )}
          {onCreateCausa && !search && (
            <button data-tour="nueva-causa" onClick={handleCreate} className="flex items-center justify-center gap-1.5 text-sm text-primary px-3 min-h-[44px] rounded-md border border-dashed border-primary/40">
              <Plus className="w-4 h-4" /> Nueva causa
            </button>
          )}
          {shouldPaginate && (
            <div className="flex items-center justify-between gap-2 pt-2 text-xs text-muted-foreground">
              <Button size="sm" variant="outline" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>Anterior</Button>
              <span>{page} / {totalPages}</span>
              <Button size="sm" variant="outline" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}>Siguiente</Button>
            </div>
          )}
        </div>
      )}

      <div className={`elevated-card rounded-xl overflow-hidden flex-col flex-1 min-h-0 ${isMobile ? "hidden" : "flex"}`}>
        <div className="flex-1 min-h-0 overflow-auto">


          <table className={`w-full caption-bottom text-sm ${zoomTableClass(zoom)} ${compact ? "[&_td]:!py-1.5 [&_td]:!text-xs [&_th]:!h-7 [&_th]:!py-1 [&_th]:!text-[10px]" : ""}`}>
            <TableHeader className="sticky top-0 z-20 bg-card/95 backdrop-blur-md [&_tr]:border-b border-border/70">
              <TableRow data-tour="column-headers" className="bg-transparent hover:bg-transparent">
                <TableHead className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground/60 w-10 text-right pr-2">#</TableHead>
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleDragEndColumn}
                >
                  <SortableContext items={visibleColumns.map((c) => c.key)} strategy={horizontalListSortingStrategy}>
                    {visibleColumns.map((col) => {
                      const isSorted = sortBy?.key === col.key;
                      const SortIcon = !isSorted ? ArrowUpDown : sortBy.dir === "asc" ? ArrowUp : ArrowDown;
                      return (
                        <SortableHead
                          key={col.key}
                          id={col.key}
                          className={`text-[10px] uppercase tracking-wider font-semibold text-muted-foreground/90 ${col.headClass || ""} ${col.sortValue ? "select-none hover:text-foreground" : ""}`}
                          onClick={() => col.sortValue && handleHeaderSort(col.key)}
                          title={col.sortValue ? "Clic para ordenar · Arrastrá para reordenar" : "Arrastrá para reordenar"}
                        >
                          <span className="inline-flex items-center gap-1">
                            {col.label}
                            {col.sortValue && (
                              <SortIcon className={`w-3 h-3 ${isSorted ? "text-primary" : "text-muted-foreground/40"}`} />
                            )}
                          </span>
                        </SortableHead>
                      );
                    })}
                  </SortableContext>
                </DndContext>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleRows.map((c, idx) => {
                const rowColor = colorOf(c);
                return (
                <FilaSegura key={c.rowKey ?? c.id} modo="fila" colSpan={visibleColumns.length + 1} numero={c.numero}>
                <ContextMenu>
                  <ContextMenuTrigger asChild>
                    <CausaRow
                      causa={c}
                      index={pageStart + idx + 1}
                      rowColor={rowColor}
                      visibleColumns={visibleColumns}
                      onOpen={setSelected}
                    />
                  </ContextMenuTrigger>
                  <ContextMenuContent className="w-56">
                    <ContextMenuLabel className="text-xs font-mono">{c.numero}</ContextMenuLabel>
                    <ContextMenuSeparator />
                    <ContextMenuItem onSelect={() => setSelected(c)} className="text-xs">
                      <Pencil className="w-3.5 h-3.5 mr-2" /> {soloLectura ? "Abrir" : "Abrir / Editar"}
                    </ContextMenuItem>
                    {!soloLectura && (
                      <ContextMenuItem onSelect={() => setDuplicarDe(c)} className="text-xs">
                        <Copy className="w-3.5 h-3.5 mr-2" /> Duplicar causa
                      </ContextMenuItem>
                    )}
                    {esAdmin && onToggleSecreta && (
                      <ContextMenuItem onSelect={() => onToggleSecreta(c)} className="text-xs">
                        {c.secreta
                          ? <><LockOpen className="w-3.5 h-3.5 mr-2" /> Quitar secreto</>
                          : <><Lock className="w-3.5 h-3.5 mr-2" /> Marcar como secreta</>}
                      </ContextMenuItem>
                    )}
                    {!soloLectura && listasParaAsignar && listasParaAsignar.length > 0 && onAsignarALista && (
                      <ContextMenuSub>
                        <ContextMenuSubTrigger className="text-xs">
                          Agregar a lista
                        </ContextMenuSubTrigger>
                        <ContextMenuSubContent>
                          {listasParaAsignar.map((l) => (
                            <ContextMenuItem key={l.id} onSelect={() => onAsignarALista(c, l.id)} className="text-xs">
                              {l.nombre}
                            </ContextMenuItem>
                          ))}
                        </ContextMenuSubContent>
                      </ContextMenuSub>
                    )}
                    {!soloLectura && (
                      <ContextMenuSub>
                        <ContextMenuSubTrigger className="text-xs">
                          Cambiar estado
                        </ContextMenuSubTrigger>
                        <ContextMenuSubContent>
                          {estadosCausa.map((e) => (
                            <ContextMenuItem
                              key={e}
                              onSelect={() => { void handleCambiarEstado(c, e); }}
                              className={`text-xs ${c.estadoCausa === e ? "bg-primary/10 text-primary" : ""}`}
                            >
                              {e}
                            </ContextMenuItem>
                          ))}
                        </ContextMenuSubContent>
                      </ContextMenuSub>
                    )}
                    {!soloLectura && (
                      <ContextMenuSub>
                        <ContextMenuSubTrigger className="text-xs">
                          <Filter className="w-3.5 h-3.5 mr-2" /> Editar subestados
                        </ContextMenuSubTrigger>
                        <ContextMenuSubContent className="w-52">
                          {ESTADOS_CON_SUBESTADOS.map((estado) => {
                            const propios = subestados.filter((se) => se.estado_causa === estado.value);
                            const esActual = estadoPrincipalDb(c.estadoCausa) === estado.value;
                            return (
                              <ContextMenuSub key={estado.value}>
                                <ContextMenuSubTrigger className={`text-xs ${esActual ? "font-semibold text-primary" : ""}`}>
                                  {estado.label}
                                </ContextMenuSubTrigger>
                                <ContextMenuSubContent className="w-56 max-h-[min(70vh,420px)] overflow-y-auto">
                                  {estado.value === "recurso" && (
                                    <>
                                      <ContextMenuLabel className="text-[10px] uppercase tracking-wide text-muted-foreground">Tipo de recurso</ContextMenuLabel>
                                      {TIPOS_RECURSO_MENU.map((t) => (
                                        <ContextMenuItem
                                          key={t.value}
                                          onSelect={() => handleTipoRecurso(c, t.value, t.label)}
                                          className={`text-xs ${c.estadoCausa === t.label ? "bg-primary/10 text-primary" : ""}`}
                                        >
                                          {c.estadoCausa === t.label ? <Check className="w-3.5 h-3.5 mr-2" /> : <span className="w-3.5 mr-2" />}
                                          {t.label}
                                        </ContextMenuItem>
                                      ))}
                                      {propios.length > 0 && <ContextMenuSeparator />}
                                    </>
                                  )}
                                  {propios.map((se) => {
                                    const marcado = esActual && (c.subestados ?? []).includes(se.nombre);
                                    return (
                                      <ContextMenuItem
                                        key={se.id}
                                        onSelect={() => handleEditarSubestado(c, estado.value, se.nombre)}
                                        className={`text-xs ${marcado ? "bg-primary/10 text-primary" : ""}`}
                                      >
                                        {marcado ? <Check className="w-3.5 h-3.5 mr-2" /> : <span className="w-3.5 mr-2" />}
                                        <span className="truncate">{se.nombre}</span>
                                      </ContextMenuItem>
                                    );
                                  })}
                                  {propios.length === 0 && estado.value !== "recurso" && (
                                    <ContextMenuItem disabled className="text-xs text-muted-foreground">
                                      Sin subestados. Crealos en Categorías.
                                    </ContextMenuItem>
                                  )}
                                </ContextMenuSubContent>
                              </ContextMenuSub>
                            );
                          })}
                        </ContextMenuSubContent>
                      </ContextMenuSub>
                    )}
                    <ContextMenuSeparator />
                    {!soloLectura && (
                    <ContextMenuSub>
                      <ContextMenuSubTrigger className="text-xs">
                        <Palette className="w-3.5 h-3.5 mr-2" /> Pintar fila
                      </ContextMenuSubTrigger>
                      <ContextMenuSubContent>
                        <div className="grid grid-cols-4 gap-1.5 p-2">
                          {PALETA_COLORES.map((p) => (
                            <button
                              key={p.hex}
                              type="button"
                              title={p.label}
                              onClick={() => handleSetColor(c, p.hex)}
                              className={`w-6 h-6 rounded-full border-2 transition-transform hover:scale-110 ${rowColor === p.hex ? "border-foreground" : "border-border/50"}`}
                              style={{ backgroundColor: p.hex }}
                              aria-label={`Pintar ${p.label}`}
                            />
                          ))}
                        </div>
                      </ContextMenuSubContent>
                    </ContextMenuSub>
                    )}
                    {!soloLectura && rowColor && (
                      <ContextMenuItem onSelect={() => handleSetColor(c, null)} className="text-xs">
                        <Eraser className="w-3.5 h-3.5 mr-2" /> Quitar color
                      </ContextMenuItem>
                    )}
                    <ContextMenuSeparator />
                    {!soloLectura && extraRowAction && (
                      <ContextMenuItem
                        onSelect={() => extraRowAction.onClick(c)}
                        className={`text-xs ${extraRowAction.destructive ? "text-alert-urgent focus:text-alert-urgent" : ""}`}
                      >
                        {extraRowAction.label}
                      </ContextMenuItem>
                    )}
                    {!soloLectura && (
                      <ContextMenuItem
                        onSelect={() => setConfirmDelete(c)}
                        className="text-xs text-alert-urgent focus:text-alert-urgent"
                      >
                        <Trash2 className="w-3.5 h-3.5 mr-2" /> Borrar causa
                      </ContextMenuItem>
                    )}
                  </ContextMenuContent>
                </ContextMenu>
                </FilaSegura>
                );
              })}
              {sorted.length === 0 && (
                <TableRow>
                  <TableCell colSpan={visibleColumns.length + 1} className="text-center text-muted-foreground py-8">
                    {search ? "Sin resultados" : "Sin causas en esta categoría"}
                  </TableCell>
                </TableRow>
              )}
              {!soloLectura && (onCreateCausa || onImportCausa) && !search && (
                <TableRow className="bg-muted/10">
                  <TableCell colSpan={visibleColumns.length + 1} className="py-2">
                    <div className="flex items-center justify-center gap-2">
                      {onCreateCausa && (
                        <button onClick={handleCreate} className="flex items-center gap-1.5 text-xs text-primary hover:bg-primary/10 px-3 py-1.5 rounded-md border border-dashed border-primary/40">
                          <Plus className="w-3.5 h-3.5" /> Nueva causa
                        </button>
                      )}
                      {onImportCausa && importable.length > 0 && (
                        <DropdownMenu>
                          <DropdownMenuTrigger className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground hover:bg-muted/50 px-3 py-1.5 rounded-md border border-dashed border-border">
                            <MoveRight className="w-3.5 h-3.5" /> Traer de otra lista
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="center" className="max-h-60 overflow-y-auto w-72">
                            <DropdownMenuLabel className="text-xs">Causas en otras listas</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            {importable.map((c) => (
                              <DropdownMenuItem key={c.id} onSelect={() => onImportCausa(c)} className="text-xs flex flex-col items-start">
                                <span className="font-mono text-primary">{c.numero}</span>
                                <span className="text-muted-foreground truncate w-full">{getCaratula(c)}</span>
                              </DropdownMenuItem>
                            ))}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </table>
        </div>
        {shouldPaginate && (
          <div className={`flex items-center justify-between gap-3 border-t border-border/60 bg-card/80 text-xs text-muted-foreground ${compact ? "px-3 py-1" : "px-4 py-2"}`}>
            <span>
              Mostrando {pageStart + 1}-{Math.min(pageStart + PAGE_SIZE, sorted.length)} de {sorted.length} causas
            </span>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>
                Anterior
              </Button>
              <span>Página {page} de {totalPages}</span>
              <Button size="sm" variant="outline" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
                Siguiente
              </Button>
            </div>
          </div>
        )}
      </div>
      </div>
      {selected && (
        <CausaDetail
          causa={selected}
          onClose={() => setSelected(null)}
          onMutated={onMutated}
        />
      )}
      <CausaFormDialog
        open={showCreate}
        onOpenChange={setShowCreate}
        mode="crear"
        onMutated={onMutated}
      />
      {duplicarDe && (
        <CausaFormDialog
          open
          onOpenChange={(o) => { if (!o) setDuplicarDe(null); }}
          mode="crear"
          duplicarDeId={duplicarDe.id}
          onMutated={onMutated}
        />
      )}

      <Dialog open={showAddCol} onOpenChange={setShowAddCol}>
        <DialogContent className="max-w-sm bg-card border-border">
          <DialogHeader>
            <DialogTitle className="font-display text-base">Nueva categoría</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 mt-2">
            <Input
              autoFocus
              value={newColLabel}
              onChange={(e) => setNewColLabel(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addCustomCol()}
              placeholder="Ej. Fiscal, Querella, Observaciones…"
            />
            <p className="text-[11px] text-muted-foreground">
              Aparecerá como una columna editable en cada fila de esta lista.
            </p>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => { setShowAddCol(false); setNewColLabel(""); }}>Cancelar</Button>
              <Button className="flex-1" onClick={addCustomCol} disabled={!newColLabel.trim()}>Crear</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!confirmDelete} onOpenChange={(o) => !o && setConfirmDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Borrar esta causa?</AlertDialogTitle>
            <AlertDialogDescription>
              Esto borrará la causa <span className="font-mono">{confirmDelete?.numero}</span>, todos sus imputados y todos sus eventos asociados. Esta acción no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={muts.saving}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => { e.preventDefault(); handleConfirmDelete(); }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={muts.saving}
            >
              {muts.saving && <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />}
              Sí, borrar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
