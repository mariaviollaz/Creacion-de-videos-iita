// Configuración de la app. Todo lo que cambia entre la computadora de desarrollo y el servidor
// se lee de variables de entorno (nunca se escriben claves en el código).
import path from "node:path";
import { fileURLToPath } from "node:url";

const aqui = path.dirname(fileURLToPath(import.meta.url));
export const RAIZ_REPO = path.resolve(aqui, "../..");

import type { Precios } from "./costo.ts";

export type TipoGenerador = "claude" | "simulado";

/**
 * "google": se entra con una cuenta de Google que esté en la lista de autorizados.
 * "desactivado": sin inicio de sesión, solo para usar la app en la misma computadora.
 */
export type ModoSesion = "google" | "desactivado";

export interface ConfigSesion {
  modo: ModoSesion;
  googleClienteId?: string;
  googleClienteSecreto?: string;
  /** Dirección con la que se abre la app (http://localhost:3001 o https://estudio.dominio). */
  urlPublica: string;
  /** Correos que pueden entrar, en minúsculas. No se escriben en el repositorio: van en CORREOS_AUTORIZADOS. */
  autorizados: Set<string>;
  duracionDias: number;
}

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
  sesion: ConfigSesion;
  /**
   * Carpeta con las fotos y videos de la biblioteca, si no es biblioteca/medios del repositorio. Por ejemplo,
   * la carpeta «IITA – Biblioteca de medios» de Google Drive para computadoras.
   */
  dirMedios: string | undefined;
  /** Carpeta donde se copia cada video terminado (por ejemplo, una carpeta de Drive para computadoras). */
  dirVideos: string | undefined;
}

const LOCALES = new Set(["127.0.0.1", "localhost", "::1"]);

export function leerConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const generador = (env.GENERADOR ?? "simulado") as TipoGenerador;
  if (generador !== "claude" && generador !== "simulado") {
    throw new Error(`GENERADOR debe ser "claude" o "simulado", no "${generador}"`);
  }
  const puerto = Number(env.PUERTO ?? 3001);
  // Por defecto solo escucha en esta computadora. Para abrirla a la red hace falta el inicio de sesión.
  const host = env.HOST ?? "127.0.0.1";
  const sesion = leerSesion(env, puerto);
  if (sesion.modo === "desactivado" && !LOCALES.has(host)) {
    throw new Error(
      `HOST=${host} deja la app abierta a la red: hace falta INICIO_SESION=google (ver docs/app/google-cloud.md).`,
    );
  }
  return {
    puerto,
    host,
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
    sesion,
    dirMedios: carpeta(env.IITA_MEDIOS),
    dirVideos: carpeta(env.IITA_VIDEOS),
  };
}

function leerSesion(env: NodeJS.ProcessEnv, puerto: number): ConfigSesion {
  const modo = (env.INICIO_SESION ?? "desactivado") as ModoSesion;
  if (modo !== "google" && modo !== "desactivado") {
    throw new Error(`INICIO_SESION debe ser "google" o "desactivado", no "${modo}"`);
  }
  const urlPublica = (env.URL_PUBLICA?.trim() || `http://localhost:${puerto}`).replace(/\/+$/, "");
  if (!/^https?:\/\/[^/]+$/.test(urlPublica)) {
    throw new Error(`URL_PUBLICA tiene que ser solo el comienzo de la dirección, como https://estudio.ejemplo.org`);
  }
  const autorizados = new Set(
    (env.CORREOS_AUTORIZADOS ?? "")
      .split(/[,;\s]+/)
      .map((c) => c.trim().toLowerCase())
      .filter(Boolean),
  );
  const config: ConfigSesion = {
    modo,
    googleClienteId: env.GOOGLE_CLIENTE_ID?.trim() || undefined,
    googleClienteSecreto: env.GOOGLE_CLIENTE_SECRETO?.trim() || undefined,
    urlPublica,
    autorizados,
    duracionDias: numero(env.SESION_DIAS, 30),
  };
  if (modo === "google") {
    const faltan = [
      !config.googleClienteId && "GOOGLE_CLIENTE_ID",
      !config.googleClienteSecreto && "GOOGLE_CLIENTE_SECRETO",
      autorizados.size === 0 && "CORREOS_AUTORIZADOS",
    ].filter(Boolean);
    if (faltan.length > 0) throw new Error(`Con INICIO_SESION=google faltan: ${faltan.join(", ")}`);
    const raro = [...autorizados].filter((c) => !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c));
    if (raro.length > 0) throw new Error(`CORREOS_AUTORIZADOS tiene valores que no son correos: ${raro.join(", ")}`);
  }
  return config;
}

function carpeta(valor: string | undefined): string | undefined {
  const v = valor?.trim().replace(/^"(.*)"$/, "$1");
  return v ? path.resolve(v) : undefined;
}

function numero(valor: string | undefined, porDefecto: number): number {
  if (valor === undefined || valor === "") return porDefecto;
  const n = Number(valor);
  if (!Number.isFinite(n) || n < 0) throw new Error(`Valor inválido: "${valor}" (se esperaba un número)`);
  return n;
}
