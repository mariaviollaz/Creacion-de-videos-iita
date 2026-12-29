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

const PREFIJO_MEDIOS = "biblioteca/medios/";

export class Biblioteca {
  private readonly archivo: string;
  private readonly raiz: string;
  private readonly dirMedios: string | undefined;
  private cache: { mtime: number; entradas: Map<string, EntradaCatalogo> } | null = null;

  /** dirMedios: dónde están de verdad los archivos de biblioteca/medios/ (por ejemplo, en Drive). */
  constructor(raizRepo: string, dirMedios?: string) {
    this.raiz = raizRepo;
    this.dirMedios = dirMedios;
    this.archivo = path.join(raizRepo, "biblioteca", "catalogo.json");
  }

  /** Dónde está en el disco un archivo del catálogo. Las rutas del catálogo no cambian aunque la carpeta sí. */
  archivoDe(ruta: string): string {
    if (this.dirMedios && ruta.startsWith(PREFIJO_MEDIOS)) {
      return path.join(this.dirMedios, ...ruta.slice(PREFIJO_MEDIOS.length).split("/"));
    }
    return path.join(this.raiz, ruta);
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
   * Material que el generador puede usar: existe en disco, está descripto y no tiene autorización "no".
   * Sin descripción el generador no sabe qué muestra, así que no lo elige hasta que se describa.
   * Con exigirArchivos = false alcanza con el catálogo (para evaluar sin la biblioteca descargada).
   */
  utilizables(eventos: string[] = [], exigirArchivos = true): EntradaCatalogo[] {
    const todas = [...this.entradas().values()].filter(
      (e) =>
        !e.faltante &&
        e.autorizacion !== "no" &&
        !!e.descripcion?.trim() &&
        (!exigirArchivos || fs.existsSync(this.archivoDe(e.ruta))),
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

  /** Archivos que están en la carpeta pero todavía no tienen descripción. */
  sinDescribir(): number {
    return [...this.entradas().values()].filter((e) => !e.faltante && !e.descripcion?.trim()).length;
  }

  rutaMiniatura(nombre: string): string | null {
    // Solo nombres de archivo simples: nada de "../" ni subcarpetas.
    if (!/^[\w.-]+\.jpg$/.test(nombre)) return null;
    const ruta = path.join(this.raiz, "biblioteca", "miniaturas", nombre);
    return fs.existsSync(ruta) ? ruta : null;
  }
}

export interface EstadoActualizacion {
  actualizando: boolean;
  ultima: { fecha: string; nuevos: number; error: string | null } | null;
}

/**
 * Vuelve a recorrer la carpeta de la biblioteca (catalogar.py escanear): mide lo nuevo, arma miniaturas y marca
 * lo que ya no está. Corre de a una vez y en segundo plano: con muchos videos nuevos tarda unos minutos.
 */
export class ActualizadorBiblioteca {
  private readonly biblioteca: Biblioteca;
  private readonly catalogar: () => Promise<void>;
  private corriendo: Promise<void> | null = null;
  private ultima: EstadoActualizacion["ultima"] = null;

  constructor(biblioteca: Biblioteca, catalogar: () => Promise<void>) {
    this.biblioteca = biblioteca;
    this.catalogar = catalogar;
  }

  estado(): EstadoActualizacion {
    return { actualizando: this.corriendo !== null, ultima: this.ultima };
  }

  /** Empieza a actualizar. Devuelve false si ya estaba actualizando. */
  iniciar(): boolean {
    if (this.corriendo) return false;
    const antes = this.contar();
    this.corriendo = this.catalogar()
      .then(() => {
        this.ultima = { fecha: new Date().toISOString(), nuevos: Math.max(0, this.contar() - antes), error: null };
      })
      .catch((e: unknown) => {
        console.error("No se pudo actualizar la biblioteca:", e);
        this.ultima = { fecha: new Date().toISOString(), nuevos: 0, error: "No se pudo leer la carpeta de la biblioteca." };
      })
      .finally(() => {
        this.corriendo = null;
      });
    return true;
  }

  /** Para las pruebas: espera a que termine la actualización en curso. */
  async esperar(): Promise<void> {
    await this.corriendo;
  }

  private contar(): number {
    return [...this.biblioteca.entradas().values()].filter((e) => !e.faltante).length;
  }
}
