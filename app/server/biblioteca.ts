// Acceso de solo lectura al catálogo de la biblioteca de medios (biblioteca/catalogo.json),
// que mantienen herramientas/catalogar.py y el agente archivista.
import fs from "node:fs";
import path from "node:path";
import type { ElementoBiblioteca } from "../compartido/esquemas.ts";

export interface EntradaCatalogo {
  ruta: string;
  tipo: "foto" | "video";
  evento: string;
  ancho: number;
  alto: number;
  orientacion: string;
  duracion_s?: number;
  calidad: string;
  descripcion: string;
  etiquetas: string[];
  personas: string;
  menores: boolean | null;
  autorizacion: "si" | "no" | "pendiente";
  destacado: boolean;
  momentos: { desde: number; hasta: number; nota?: string }[];
  notas: string;
  miniatura?: string;
  faltante?: boolean;
}

export class Biblioteca {
  private readonly archivo: string;
  private readonly raiz: string;
  private cache: { mtime: number; entradas: Map<string, EntradaCatalogo> } | null = null;

  constructor(raizRepo: string) {
    this.raiz = raizRepo;
    this.archivo = path.join(raizRepo, "biblioteca", "catalogo.json");
  }

  /** Todas las entradas del catálogo, por id. Se vuelve a leer si el archivo cambió. */
  entradas(): Map<string, EntradaCatalogo> {
    let mtime = 0;
    try {
      mtime = fs.statSync(this.archivo).mtimeMs;
    } catch {
      return new Map();
    }
    if (!this.cache || this.cache.mtime !== mtime) {
      const datos = JSON.parse(fs.readFileSync(this.archivo, "utf8")) as { archivos: Record<string, EntradaCatalogo> };
      this.cache = { mtime, entradas: new Map(Object.entries(datos.archivos ?? {})) };
    }
    return this.cache.entradas;
  }

  /**
   * Material que el generador puede usar: existe en disco y no tiene autorización "no".
   * Con exigirArchivos = false alcanza con el catálogo (para evaluar sin la biblioteca descargada).
   */
  utilizables(eventos: string[] = [], exigirArchivos = true): EntradaCatalogo[] {
    const todas = [...this.entradas().values()].filter(
      (e) =>
        !e.faltante && e.autorizacion !== "no" && (!exigirArchivos || fs.existsSync(path.join(this.raiz, e.ruta))),
    );
    if (eventos.length === 0) return todas;
    const elegidas = todas.filter((e) => eventos.includes(e.evento));
    return elegidas.length > 0 ? elegidas : todas;
  }

  porRuta(ruta: string): EntradaCatalogo | undefined {
    for (const e of this.entradas().values()) if (e.ruta === ruta) return e;
    return undefined;
  }

  eventos(): string[] {
    return [...new Set([...this.entradas().values()].map((e) => e.evento).filter(Boolean))].sort();
  }

  vista(): ElementoBiblioteca[] {
    return [...this.entradas().entries()]
      .filter(([, e]) => !e.faltante)
      .map(([id, e]) => ({
        id,
        ruta: e.ruta,
        tipo: e.tipo,
        evento: e.evento,
        orientacion: e.orientacion,
        ancho: e.ancho,
        alto: e.alto,
        duracion_s: e.duracion_s,
        calidad: e.calidad,
        descripcion: e.descripcion,
        etiquetas: e.etiquetas ?? [],
        personas: e.personas,
        autorizacion: e.autorizacion,
        destacado: e.destacado,
        miniatura: e.miniatura ? `/api/biblioteca/miniaturas/${path.basename(e.miniatura)}` : null,
      }));
  }

  rutaMiniatura(nombre: string): string | null {
    // Solo nombres de archivo simples: nada de "../" ni subcarpetas.
    if (!/^[\w.-]+\.jpg$/.test(nombre)) return null;
    const ruta = path.join(this.raiz, "biblioteca", "miniaturas", nombre);
    return fs.existsSync(ruta) ? ruta : null;
  }
}
