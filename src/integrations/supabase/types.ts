export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      categorias_personalizadas: {
        Row: {
          color: string | null
          creado_por: string | null
          created_at: string | null
          id: string
          nombre_categoria: string
          vocalia_id: string
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          creado_por?: string | null
          created_at?: string | null
          id?: string
          nombre_categoria: string
          vocalia_id: string
        }
        Update: {
          color?: string | null
          creado_por?: string | null
          created_at?: string | null
          id?: string
          nombre_categoria?: string
          vocalia_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "categorias_personalizadas_creado_por_fkey"
            columns: ["creado_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "categorias_personalizadas_vocalia_id_fkey"
            columns: ["vocalia_id"]
            isOneToOne: false
            referencedRelation: "vocalias"
            referencedColumns: ["id"]
          },
        ]
      }
      causas: {
        Row: {
          actor_civil: string | null
          art196bis: boolean
          borrado_en: string | null
          borrado_por: string | null
          campos_personalizados: Json | null
          caratula: string | null
          causa_conexa_id: string | null
          causa_conexa_texto: string | null
          color_destacado: string | null
          creado_por: string | null
          created_at: string | null
          damnificado: string | null
          delegada: boolean
          despachante: string | null
          empleado_a_cargo: string | null
          estado_causa: Database["public"]["Enums"]["estado_causa_enum"]
          estado_procesal: string | null
          expediente_nro: string
          fecha_ingreso: string | null
          fecha_terminacion: string | null
          firmante: string | null
          fiscal: string | null
          fiscalia: string | null
          fiscalia_interviniente: string | null
          flagrancia: boolean
          fuero: string | null
          id: string
          juez: string | null
          link_externo: string | null
          modificado_por: string | null
          modo_inicio: string | null
          modo_terminacion: string | null
          numero_interno: string | null
          otros_intervinientes: string | null
          querella: string | null
          rol_estudio: string | null
          secreta: boolean
          subestado_tramite_id: string | null
          subestados: string[]
          tipo_proceso: Database["public"]["Enums"]["tipo_proceso_enum"] | null
          tipo_recurso: Database["public"]["Enums"]["tipo_recurso_enum"] | null
          tipo_violencia_genero: string | null
          tribunal_direccion: string | null
          tribunal_interviniente: string | null
          ultimo_movimiento: string | null
          updated_at: string | null
          violencia_genero: boolean
          vocalia_id: string
        }
        ComputedFields: never
        Insert: {
          actor_civil?: string | null
          art196bis?: boolean
          borrado_en?: string | null
          borrado_por?: string | null
          campos_personalizados?: Json | null
          caratula?: string | null
          causa_conexa_id?: string | null
          causa_conexa_texto?: string | null
          color_destacado?: string | null
          creado_por?: string | null
          created_at?: string | null
          damnificado?: string | null
          delegada?: boolean
          despachante?: string | null
          empleado_a_cargo?: string | null
          estado_causa?: Database["public"]["Enums"]["estado_causa_enum"]
          estado_procesal?: string | null
          expediente_nro: string
          fecha_ingreso?: string | null
          fecha_terminacion?: string | null
          firmante?: string | null
          fiscal?: string | null
          fiscalia?: string | null
          fiscalia_interviniente?: string | null
          flagrancia?: boolean
          fuero?: string | null
          id?: string
          juez?: string | null
          link_externo?: string | null
          modificado_por?: string | null
          modo_inicio?: string | null
          modo_terminacion?: string | null
          numero_interno?: string | null
          otros_intervinientes?: string | null
          querella?: string | null
          rol_estudio?: string | null
          secreta?: boolean
          subestado_tramite_id?: string | null
          subestados?: string[]
          tipo_proceso?: Database["public"]["Enums"]["tipo_proceso_enum"] | null
          tipo_recurso?: Database["public"]["Enums"]["tipo_recurso_enum"] | null
          tipo_violencia_genero?: string | null
          tribunal_direccion?: string | null
          tribunal_interviniente?: string | null
          ultimo_movimiento?: string | null
          updated_at?: string | null
          violencia_genero?: boolean
          vocalia_id: string
        }
        Update: {
          actor_civil?: string | null
          art196bis?: boolean
          borrado_en?: string | null
          borrado_por?: string | null
          campos_personalizados?: Json | null
          caratula?: string | null
          causa_conexa_id?: string | null
          causa_conexa_texto?: string | null
          color_destacado?: string | null
          creado_por?: string | null
          created_at?: string | null
          damnificado?: string | null
          delegada?: boolean
          despachante?: string | null
          empleado_a_cargo?: string | null
          estado_causa?: Database["public"]["Enums"]["estado_causa_enum"]
          estado_procesal?: string | null
          expediente_nro?: string
          fecha_ingreso?: string | null
          fecha_terminacion?: string | null
          firmante?: string | null
          fiscal?: string | null
          fiscalia?: string | null
          fiscalia_interviniente?: string | null
          flagrancia?: boolean
          fuero?: string | null
          id?: string
          juez?: string | null
          link_externo?: string | null
          modificado_por?: string | null
          modo_inicio?: string | null
          modo_terminacion?: string | null
          numero_interno?: string | null
          otros_intervinientes?: string | null
          querella?: string | null
          rol_estudio?: string | null
          secreta?: boolean
          subestado_tramite_id?: string | null
          subestados?: string[]
          tipo_proceso?: Database["public"]["Enums"]["tipo_proceso_enum"] | null
          tipo_recurso?: Database["public"]["Enums"]["tipo_recurso_enum"] | null
          tipo_violencia_genero?: string | null
          tribunal_direccion?: string | null
          tribunal_interviniente?: string | null
          ultimo_movimiento?: string | null
          updated_at?: string | null
          violencia_genero?: boolean
          vocalia_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "causas_borrado_por_fkey"
            columns: ["borrado_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "causas_causa_conexa_id_fkey"
            columns: ["causa_conexa_id"]
            isOneToOne: false
            referencedRelation: "causas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "causas_creado_por_fkey"
            columns: ["creado_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "causas_modificado_por_fkey"
            columns: ["modificado_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "causas_subestado_tramite_id_fkey"
            columns: ["subestado_tramite_id"]
            isOneToOne: false
            referencedRelation: "subestados_tramite"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "causas_vocalia_id_fkey"
            columns: ["vocalia_id"]
            isOneToOne: false
            referencedRelation: "vocalias"
            referencedColumns: ["id"]
          },
        ]
      }
      dias_inhabiles: {
        Row: {
          descripcion: string | null
          fecha: string
          tipo: string
        }
        ComputedFields: never
        Insert: {
          descripcion?: string | null
          fecha: string
          tipo?: string
        }
        Update: {
          descripcion?: string | null
          fecha?: string
          tipo?: string
        }
        Relationships: []
      }
      estadisticas_custom: {
        Row: {
          campo: string
          color: string | null
          creado_por: string | null
          created_at: string | null
          id: string
          nombre: string
          valor: string
          vocalia_id: string
        }
        ComputedFields: never
        Insert: {
          campo: string
          color?: string | null
          creado_por?: string | null
          created_at?: string | null
          id?: string
          nombre: string
          valor: string
          vocalia_id: string
        }
        Update: {
          campo?: string
          color?: string | null
          creado_por?: string | null
          created_at?: string | null
          id?: string
          nombre?: string
          valor?: string
          vocalia_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "estadisticas_custom_vocalia_id_fkey"
            columns: ["vocalia_id"]
            isOneToOne: false
            referencedRelation: "vocalias"
            referencedColumns: ["id"]
          },
        ]
      }
      eventos: {
        Row: {
          borrado_en: string | null
          borrado_por: string | null
          categoria_personalizada_id: string | null
          causa_id: string
          completado: boolean | null
          creado_por: string | null
          created_at: string | null
          descripcion: string | null
          fecha_hora: string | null
          fecha_hora_fin: string | null
          google_event_id: string | null
          id: string
          modificado_por: string | null
          sujeto_id: string | null
          tipo_evento: string | null
          titulo: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          borrado_en?: string | null
          borrado_por?: string | null
          categoria_personalizada_id?: string | null
          causa_id: string
          completado?: boolean | null
          creado_por?: string | null
          created_at?: string | null
          descripcion?: string | null
          fecha_hora?: string | null
          fecha_hora_fin?: string | null
          google_event_id?: string | null
          id?: string
          modificado_por?: string | null
          sujeto_id?: string | null
          tipo_evento?: string | null
          titulo: string
          updated_at?: string | null
        }
        Update: {
          borrado_en?: string | null
          borrado_por?: string | null
          categoria_personalizada_id?: string | null
          causa_id?: string
          completado?: boolean | null
          creado_por?: string | null
          created_at?: string | null
          descripcion?: string | null
          fecha_hora?: string | null
          fecha_hora_fin?: string | null
          google_event_id?: string | null
          id?: string
          modificado_por?: string | null
          sujeto_id?: string | null
          tipo_evento?: string | null
          titulo?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "eventos_borrado_por_fkey"
            columns: ["borrado_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "eventos_categoria_personalizada_id_fkey"
            columns: ["categoria_personalizada_id"]
            isOneToOne: false
            referencedRelation: "categorias_personalizadas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "eventos_causa_id_fkey"
            columns: ["causa_id"]
            isOneToOne: false
            referencedRelation: "causas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "eventos_creado_por_fkey"
            columns: ["creado_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "eventos_modificado_por_fkey"
            columns: ["modificado_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "eventos_sujeto_id_fkey"
            columns: ["sujeto_id"]
            isOneToOne: false
            referencedRelation: "sujetos"
            referencedColumns: ["id"]
          },
        ]
      }
      google_calendar_sync: {
        Row: {
          access_token: string
          activo: boolean
          created_at: string
          google_calendar_id: string
          id: string
          refresh_token: string
          token_expires_at: string | null
          updated_at: string
          user_id: string
          vocalia_id: string
        }
        ComputedFields: never
        Insert: {
          access_token: string
          activo?: boolean
          created_at?: string
          google_calendar_id: string
          id?: string
          refresh_token: string
          token_expires_at?: string | null
          updated_at?: string
          user_id: string
          vocalia_id: string
        }
        Update: {
          access_token?: string
          activo?: boolean
          created_at?: string
          google_calendar_id?: string
          id?: string
          refresh_token?: string
          token_expires_at?: string | null
          updated_at?: string
          user_id?: string
          vocalia_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "google_calendar_sync_vocalia_id_fkey"
            columns: ["vocalia_id"]
            isOneToOne: false
            referencedRelation: "vocalias"
            referencedColumns: ["id"]
          },
        ]
      }
      invitaciones: {
        Row: {
          created_at: string | null
          email_invitado: string
          expira_en: string | null
          id: string
          invitado_por: string | null
          rol_a_asignar: Database["public"]["Enums"]["rol_miembro_enum"] | null
          token: string
          tribunal_id: string
          usado: boolean | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          email_invitado: string
          expira_en?: string | null
          id?: string
          invitado_por?: string | null
          rol_a_asignar?: Database["public"]["Enums"]["rol_miembro_enum"] | null
          token?: string
          tribunal_id: string
          usado?: boolean | null
        }
        Update: {
          created_at?: string | null
          email_invitado?: string
          expira_en?: string | null
          id?: string
          invitado_por?: string | null
          rol_a_asignar?: Database["public"]["Enums"]["rol_miembro_enum"] | null
          token?: string
          tribunal_id?: string
          usado?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "invitaciones_invitado_por_fkey"
            columns: ["invitado_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invitaciones_tribunal_id_fkey"
            columns: ["tribunal_id"]
            isOneToOne: false
            referencedRelation: "tribunales"
            referencedColumns: ["id"]
          },
        ]
      }
      listas_personalizadas: {
        Row: {
          creado_por: string | null
          created_at: string
          id: string
          mostrar_en_calendario: boolean
          nombre: string
          oculta_de: string[]
          seleccionable_click_derecho: boolean
          solo_admin: boolean
          vocalia_id: string
        }
        ComputedFields: never
        Insert: {
          creado_por?: string | null
          created_at?: string
          id?: string
          mostrar_en_calendario?: boolean
          nombre: string
          oculta_de?: string[]
          seleccionable_click_derecho?: boolean
          solo_admin?: boolean
          vocalia_id: string
        }
        Update: {
          creado_por?: string | null
          created_at?: string
          id?: string
          mostrar_en_calendario?: boolean
          nombre?: string
          oculta_de?: string[]
          seleccionable_click_derecho?: boolean
          solo_admin?: boolean
          vocalia_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "listas_personalizadas_vocalia_id_fkey"
            columns: ["vocalia_id"]
            isOneToOne: false
            referencedRelation: "vocalias"
            referencedColumns: ["id"]
          },
        ]
      }
      listas_personalizadas_causas: {
        Row: {
          added_at: string
          agregado_por: string | null
          causa_id: string
          lista_id: string
        }
        ComputedFields: never
        Insert: {
          added_at?: string
          agregado_por?: string | null
          causa_id: string
          lista_id: string
        }
        Update: {
          added_at?: string
          agregado_por?: string | null
          causa_id?: string
          lista_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "listas_personalizadas_causas_causa_id_fkey"
            columns: ["causa_id"]
            isOneToOne: false
            referencedRelation: "causas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listas_personalizadas_causas_lista_id_fkey"
            columns: ["lista_id"]
            isOneToOne: false
            referencedRelation: "listas_personalizadas"
            referencedColumns: ["id"]
          },
        ]
      }
      metricas: {
        Row: {
          auto_fuente: string | null
          color: string | null
          created_at: string | null
          id: string
          nombre: string
          orden: number | null
          origen: string
          tipo_conteo: string
          unidad: string | null
          vocalia_id: string
        }
        ComputedFields: never
        Insert: {
          auto_fuente?: string | null
          color?: string | null
          created_at?: string | null
          id?: string
          nombre: string
          orden?: number | null
          origen?: string
          tipo_conteo?: string
          unidad?: string | null
          vocalia_id: string
        }
        Update: {
          auto_fuente?: string | null
          color?: string | null
          created_at?: string | null
          id?: string
          nombre?: string
          orden?: number | null
          origen?: string
          tipo_conteo?: string
          unidad?: string | null
          vocalia_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "metricas_vocalia_id_fkey"
            columns: ["vocalia_id"]
            isOneToOne: false
            referencedRelation: "vocalias"
            referencedColumns: ["id"]
          },
        ]
      }
      metricas_datos: {
        Row: {
          causa_id: string | null
          created_at: string | null
          id: string
          metrica_id: string
          nota: string | null
          periodo_fin: string
          periodo_inicio: string
          valor: number
          vocalia_id: string
        }
        ComputedFields: never
        Insert: {
          causa_id?: string | null
          created_at?: string | null
          id?: string
          metrica_id: string
          nota?: string | null
          periodo_fin: string
          periodo_inicio: string
          valor?: number
          vocalia_id: string
        }
        Update: {
          causa_id?: string | null
          created_at?: string | null
          id?: string
          metrica_id?: string
          nota?: string | null
          periodo_fin?: string
          periodo_inicio?: string
          valor?: number
          vocalia_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "metricas_datos_causa_id_fkey"
            columns: ["causa_id"]
            isOneToOne: false
            referencedRelation: "causas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "metricas_datos_metrica_id_fkey"
            columns: ["metrica_id"]
            isOneToOne: false
            referencedRelation: "metricas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "metricas_datos_vocalia_id_fkey"
            columns: ["vocalia_id"]
            isOneToOne: false
            referencedRelation: "vocalias"
            referencedColumns: ["id"]
          },
        ]
      }
      miembros_tribunal: {
        Row: {
          created_at: string | null
          id: string
          rol: Database["public"]["Enums"]["rol_miembro_enum"] | null
          tribunal_id: string
          usuario_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          rol?: Database["public"]["Enums"]["rol_miembro_enum"] | null
          tribunal_id: string
          usuario_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          rol?: Database["public"]["Enums"]["rol_miembro_enum"] | null
          tribunal_id?: string
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "miembros_tribunal_tribunal_id_fkey"
            columns: ["tribunal_id"]
            isOneToOne: false
            referencedRelation: "tribunales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "miembros_tribunal_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      migracion_pendientes: {
        Row: {
          archivo_origen: string | null
          created_at: string
          datos_crudos: string
          id: string
          razon: string | null
          sujeto_propuesto: Json | null
          vocalia_id: string
        }
        ComputedFields: never
        Insert: {
          archivo_origen?: string | null
          created_at?: string
          datos_crudos: string
          id?: string
          razon?: string | null
          sujeto_propuesto?: Json | null
          vocalia_id: string
        }
        Update: {
          archivo_origen?: string | null
          created_at?: string
          datos_crudos?: string
          id?: string
          razon?: string | null
          sujeto_propuesto?: Json | null
          vocalia_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "migracion_pendientes_vocalia_id_fkey"
            columns: ["vocalia_id"]
            isOneToOne: false
            referencedRelation: "vocalias"
            referencedColumns: ["id"]
          },
        ]
      }
      migraciones_jobs: {
        Row: {
          archivo_meta: NonNullable<Json>
          archivo_nombre: string
          created_at: string
          error_mensaje: string | null
          estado: string
          filas_rojas: NonNullable<Json>
          id: string
          lotes_fallidos: number
          lotes_pendientes: NonNullable<Json>
          lotes_procesados: number
          resultados: NonNullable<Json>
          total_lotes: number
          updated_at: string
          usuario_id: string
          vocalia_id: string
        }
        ComputedFields: never
        Insert: {
          archivo_meta?: NonNullable<Json>
          archivo_nombre: string
          created_at?: string
          error_mensaje?: string | null
          estado?: string
          filas_rojas?: NonNullable<Json>
          id?: string
          lotes_fallidos?: number
          lotes_pendientes?: NonNullable<Json>
          lotes_procesados?: number
          resultados?: NonNullable<Json>
          total_lotes?: number
          updated_at?: string
          usuario_id: string
          vocalia_id: string
        }
        Update: {
          archivo_meta?: NonNullable<Json>
          archivo_nombre?: string
          created_at?: string
          error_mensaje?: string | null
          estado?: string
          filas_rojas?: NonNullable<Json>
          id?: string
          lotes_fallidos?: number
          lotes_pendientes?: NonNullable<Json>
          lotes_procesados?: number
          resultados?: NonNullable<Json>
          total_lotes?: number
          updated_at?: string
          usuario_id?: string
          vocalia_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "migraciones_jobs_vocalia_id_fkey"
            columns: ["vocalia_id"]
            isOneToOne: false
            referencedRelation: "vocalias"
            referencedColumns: ["id"]
          },
        ]
      }
      perfiles: {
        Row: {
          created_at: string | null
          email: string | null
          id: string
          nombre_completo: string | null
          rol_global: Database["public"]["Enums"]["rol_global_enum"] | null
          tutorial_completado: boolean
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          email?: string | null
          id: string
          nombre_completo?: string | null
          rol_global?: Database["public"]["Enums"]["rol_global_enum"] | null
          tutorial_completado?: boolean
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string | null
          id?: string
          nombre_completo?: string | null
          rol_global?: Database["public"]["Enums"]["rol_global_enum"] | null
          tutorial_completado?: boolean
          updated_at?: string | null
        }
        Relationships: []
      }
      plantillas_plazo: {
        Row: {
          creado_por: string | null
          created_at: string | null
          dias: number
          id: string
          nombre: string
          tipo_dias: string
          titulo: string
          tribunal_id: string
        }
        ComputedFields: never
        Insert: {
          creado_por?: string | null
          created_at?: string | null
          dias: number
          id?: string
          nombre: string
          tipo_dias: string
          titulo: string
          tribunal_id: string
        }
        Update: {
          creado_por?: string | null
          created_at?: string | null
          dias?: number
          id?: string
          nombre?: string
          tipo_dias?: string
          titulo?: string
          tribunal_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "plantillas_plazo_tribunal_id_fkey"
            columns: ["tribunal_id"]
            isOneToOne: false
            referencedRelation: "tribunales"
            referencedColumns: ["id"]
          },
        ]
      }
      preferencias_lista_usuario: {
        Row: {
          col_order: Json | null
          cols_custom: Json | null
          cols_hidden: Json | null
          id: string
          list_key: string
          updated_at: string | null
          usuario_id: string
        }
        ComputedFields: never
        Insert: {
          col_order?: Json | null
          cols_custom?: Json | null
          cols_hidden?: Json | null
          id?: string
          list_key: string
          updated_at?: string | null
          usuario_id?: string
        }
        Update: {
          col_order?: Json | null
          cols_custom?: Json | null
          cols_hidden?: Json | null
          id?: string
          list_key?: string
          updated_at?: string | null
          usuario_id?: string
        }
        Relationships: []
      }
      prescripciones: {
        Row: {
          created_at: string
          descripcion: string | null
          fecha: string
          id: string
          sujeto_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          descripcion?: string | null
          fecha: string
          id?: string
          sujeto_id: string
        }
        Update: {
          created_at?: string
          descripcion?: string | null
          fecha?: string
          id?: string
          sujeto_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "prescripciones_sujeto_id_fkey"
            columns: ["sujeto_id"]
            isOneToOne: false
            referencedRelation: "sujetos"
            referencedColumns: ["id"]
          },
        ]
      }
      push_alertas_enviadas: {
        Row: {
          enviada_en: string
          fecha_objetivo: string
          id: string
          recurso_id: string
          tipo: string
          ventana: string
        }
        ComputedFields: never
        Insert: {
          enviada_en?: string
          fecha_objetivo: string
          id?: string
          recurso_id: string
          tipo: string
          ventana: string
        }
        Update: {
          enviada_en?: string
          fecha_objetivo?: string
          id?: string
          recurso_id?: string
          tipo?: string
          ventana?: string
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          activo: boolean
          created_at: string
          endpoint: string
          id: string
          subscription: NonNullable<Json>
          updated_at: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          created_at?: string
          endpoint: string
          id?: string
          subscription: NonNullable<Json>
          updated_at?: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          activo?: boolean
          created_at?: string
          endpoint?: string
          id?: string
          subscription?: NonNullable<Json>
          updated_at?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      relevamientos: {
        Row: {
          alcance: string
          cerrado_at: string | null
          config: Json | null
          creado_por: string | null
          created_at: string | null
          datos: Json | null
          estado: string
          id: string
          nombre: string
          periodo_fin: string
          periodo_inicio: string
          tribunal_id: string | null
          vocalia_id: string | null
        }
        ComputedFields: never
        Insert: {
          alcance?: string
          cerrado_at?: string | null
          config?: Json | null
          creado_por?: string | null
          created_at?: string | null
          datos?: Json | null
          estado?: string
          id?: string
          nombre: string
          periodo_fin: string
          periodo_inicio: string
          tribunal_id?: string | null
          vocalia_id?: string | null
        }
        Update: {
          alcance?: string
          cerrado_at?: string | null
          config?: Json | null
          creado_por?: string | null
          created_at?: string | null
          datos?: Json | null
          estado?: string
          id?: string
          nombre?: string
          periodo_fin?: string
          periodo_inicio?: string
          tribunal_id?: string | null
          vocalia_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "relevamientos_tribunal_id_fkey"
            columns: ["tribunal_id"]
            isOneToOne: false
            referencedRelation: "tribunales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "relevamientos_vocalia_id_fkey"
            columns: ["vocalia_id"]
            isOneToOne: false
            referencedRelation: "vocalias"
            referencedColumns: ["id"]
          },
        ]
      }
      subestados_tramite: {
        Row: {
          created_at: string
          estado_causa: Database["public"]["Enums"]["estado_causa_enum"]
          id: string
          nombre: string
          orden: number
          vocalia_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          estado_causa?: Database["public"]["Enums"]["estado_causa_enum"]
          id?: string
          nombre: string
          orden?: number
          vocalia_id: string
        }
        Update: {
          created_at?: string
          estado_causa?: Database["public"]["Enums"]["estado_causa_enum"]
          id?: string
          nombre?: string
          orden?: number
          vocalia_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subestados_tramite_vocalia_id_fkey"
            columns: ["vocalia_id"]
            isOneToOne: false
            referencedRelation: "vocalias"
            referencedColumns: ["id"]
          },
        ]
      }
      sujetos: {
        Row: {
          borrado_en: string | null
          borrado_por: string | null
          causa_id: string
          creado_por: string | null
          created_at: string | null
          defensor: string | null
          delito: string | null
          fecha_detencion: string | null
          id: string
          lugar_alojamiento: string | null
          modificado_por: string | null
          nombre_completo: string
          observaciones: string | null
          prescripcion_fecha: string | null
          situacion_libertad: Database["public"]["Enums"]["situacion_libertad_enum"]
          tipo_violencia_genero: string | null
          updated_at: string | null
          vencimiento_pena: string | null
          vencimiento_pena_nota: string | null
          vencimiento_pp: string | null
          vencimiento_sjp: string | null
          violencia_genero: boolean
        }
        ComputedFields: never
        Insert: {
          borrado_en?: string | null
          borrado_por?: string | null
          causa_id: string
          creado_por?: string | null
          created_at?: string | null
          defensor?: string | null
          delito?: string | null
          fecha_detencion?: string | null
          id?: string
          lugar_alojamiento?: string | null
          modificado_por?: string | null
          nombre_completo: string
          observaciones?: string | null
          prescripcion_fecha?: string | null
          situacion_libertad?: Database["public"]["Enums"]["situacion_libertad_enum"]
          tipo_violencia_genero?: string | null
          updated_at?: string | null
          vencimiento_pena?: string | null
          vencimiento_pena_nota?: string | null
          vencimiento_pp?: string | null
          vencimiento_sjp?: string | null
          violencia_genero?: boolean
        }
        Update: {
          borrado_en?: string | null
          borrado_por?: string | null
          causa_id?: string
          creado_por?: string | null
          created_at?: string | null
          defensor?: string | null
          delito?: string | null
          fecha_detencion?: string | null
          id?: string
          lugar_alojamiento?: string | null
          modificado_por?: string | null
          nombre_completo?: string
          observaciones?: string | null
          prescripcion_fecha?: string | null
          situacion_libertad?: Database["public"]["Enums"]["situacion_libertad_enum"]
          tipo_violencia_genero?: string | null
          updated_at?: string | null
          vencimiento_pena?: string | null
          vencimiento_pena_nota?: string | null
          vencimiento_pp?: string | null
          vencimiento_sjp?: string | null
          violencia_genero?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "sujetos_borrado_por_fkey"
            columns: ["borrado_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sujetos_causa_id_fkey"
            columns: ["causa_id"]
            isOneToOne: false
            referencedRelation: "causas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sujetos_creado_por_fkey"
            columns: ["creado_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sujetos_modificado_por_fkey"
            columns: ["modificado_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      tablero_columnas: {
        Row: {
          ambito: string
          color: string | null
          created_at: string
          id: string
          lista_id: string
          nombre: string
          orden: number
          tablero_id: string
        }
        ComputedFields: never
        Insert: {
          ambito?: string
          color?: string | null
          created_at?: string
          id?: string
          lista_id: string
          nombre: string
          orden?: number
          tablero_id: string
        }
        Update: {
          ambito?: string
          color?: string | null
          created_at?: string
          id?: string
          lista_id?: string
          nombre?: string
          orden?: number
          tablero_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tablero_columnas_lista_id_fkey"
            columns: ["lista_id"]
            isOneToOne: false
            referencedRelation: "tablero_listas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tablero_columnas_tablero_id_fkey"
            columns: ["tablero_id"]
            isOneToOne: false
            referencedRelation: "tableros"
            referencedColumns: ["id"]
          },
        ]
      }
      tablero_listas: {
        Row: {
          ambito: string
          color: string | null
          created_at: string
          editores: string[]
          id: string
          nombre: string
          orden: number
          tablero_id: string
          usuario_id: string
        }
        ComputedFields: never
        Insert: {
          ambito?: string
          color?: string | null
          created_at?: string
          editores?: string[]
          id?: string
          nombre: string
          orden?: number
          tablero_id: string
          usuario_id?: string
        }
        Update: {
          ambito?: string
          color?: string | null
          created_at?: string
          editores?: string[]
          id?: string
          nombre?: string
          orden?: number
          tablero_id?: string
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tablero_listas_tablero_id_fkey"
            columns: ["tablero_id"]
            isOneToOne: false
            referencedRelation: "tableros"
            referencedColumns: ["id"]
          },
        ]
      }
      tablero_tarjetas: {
        Row: {
          causa_id: string | null
          columna_id: string
          creado_por: string | null
          created_at: string
          descripcion: string | null
          fecha_hora: string | null
          fecha_hora_fin: string | null
          google_event_id: string | null
          id: string
          orden: number
          titulo: string
        }
        ComputedFields: never
        Insert: {
          causa_id?: string | null
          columna_id: string
          creado_por?: string | null
          created_at?: string
          descripcion?: string | null
          fecha_hora?: string | null
          fecha_hora_fin?: string | null
          google_event_id?: string | null
          id?: string
          orden?: number
          titulo: string
        }
        Update: {
          causa_id?: string | null
          columna_id?: string
          creado_por?: string | null
          created_at?: string
          descripcion?: string | null
          fecha_hora?: string | null
          fecha_hora_fin?: string | null
          google_event_id?: string | null
          id?: string
          orden?: number
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "tablero_tarjetas_causa_id_fkey"
            columns: ["causa_id"]
            isOneToOne: false
            referencedRelation: "causas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tablero_tarjetas_columna_id_fkey"
            columns: ["columna_id"]
            isOneToOne: false
            referencedRelation: "tablero_columnas"
            referencedColumns: ["id"]
          },
        ]
      }
      tableros: {
        Row: {
          created_at: string
          id: string
          nombre: string
          orden: number
          usuario_id: string
          vocalia_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          nombre: string
          orden?: number
          usuario_id: string
          vocalia_id: string
        }
        Update: {
          created_at?: string
          id?: string
          nombre?: string
          orden?: number
          usuario_id?: string
          vocalia_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tableros_vocalia_id_fkey"
            columns: ["vocalia_id"]
            isOneToOne: false
            referencedRelation: "vocalias"
            referencedColumns: ["id"]
          },
        ]
      }
      tribunales: {
        Row: {
          codigo_acceso: string | null
          created_at: string | null
          eliminado_en: string | null
          eliminado_por: string | null
          id: string
          modo: Database["public"]["Enums"]["modo_tribunal_enum"]
          nombre: string
          nombres_listas: NonNullable<Json>
          tipo_oficina: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          codigo_acceso?: string | null
          created_at?: string | null
          eliminado_en?: string | null
          eliminado_por?: string | null
          id?: string
          modo?: Database["public"]["Enums"]["modo_tribunal_enum"]
          nombre: string
          nombres_listas?: NonNullable<Json>
          tipo_oficina: string
          updated_at?: string | null
        }
        Update: {
          codigo_acceso?: string | null
          created_at?: string | null
          eliminado_en?: string | null
          eliminado_por?: string | null
          id?: string
          modo?: Database["public"]["Enums"]["modo_tribunal_enum"]
          nombre?: string
          nombres_listas?: NonNullable<Json>
          tipo_oficina?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      vocalia_passwords: {
        Row: {
          created_at: string
          password_hash: string
          updated_at: string
          vocalia_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          password_hash: string
          updated_at?: string
          vocalia_id: string
        }
        Update: {
          created_at?: string
          password_hash?: string
          updated_at?: string
          vocalia_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vocalia_passwords_vocalia_id_fkey"
            columns: ["vocalia_id"]
            isOneToOne: true
            referencedRelation: "vocalias"
            referencedColumns: ["id"]
          },
        ]
      }
      vocalias: {
        Row: {
          created_at: string | null
          eliminado_en: string | null
          eliminado_por: string | null
          id: string
          nombre: string
          tribunal_id: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          eliminado_en?: string | null
          eliminado_por?: string | null
          id?: string
          nombre: string
          tribunal_id: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          eliminado_en?: string | null
          eliminado_por?: string | null
          id?: string
          nombre?: string
          tribunal_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vocalias_tribunal_id_fkey"
            columns: ["tribunal_id"]
            isOneToOne: false
            referencedRelation: "tribunales"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      abandonar_tribunal_archivar: {
        Args: { p_tribunal_id: string }
        Returns: undefined
      }
      abandonar_tribunal_eliminar_todo: {
        Args: { p_tribunal_id: string }
        Returns: undefined
      }
      aceptar_invitacion: { Args: { p_token: string }; Returns: string }
      crear_categoria_con_eventos: {
        Args: { p_nombre: string; p_vocalia_id: string }
        Returns: string
      }
      crear_lista_personalizada: {
        Args: { p_nombre: string; p_vocalia_id: string }
        Returns: string
      }
      crear_tribunal: {
        Args: { p_nombre: string; p_tipo_oficina: string }
        Returns: string
      }
      cuenta_admins_tribunal: {
        Args: { p_tribunal_id: string }
        Returns: number
      }
      definir_password_vocalia: {
        Args: { p_password: string; p_vocalia_id: string }
        Returns: undefined
      }
      eliminar_tribunal_definitivo: {
        Args: { p_tribunal_id: string }
        Returns: undefined
      }
      eliminar_vocalia: { Args: { p_vocalia_id: string }; Returns: undefined }
      es_admin_de_vocalia: { Args: { p_vocalia_id: string }; Returns: boolean }
      es_admin_tribunal: { Args: { p_tribunal_id: string }; Returns: boolean }
      es_lector_tribunal: { Args: { p_tribunal_id: string }; Returns: boolean }
      es_miembro_de_vocalia: {
        Args: { p_vocalia_id: string }
        Returns: boolean
      }
      es_miembro_tribunal: { Args: { p_tribunal_id: string }; Returns: boolean }
      es_superadmin: { Args: Record<PropertyKey, never>; Returns: boolean }
      listar_vocalias_papelera: {
        Args: Record<PropertyKey, never>
        Returns: {
          causas_count: number
          eliminado_en: string
          eliminado_por: string
          eliminado_por_nombre: string
          id: string
          nombre: string
          tribunal_id: string
          tribunal_nombre: string
        }[]
      }
      puede_acceder_columna: {
        Args: { p_columna_id: string }
        Returns: boolean
      }
      puede_acceder_tablero: {
        Args: { p_tablero_id: string }
        Returns: boolean
      }
      puede_editar_columna: { Args: { p_columna_id: string }; Returns: boolean }
      puede_editar_lista_tablero: {
        Args: { p_lista_id: string }
        Returns: boolean
      }
      puede_editar_tablero: { Args: { p_tablero_id: string }; Returns: boolean }
      puede_editar_vocalia: { Args: { p_vocalia_id: string }; Returns: boolean }
      puede_ver_lista_tablero: {
        Args: { p_lista_id: string }
        Returns: boolean
      }
      restaurar_tribunal: {
        Args: { p_tribunal_id: string }
        Returns: undefined
      }
      restaurar_vocalia: { Args: { p_vocalia_id: string }; Returns: undefined }
      superadmin_cambiar_rol_global: {
        Args: {
          p_rol: Database["public"]["Enums"]["rol_global_enum"]
          p_usuario_id: string
        }
        Returns: undefined
      }
      superadmin_ultimo_movimiento: {
        Args: Record<PropertyKey, never>
        Returns: {
          tribunal_id: string
          ultimo_movimiento: string
        }[]
      }
      unirse_por_codigo: { Args: { p_codigo: string }; Returns: string }
      verificar_password_vocalia: {
        Args: { p_password: string; p_vocalia_id: string }
        Returns: boolean
      }
      vocalia_tiene_password: {
        Args: { p_vocalia_id: string }
        Returns: boolean
      }
    }
    Enums: {
      estado_causa_enum:
        | "tramite"
        | "recurso"
        | "terminada"
        | "delegada"
        | "para_sentencia"
        | "para_comunicar"
      modo_tribunal_enum: "lista_unica" | "vocalias_separadas"
      rol_global_enum: "superadmin" | "usuario"
      rol_miembro_enum: "admin" | "miembro" | "lector"
      situacion_libertad_enum:
        | "libre"
        | "detenido"
        | "rebelde"
        | "probation"
        | "condenado"
        | "paradero"
      tipo_proceso_enum: "unipersonal" | "colegiado"
      tipo_recurso_enum:
        | "casacion"
        | "rex"
        | "queja_corte"
        | "apelacion"
        | "tsj"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      estado_causa_enum: [
        "tramite",
        "recurso",
        "terminada",
        "delegada",
        "para_sentencia",
        "para_comunicar",
      ],
      modo_tribunal_enum: ["lista_unica", "vocalias_separadas"],
      rol_global_enum: ["superadmin", "usuario"],
      rol_miembro_enum: ["admin", "miembro", "lector"],
      situacion_libertad_enum: [
        "libre",
        "detenido",
        "rebelde",
        "probation",
        "condenado",
        "paradero",
      ],
      tipo_proceso_enum: ["unipersonal", "colegiado"],
      tipo_recurso_enum: ["casacion", "rex", "queja_corte", "apelacion", "tsj"],
    },
  },
} as const
