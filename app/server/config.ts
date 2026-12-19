// Configuración de la app. Todo lo que cambia entre la computadora de desarrollo y el servidor
// se lee de variables de entorno (nunca se escriben claves en el código).
import path from "node:path";
import { fileURLToPath } from "node:url";

const aqui = path.dirname(fileURLToPath(import.meta.url));
export const RAIZ_REPO = path.resolve(aqui, "../..");

import type { Precios } from "./costo.ts";

export type TipoGenerador = "claude" | "simulado";

export interface Config {
  puerto: number;
  host: string;
  dirDatos: string;
  generador: TipoGenerador;
  modelo: string;
  /**
   * Clave de la API de Claude para la app. Si no está, el SDK usa ANTHROPIC_API_KEY o la sesión de
   * `ant auth login`. Tiene nombre propio para que, en una sesión de Claude Code en la nube, la clave del
   * instituto no se confunda con la de Claude Code mismo.
   */
  claveClaude: string | undefined;
  python: string;
  /** Dólares por millón de tokens, para estimar el costo de cada pedido. */
  precios: Precios;
  /** Archivos de la interfaz ya compilada (npm run build). */
  dirWeb: string;
}

export function leerConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const generador = (env.GENERADOR ?? "simulado") as TipoGenerador;
  if (generador !== "claude" && generador !== "simulado") {
    throw new Error(`GENERADOR debe ser "claude" o "simulado", no "${generador}"`);
  }
  return {
    puerto: Number(env.PUERTO ?? 3001),
    // Por defecto solo escucha en esta computadora: hasta tener inicio de sesión (fase 2)
    // la app no tiene que quedar expuesta a la red.
    host: env.HOST ?? "127.0.0.1",
    dirDatos: path.resolve(env.DIR_DATOS ?? path.join(RAIZ_REPO, "app", "datos")),
    generador,
    modelo: env.MODELO_CLAUDE ?? "claude-opus-5-5",
    claveClaude: env.IITA_CLAVE_CLAUDE?.trim() || undefined,
    python: env.PYTHON ?? "python3",
    // Precios del modelo por defecto al escribir esto. Si cambian o se usa otro modelo,
    // ajustarlos con estas variables (dólares por millón de tokens).
    precios: {
      entrada: numero(env.PRECIO_ENTRADA, 4),
      salida: numero(env.PRECIO_SALIDA, 20),
      cache_leida: numero(env.PRECIO_CACHE_LEIDA, 0.2),
      cache_escrita: numero(env.PRECIO_CACHE_ESCRITA, 5),
    },
    dirWeb: path.join(RAIZ_REPO, "app", "web", "dist"),
  };
}

function numero(valor: string | undefined, porDefecto: number): number {
  if (valor === undefined || valor === "") return porDefecto;
  const n = Number(valor);
  if (!Number.isFinite(n) || n < 0) throw new Error(`Valor inválido: "${valor}" (se esperaba un número)`);
  return n;
}
