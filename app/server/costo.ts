// Costo de las llamadas a Claude. Los precios son en dólares por millón de tokens y se pueden
// cambiar con variables de entorno (ver config.ts): verificar los vigentes en la página de precios
// de Anthropic antes de sacar conclusiones de presupuesto.
import type { UsoPedido } from "../compartido/esquemas.ts";

export interface Precios {
  entrada: number;
  salida: number;
  /** Lectura de la caché de prompts (el prompt de sistema repetido entre pedidos). */
  cache_leida: number;
  /** Escritura en la caché (la primera vez que se manda el prompt de sistema). */
  cache_escrita: number;
}

type Tokens = Pick<UsoPedido, "entrada" | "salida" | "cache_leida" | "cache_escrita">;

export function costoUSD(u: Tokens, p: Precios): number {
  const total =
    (u.entrada ?? 0) * p.entrada +
    (u.salida ?? 0) * p.salida +
    (u.cache_leida ?? 0) * p.cache_leida +
    (u.cache_escrita ?? 0) * p.cache_escrita;
  return Math.round((total / 1_000_000) * 10_000) / 10_000;
}

/** Suma el uso de una generación nueva al acumulado del pedido y recalcula el costo. */
export function acumular(
  anterior: UsoPedido,
  nuevo: Tokens & { llamadas: number; segundos: number },
  generador: string,
  p: Precios,
): UsoPedido {
  const suma = (a?: number, b?: number) => (a ?? 0) + (b ?? 0);
  const u: UsoPedido = {
    generador,
    llamadas: suma(anterior.llamadas, nuevo.llamadas),
    entrada: suma(anterior.entrada, nuevo.entrada),
    salida: suma(anterior.salida, nuevo.salida),
    cache_leida: suma(anterior.cache_leida, nuevo.cache_leida),
    cache_escrita: suma(anterior.cache_escrita, nuevo.cache_escrita),
    segundos: Math.round(suma(anterior.segundos, nuevo.segundos)),
  };
  return { ...u, costo_usd: costoUSD(u, p) };
}
