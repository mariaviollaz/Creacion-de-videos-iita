// Esquemas de datos compartidos entre el servidor y la interfaz.
// Son la "fuente de verdad" de qué forma tiene cada dato: la API valida con ellos lo que llega
// del navegador y el generador se los pasa a Claude para que responda con esa misma forma.
import { z } from "zod";

// ---------- Pedido: lo que completa la persona en el formulario ----------

export const OBJETIVOS = {
  inscripciones: "Conseguir inscripciones o consultas",
  logro_evento: "Mostrar un logro o un evento",
  institucional: "Mostrar el instituto",
  otro: "Otro",
} as const;

export const PedidoEntrada = z.object({
  mensaje: z.string().trim().min(10, "Contá un poco más qué querés comunicar").max(2000),
  objetivo: z.enum(["inscripciones", "logro_evento", "institucional", "otro"]),
  publico: z.string().trim().max(300).default(""),
  datos: z.string().trim().max(2000).default(""),
  formatos: z.array(z.enum(["9x16", "16x9"])).min(1, "Elegí al menos un formato"),
  duracion: z.union([z.literal(15), z.literal(30), z.literal(45)]),
  eventos: z.array(z.string().max(120)).max(10).default([]),
});
export type PedidoEntrada = z.infer<typeof PedidoEntrada>;

export const CambiosEntrada = z.object({
  comentario: z.string().trim().min(3, "Escribí qué querés cambiar").max(2000),
});
export type CambiosEntrada = z.infer<typeof CambiosEntrada>;

// ---------- Propuesta: lo que devuelve Claude ----------
// Para las salidas estructuradas todos los campos son obligatorios: lo que no aplica va en null.

const AjusteFormato = z.object({
  posicion: z.enum(["abajo", "arriba", "centro"]).nullable()
    .describe("Dónde va el bloque de texto. null = el de la plantilla"),
  enfoque: z.string().nullable()
    .describe('Punto de la imagen que tiene que quedar a la vista, "x% y%". null = centro'),
});

export const EscenaPropuesta = z.object({
  plantilla: z.enum(["escena", "placa", "cierre"]),
  duracion: z.number().describe("Segundos, múltiplo de 0,5: escena 3 a 5, placa 3,5 a 5, cierre 4 a 5"),
  archivo: z.string().nullable()
    .describe("Ruta exacta de una foto o video del catálogo, o null"),
  desde: z.number().nullable().describe("Si el archivo es un video: segundo donde empieza el tramo"),
  encuadre: z.enum(["completo", "tarjeta"]).nullable(),
  movimiento: z.enum(["acercar", "alejar", "izquierda", "derecha", "quieto"]).nullable(),
  fondo: z.enum(["noche", "blanco"]).nullable().describe("Solo para placa"),
  etiqueta: z.string().nullable().describe("1 a 3 palabras"),
  titulo: z.string().nullable().describe("Hasta 6 palabras"),
  bajada: z.string().nullable().describe("Hasta 14 palabras"),
  mensaje: z.string().nullable().describe("Solo para cierre"),
  ajustes_9x16: AjusteFormato,
  ajustes_16x9: AjusteFormato,
  por_que: z.string().describe("Por qué esta escena y este material, en una frase"),
});
export type EscenaPropuesta = z.infer<typeof EscenaPropuesta>;

export const Propuesta = z.object({
  titulo_de_trabajo: z.string(),
  idea: z.string().describe("La idea del video en una frase"),
  escenas: z.array(EscenaPropuesta),
  transicion_despues_de_escena: z.number().int().nullable()
    .describe("Número de escena (desde 1) después de la cual va la transición de marca, o null"),
  datos_a_confirmar: z.array(z.string()),
  texto_publicacion: z.string().describe("Texto sugerido para la publicación, 2 o 3 líneas"),
});
export type Propuesta = z.infer<typeof Propuesta>;

// ---------- Lo que la API devuelve sobre un pedido ----------

export type EstadoPedido = "nuevo" | "generando" | "previa_lista" | "renderizando" | "listo" | "error";

export const NOMBRE_ESTADO: Record<EstadoPedido, string> = {
  nuevo: "En cola",
  generando: "Armando la propuesta",
  previa_lista: "Para revisar",
  renderizando: "Renderizando",
  listo: "Listo",
  error: "Con error",
};

export interface Archivo {
  nombre: string;
  url: string;
}

export interface Verificacion {
  archivo: string;
  aprobado: boolean;
  detalle: Record<string, unknown>;
}

/** Uso de Claude acumulado en un pedido (todas las vueltas de propuesta y de cambios). */
export interface UsoPedido {
  generador?: string;
  llamadas?: number;
  /** Tokens de entrada sin caché, de salida (incluye el razonamiento), y de caché leídos y escritos. */
  entrada?: number;
  salida?: number;
  cache_leida?: number;
  cache_escrita?: number;
  /** Segundos esperando al generador. */
  segundos?: number;
  /** Estimación con los precios de config.ts. */
  costo_usd?: number;
}

export interface PedidoVista {
  id: string;
  titulo: string;
  estado: EstadoPedido;
  pedido: PedidoEntrada;
  propuesta: Propuesta | null;
  problemas: string[];
  advertencias: string[];
  comentarios: { fecha: string; texto: string }[];
  previas: Archivo[];
  videos: Archivo[];
  verificacion: Verificacion[];
  uso: UsoPedido;
  error: string | null;
  posicion_en_cola: number | null;
  /** Nombre de quien hizo el pedido, si se hizo con inicio de sesión. */
  creado_por: string | null;
  /** Si el video terminado se copió a la carpeta de videos de Drive, el nombre de su carpeta. */
  carpeta_drive: string | null;
  creado: string;
  actualizado: string;
}

export interface ElementoBiblioteca {
  id: string;
  ruta: string;
  tipo: "foto" | "video";
  evento: string;
  orientacion: string;
  ancho: number;
  alto: number;
  duracion_s?: number;
  calidad: string;
  descripcion: string;
  etiquetas: string[];
  personas: string;
  autorizacion: string;
  destacado: boolean;
  miniatura: string | null;
}
