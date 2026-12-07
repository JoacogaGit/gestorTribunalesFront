import { useCallback, useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Shield, Search, Building2, Users, Folder, Calendar, ArrowRight, Loader2, RefreshCw, AlertTriangle, ArrowLeft, Trash2, RotateCcw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import ThemeToggle from "@/components/ThemeToggle";
import { useAuth } from "@/context/AuthContext";
import { useEsSuperadmin } from "@/hooks/useEsSuperadmin";
import { useTribunalesGlobal } from "@/hooks/useSuperadminData";
import { useSuperadminMode } from "@/context/SuperadminModeContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ordenarPorUltimoMovimiento } from "@/lib/ordenOficinas";
import SuperadminRoles from "@/components/superadmin/SuperadminRoles";

export default function SuperadminPanel() {
  const { user, loading: authLoading } = useAuth();
  const { esSuperadmin, loading: rolLoading } = useEsSuperadmin();
  const { data, loading, error, refetch } = useTribunalesGlobal();
  const { exit } = useSuperadminMode();
  const navigate = useNavigate();
  const [q, setQ] = useState("");

  // Al entrar al panel salimos de cualquier modo activo (vista del panel raíz)
  // No mostramos banner aquí.

  const activos = useMemo(() => data.filter((t) => !t.eliminado_en), [data]);
  const papelera = useMemo(() => data.filter((t) => !!t.eliminado_en), [data]);

  const filtrados = useMemo(() => {
    const term = q.trim().toLowerCase();
    const lista = term ? activos.filter((t) => t.nombre.toLowerCase().includes(term)) : activos;
    return ordenarPorUltimoMovimiento(lista);
  }, [activos, q]);

  const [vocaliasPapelera, setVocaliasPapelera] = useState<any[]>([]);
  const fetchVocaliasPapelera = useCallback(async () => {
    const { data, error } = await supabase.rpc("listar_vocalias_papelera");
    if (error) { console.error("[superadmin] papelera espacios", error); return; }
    setVocaliasPapelera((data as any[]) ?? []);
  }, []);
  useEffect(() => { fetchVocaliasPapelera(); }, [fetchVocaliasPapelera]);

  const restaurarEspacio = async (id: string, nombre: string) => {
    const { error } = await supabase.rpc("restaurar_vocalia", { p_vocalia_id: id });
    if (error) { toast.error(error.message); return; }
    toast.success(`Espacio ${nombre} restaurado`);
    fetchVocaliasPapelera();
  };

  const restaurar = async (id: string, nombre: string) => {
    const { error } = await supabase.rpc("restaurar_tribunal", { p_tribunal_id: id });
    if (error) { toast.error(error.message); return; }
    toast.success(`${nombre} restaurado`);
    refetch();
  };

  const [borrarTarget, setBorrarTarget] = useState<{ id: string; nombre: string } | null>(null);
  const [confirmTexto, setConfirmTexto] = useState("");
  const [borrando, setBorrando] = useState(false);

  const confirmarBorradoDefinitivo = async () => {
    if (!borrarTarget) return;
    setBorrando(true);
    const { error } = await supabase.rpc("eliminar_tribunal_definitivo" as never, { p_tribunal_id: borrarTarget.id } as never);
    setBorrando(false);
    if (error) { toast.error(error.message); return; }
    toast.success(`${borrarTarget.nombre} eliminado definitivamente`);
    setBorrarTarget(null);
    setConfirmTexto("");
    refetch();
    fetchVocaliasPapelera();
  };

  if (authLoading || rolLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }
  if (!user) return <Navigate to="/auth" replace />;
  if (!esSuperadmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <Alert variant="destructive" className="max-w-md">
          <AlertTriangle className="w-4 h-4" />
          <AlertTitle>Acceso denegado</AlertTitle>
          <AlertDescription className="space-y-3">
            <p>No tenés permisos para acceder a esta sección.</p>
            <Button size="sm" onClick={() => navigate("/", { replace: true })}>Volver al inicio</Button>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const entrar = (id: string, nombre: string) => {
    exit(); // limpiar cualquier modo previo
    navigate(`/superadmin/oficina/${id}`);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-indigo-500/20 bg-gradient-to-b from-indigo-500/5 to-transparent">
        <div className="max-w-[1200px] mx-auto px-6 py-5 flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate("/")} className="gap-1.5">
            <ArrowLeft className="w-4 h-4" /> Volver al workspace
          </Button>
          <div className="flex items-center gap-2.5 ml-2">
            <div className="w-9 h-9 rounded-md bg-indigo-500/15 flex items-center justify-center">
              <Shield className="w-5 h-5 text-indigo-500 dark:text-indigo-300" />
            </div>
            <div>
              <h1 className="text-lg font-display font-bold leading-tight">Panel Superadmin</h1>
              <p className="text-[11px] text-muted-foreground">Administración global del sistema</p>
            </div>
          </div>
          <div className="ml-auto"><ThemeToggle /></div>
        </div>
      </header>

      <main className="max-w-[1200px] mx-auto px-6 py-8">
        <div className="mb-6">
          <h2 className="text-2xl font-display font-bold tracking-tight">Oficinas del sistema</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Vista global de todos las oficinas del sistema. Usar con responsabilidad.
          </p>
        </div>

        <div className="flex items-center gap-3 mb-5">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar oficina por nombre…"
              className="pl-9"
            />
          </div>
          <Button variant="outline" size="sm" onClick={refetch} disabled={loading} className="gap-1.5">
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} /> Actualizar
          </Button>
          <span className="text-xs text-muted-foreground ml-auto">
            {filtrados.length} {filtrados.length === 1 ? "oficina" : "oficinas"}
          </span>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertTitle>No se pudieron cargar las oficinas</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {loading ? (
          <div className="py-20 flex justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : filtrados.length === 0 ? (
          <div className="py-16 text-center text-sm text-muted-foreground">
            {q ? "Ningún oficina coincide con la búsqueda." : "No hay oficinas en el sistema."}
          </div>
        ) : (
          <div className="rounded-lg border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="text-left px-4 py-2.5 font-medium">Oficina</th>
                  <th className="text-center px-3 py-2.5 font-medium">Espacios</th>
                  <th className="text-center px-3 py-2.5 font-medium">Miembros</th>
                  <th className="text-center px-3 py-2.5 font-medium">Causas</th>
                  <th className="text-left px-3 py-2.5 font-medium">Creado</th>
                  <th className="text-left px-3 py-2.5 font-medium">Último movimiento</th>
                  <th className="text-right px-4 py-2.5 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {filtrados.map((t) => (
                  <tr key={t.id} className="border-t border-border hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <Building2 className="w-4 h-4 text-muted-foreground" />
                        <span className="font-medium">{t.nombre}</span>
                      </div>
                    </td>
                    <td className="text-center px-3 py-3 tabular-nums">{t.vocalias_count}</td>
                    <td className="text-center px-3 py-3 tabular-nums">
                      <span className="inline-flex items-center gap-1 text-muted-foreground">
                        <Users className="w-3.5 h-3.5" /> {t.miembros_count}
                      </span>
                    </td>
                    <td className="text-center px-3 py-3 tabular-nums">
                      <span className="inline-flex items-center gap-1 text-muted-foreground">
                        <Folder className="w-3.5 h-3.5" /> {t.causas_count}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {t.created_at ? new Date(t.created_at).toLocaleDateString("es-AR", { timeZone: "America/Argentina/Buenos_Aires" }) : "—"}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {t.ultimo_movimiento
                          ? new Date(t.ultimo_movimiento).toLocaleDateString("es-AR", { timeZone: "America/Argentina/Buenos_Aires" })
                          : "—"}
                      </span>
                    </td>
                    <td className="text-right px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          size="sm"
                          onClick={() => entrar(t.id, t.nombre)}
                          className="gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white"
                        >
                          Entrar como superadmin <ArrowRight className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          title="Eliminar definitivamente"
                          onClick={() => { setBorrarTarget({ id: t.id, nombre: t.nombre }); setConfirmTexto(""); }}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <SuperadminRoles oficinas={new Map(data.map((t) => [t.id, t.nombre]))} />

        {/* Papelera */}
        <section className="mt-12">
          <div className="flex items-center gap-2 mb-3">
            <Trash2 className="w-4 h-4 text-muted-foreground" />
            <h2 className="text-lg font-display font-bold tracking-tight">Oficinas en papelera</h2>
            <span className="text-xs text-muted-foreground ml-2">
              {papelera.length} {papelera.length === 1 ? "oficina" : "oficinas"}
            </span>
          </div>
          {papelera.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border py-10 text-center text-sm text-muted-foreground">
              No hay oficinas en la papelera.
            </div>
          ) : (
            <div className="rounded-lg border border-border overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="text-left px-4 py-2.5 font-medium">Oficina</th>
                    <th className="text-left px-3 py-2.5 font-medium">Archivado</th>
                    <th className="text-center px-3 py-2.5 font-medium">Causas</th>
                    <th className="text-right px-4 py-2.5 font-medium"></th>
                  </tr>
                </thead>
                <tbody>
                  {papelera.map((t) => (
                    <tr key={t.id} className="border-t border-border hover:bg-muted/30">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <Building2 className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium">{t.nombre}</span>
                          {t.codigo_acceso && (
                            <code className="text-[10px] font-mono text-muted-foreground">{t.codigo_acceso}</code>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-3 text-xs text-muted-foreground">
                        {t.eliminado_en ? new Date(t.eliminado_en).toLocaleString("es-AR", { timeZone: "America/Argentina/Buenos_Aires" }) : "—"}
                      </td>
                      <td className="text-center px-3 py-3 tabular-nums text-muted-foreground">{t.causas_count}</td>
                      <td className="text-right px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <Button size="sm" variant="outline" onClick={() => restaurar(t.id, t.nombre)} className="gap-1.5">
                            <RotateCcw className="w-3.5 h-3.5" /> Restaurar
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            title="Eliminar definitivamente"
                            onClick={() => { setBorrarTarget({ id: t.id, nombre: t.nombre }); setConfirmTexto(""); }}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Espacios en papelera */}
        <section className="mt-12">
          <div className="flex items-center gap-2 mb-3">
            <Trash2 className="w-4 h-4 text-muted-foreground" />
            <h2 className="text-lg font-display font-bold tracking-tight">Espacios en papelera</h2>
            <span className="text-xs text-muted-foreground ml-2">
              {vocaliasPapelera.length} {vocaliasPapelera.length === 1 ? "espacio" : "espacios"}
            </span>
          </div>
          {vocaliasPapelera.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border py-10 text-center text-sm text-muted-foreground">
              No hay espacios en la papelera.
            </div>
          ) : (
            <div className="rounded-lg border border-border overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="text-left px-4 py-2.5 font-medium">Espacio</th>
                    <th className="text-left px-3 py-2.5 font-medium">Oficina</th>
                    <th className="text-left px-3 py-2.5 font-medium">Eliminado</th>
                    <th className="text-center px-3 py-2.5 font-medium">Causas</th>
                    <th className="text-right px-4 py-2.5 font-medium"></th>
                  </tr>
                </thead>
                <tbody>
                  {vocaliasPapelera.map((v) => (
                    <tr key={v.id} className="border-t border-border hover:bg-muted/30">
                      <td className="px-4 py-3 font-medium">{v.nombre}</td>
                      <td className="px-3 py-3 text-muted-foreground">{v.tribunal_nombre}</td>
                      <td className="px-3 py-3 text-xs text-muted-foreground">
                        {v.eliminado_en ? new Date(v.eliminado_en).toLocaleString("es-AR", { timeZone: "America/Argentina/Buenos_Aires" }) : "—"}
                        {v.eliminado_por_nombre ? ` · ${v.eliminado_por_nombre}` : ""}
                      </td>
                      <td className="text-center px-3 py-3 tabular-nums text-muted-foreground">{v.causas_count}</td>
                      <td className="text-right px-4 py-3">
                        <Button size="sm" variant="outline" onClick={() => restaurarEspacio(v.id, v.nombre)} className="gap-1.5">
                          <RotateCcw className="w-3.5 h-3.5" /> Restaurar
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      <Dialog open={!!borrarTarget} onOpenChange={(o) => { if (!o && !borrando) { setBorrarTarget(null); setConfirmTexto(""); } }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="w-5 h-5" /> Eliminar oficina definitivamente
            </DialogTitle>
            <DialogDescription className="text-sm">
              Vas a eliminar <strong className="text-foreground">{borrarTarget?.nombre}</strong> con TODOS sus espacios,
              causas, sujetos, eventos, anotaciones y datos asociados. Esta acción es irreversible y no pasa por la papelera.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor="confirm-borrado">Escribí CONFIRMAR para continuar</Label>
            <Input
              id="confirm-borrado"
              value={confirmTexto}
              onChange={(e) => setConfirmTexto(e.target.value)}
              placeholder="CONFIRMAR"
              autoFocus
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setBorrarTarget(null); setConfirmTexto(""); }} disabled={borrando}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={confirmarBorradoDefinitivo}
              disabled={borrando || confirmTexto.trim().toUpperCase() !== "CONFIRMAR"}
            >
              {borrando && <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />}
              Eliminar definitivamente
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
