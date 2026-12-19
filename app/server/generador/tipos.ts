// Contrato común de los generadores de propuestas (Claude o simulado).
import type { PedidoEntrada, Propuesta } from "../../compartido/esquemas.ts";
import type { EntradaCatalogo } from "../biblioteca.ts";

export interface ContextoGeneracion {
  pedido: PedidoEntrada;
  /** Material que se puede usar (ya filtrado: existe y no tiene autorización "no"). */
  material: EntradaCatalogo[];
  /** Propuesta anterior y pedidos de cambio, cuando la persona pide cambios. */
  propuestaAnterior: Propuesta | null;
  comentarios: string[];
}

/** Revisa una propuesta y devuelve los errores que obligan a corregirla. */
export type Validador = (p: Propuesta) => { errores: string[]; advertencias: string[] };

export interface Uso {
  entrada: number;
  salida: number;
  cache_leida: number;
  cache_escrita: number;
  llamadas: number;
}

export const USO_CERO: Uso = { entrada: 0, salida: 0, cache_leida: 0, cache_escrita: 0, llamadas: 0 };

export interface ResultadoGeneracion {
  propuesta: Propuesta;
  /** Errores que siguieron después de las vueltas de corrección (vacío si quedó bien). */
  errores: string[];
  advertencias: string[];
  /** Errores de cada vuelta que hubo que corregir: muestran qué reglas del prompt no se cumplen a la primera. */
  correcciones?: string[][];
  uso: Uso;
}

export interface Generador {
  readonly nombre: "claude" | "simulado";
  generar(ctx: ContextoGeneracion, validar: Validador): Promise<ResultadoGeneracion>;
}

export class RechazoDelModelo extends Error {}
