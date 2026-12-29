// El flujo de un pedido, de punta a punta:
//
//   nuevo ──► generando ──► previa_lista ──(aprobar)──► renderizando ──► listo
//                 ▲               │                                        │
//                 └──(pedir cambios)◄──────────────────────────────────────┘
//   Cualquier paso puede terminar en "error"; desde ahí se reintenta o se piden cambios.
//
// Las acciones de la persona (crear, pedir cambios, aprobar) solo cambian el estado y encolan
// un trabajo; el trabajo pesado lo hace la cola, de a uno por vez.
import { randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { CambiosEntrada, EstadoPedido, PedidoEntrada, PedidoVista } from "../compartido/esquemas.ts";
import type { Biblioteca } from "./biblioteca.ts";
import { Cola, type TipoTrabajo } from "./cola.ts";
import { acumular, type Precios } from "./costo.ts";
import type { BaseDeDatos } from "./db.ts";
import type { Estudio } from "./estudio.ts";
import { aMontaje } from "./generador/montaje.ts";
import { RechazoDelModelo, type Generador } from "./generador/tipos.ts";
import { textosEnPantalla, validarPropuesta } from "./generador/validar.ts";
import { RepositorioPedidos, type Pedido } from "./pedidos.ts";
import type { Usuario } from "./sesion.ts";

export class ErrorDeFlujo extends Error {
  readonly estado: number;
  constructor(estado: number, mensaje: string) {
    super(mensaje);
    this.estado = estado;
  }
}

export interface Dependencias {
  db: BaseDeDatos;
  dirDatos: string;
  /** Si está, cada video terminado se copia ahí, en una carpeta por pedido (por ejemplo, en Drive). */
  dirVideos?: string;
  biblioteca: Biblioteca;
  generador: Generador;
  estudio: Estudio;
  precios: Precios;
}

export class Flujo {
  private readonly repo: RepositorioPedidos;
  readonly cola: Cola;
  private readonly d: Dependencias;

  constructor(d: Dependencias) {
    this.d = d;
    this.repo = new RepositorioPedidos(d.db);
    this.cola = new Cola(
      d.db,
      { generar: (id) => this.generar(id), renderizar: (id) => this.renderizar(id) },
      (id, tipo, e) => this.registrarError(id, tipo, e),
    );
  }

  // ---------- Acciones de la persona ----------

  crear(entrada: PedidoEntrada, usuario: Usuario | null = null): PedidoVista {
    const ahora = new Date();
    const id = `${ahora.toISOString().slice(0, 10)}-${randomBytes(3).toString("hex")}`;
    this.repo.insertar({
      id,
      titulo: recortar(entrada.mensaje, 8),
      estado: "nuevo",
      pedido: entrada,
      propuesta: null,
      montaje: null,
      problemas: [],
      advertencias: [],
      comentarios: [],
      verificacion: [],
      uso: { generador: this.d.generador.nombre },
      error: null,
      creado: ahora.toISOString(),
      actualizado: ahora.toISOString(),
      creado_por: usuario?.correo ?? null,
      creado_por_nombre: usuario?.nombre ?? null,
    });
    this.cola.encolar(id, "generar");
    return this.vista(id);
  }

  pedirCambios(id: string, { comentario }: CambiosEntrada): PedidoVista {
    const p = this.exigir(id, ["previa_lista", "listo", "error"], "pedir cambios");
    this.repo.actualizar(id, {
      estado: "nuevo",
      error: null,
      comentarios: [...p.comentarios, { fecha: new Date().toISOString(), texto: comentario }],
    });
    this.cola.encolar(id, "generar");
    return this.vista(id);
  }

  aprobar(id: string): PedidoVista {
    const p = this.exigir(id, ["previa_lista"], "aprobar");
    const sinConfirmar = textosEnPantalla(p.propuesta!).filter((t) => /\[CONFIRMAR/i.test(t));
    if (sinConfirmar.length > 0) {
      throw new ErrorDeFlujo(
        409,
        "Hay textos en pantalla con datos sin confirmar. Pedí un cambio con el dato correcto antes de aprobar.",
      );
    }
    this.repo.actualizar(id, { estado: "renderizando", error: null });
    this.cola.encolar(id, "renderizar");
    return this.vista(id);
  }

  reintentar(id: string): PedidoVista {
    this.exigir(id, ["error"], "reintentar");
    const ultimo = this.d.db
      .prepare("SELECT tipo FROM trabajos WHERE pedido_id = ? ORDER BY id DESC LIMIT 1")
      .get(id) as { tipo: TipoTrabajo } | undefined;
    const tipo: TipoTrabajo = ultimo?.tipo === "renderizar" ? "renderizar" : "generar";
    this.repo.actualizar(id, { estado: tipo === "renderizar" ? "renderizando" : "nuevo", error: null });
    this.cola.encolar(id, tipo);
    return this.vista(id);
  }

  // ---------- Consultas ----------

  vista(id: string): PedidoVista {
    const p = this.repo.obtener(id);
    if (!p) throw new ErrorDeFlujo(404, "No existe ese pedido.");
    return this.aVista(p);
  }

  lista(): PedidoVista[] {
    return this.repo.listar().map((p) => this.aVista(p));
  }

  carpeta(id: string): string {
    return path.join(this.d.dirDatos, "pedidos", id);
  }

  // ---------- Trabajos de la cola ----------

  private async generar(id: string): Promise<void> {
    const p = this.repo.actualizar(id, { estado: "generando" });
    const material = this.d.biblioteca.utilizables(p.pedido.eventos);
    if (material.length === 0) throw new Error("La biblioteca no tiene material disponible para armar un video.");

    const cambios = p.comentarios.map((c) => c.texto);
    const inicio = performance.now();
    const r = await this.d.generador.generar(
      {
        pedido: p.pedido,
        material,
        propuestaAnterior: cambios.length > 0 ? p.propuesta : null,
        comentarios: cambios,
      },
      (propuesta) => validarPropuesta(propuesta, p.pedido, material),
    );
    const segundos = (performance.now() - inicio) / 1000;
    const uso = acumular(p.uso, { ...r.uso, segundos }, this.d.generador.nombre, this.d.precios);

    if (r.errores.length > 0) {
      this.repo.actualizar(id, {
        estado: "error",
        propuesta: r.propuesta,
        problemas: r.errores,
        advertencias: r.advertencias,
        uso,
        error: "La propuesta no pasó el control automático. Pedí cambios o reintentá.",
      });
      return;
    }

    const nombre = `${p.creado.slice(0, 10)}_${slug(r.propuesta.titulo_de_trabajo) || "video"}`;
    const montaje = aMontaje(r.propuesta, p.pedido, nombre, material);
    const dir = this.carpeta(id);
    // Una propuesta nueva invalida las previas y los videos anteriores.
    fs.rmSync(path.join(dir, "trabajo"), { recursive: true, force: true });
    fs.rmSync(path.join(dir, "salida"), { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    const archivoMontaje = path.join(dir, "montaje.json");
    fs.writeFileSync(archivoMontaje, JSON.stringify(montaje, null, 2));
    this.repo.actualizar(id, {
      titulo: r.propuesta.titulo_de_trabajo,
      propuesta: r.propuesta,
      montaje,
      problemas: [],
      advertencias: r.advertencias,
      verificacion: [],
      uso,
    });

    await this.d.estudio.previa(archivoMontaje, p.pedido.formatos);
    this.repo.actualizar(id, { estado: "previa_lista" });
  }

  private async renderizar(id: string): Promise<void> {
    const p = this.repo.actualizar(id, { estado: "renderizando" });
    const { videos, verificacion } = await this.d.estudio.render(path.join(this.carpeta(id), "montaje.json"), p.pedido.formatos);
    const advertencias = p.advertencias.filter((a) => !a.startsWith(AVISO_COPIA));
    const fallo = this.copiarVideos(p, videos);
    this.repo.actualizar(id, { estado: "listo", verificacion, advertencias: fallo ? [...advertencias, fallo] : advertencias });
  }

  /** Carpeta del pedido dentro de la de videos de Drive: «2026-12-29 Inscripciones de robótica…». */
  private carpetaVideos(p: Pedido): string | null {
    return this.d.dirVideos ? path.join(this.d.dirVideos, nombreDeCarpeta(`${p.creado.slice(0, 10)} ${p.titulo}`)) : null;
  }

  /** Copia los videos a la carpeta de Drive. Si falla, el pedido igual queda listo: se avisa y se puede descargar. */
  private copiarVideos(p: Pedido, videos: string[]): string | null {
    const destino = this.carpetaVideos(p);
    if (!destino) return null;
    try {
      fs.mkdirSync(destino, { recursive: true });
      for (const v of videos) fs.copyFileSync(v, path.join(destino, path.basename(v)));
      return null;
    } catch (e) {
      console.error(`[${p.id}] no se pudo copiar a ${destino}:`, e);
      return `${AVISO_COPIA} Descargalo desde acá y subilo a mano. (${(e as Error).message.split("\n")[0]})`;
    }
  }

  private registrarError(id: string, tipo: TipoTrabajo, e: unknown): void {
    const detalle = e instanceof Error ? e.message : String(e);
    console.error(`[${id}] falló ${tipo}:`, detalle);
    const accion = tipo === "generar" ? "armar la propuesta" : "renderizar el video";
    // Primera línea: el mensaje para la persona. Lo demás: detalle técnico (la interfaz lo pliega).
    const amable = e instanceof RechazoDelModelo ? detalle : `No se pudo ${accion}. Probá con «Reintentar»; si vuelve a fallar, avisale a quien administra la app.`;
    const tecnico = e instanceof RechazoDelModelo ? "" : `\n${detalle.replaceAll(this.d.dirDatos, "<datos>").slice(-800)}`;
    this.repo.actualizar(id, { estado: "error", error: amable + tecnico });
  }

  // ---------- Auxiliares ----------

  private exigir(id: string, estados: EstadoPedido[], accion: string): Pedido {
    const p = this.repo.obtener(id);
    if (!p) throw new ErrorDeFlujo(404, "No existe ese pedido.");
    if (!estados.includes(p.estado) || this.cola.tienePendientes(id)) {
      throw new ErrorDeFlujo(409, `No se puede ${accion} mientras el pedido está «${p.estado}».`);
    }
    return p;
  }

  private carpetaConVideos(p: Pedido): string | null {
    const destino = this.carpetaVideos(p);
    if (!destino || !fs.existsSync(destino) || fs.readdirSync(destino).length === 0) return null;
    return path.basename(destino);
  }

  private aVista(p: Pedido): PedidoVista {
    const dir = this.carpeta(p.id);
    const v = encodeURIComponent(p.actualizado);
    const archivo = (rel: string) =>
      fs.existsSync(path.join(dir, rel))
        ? [{ nombre: path.basename(rel), url: `/api/pedidos/${p.id}/archivos/${rel}?v=${v}` }]
        : [];
    const formatos = p.pedido.formatos;
    return {
      id: p.id,
      titulo: p.titulo,
      estado: p.estado,
      pedido: p.pedido,
      propuesta: p.propuesta,
      problemas: p.problemas,
      advertencias: p.advertencias,
      comentarios: p.comentarios,
      previas: p.estado === "generando" ? [] : formatos.flatMap((f) => archivo(`trabajo/previa-${f}.jpg`)),
      videos:
        p.estado === "listo" && p.montaje ? formatos.flatMap((f) => archivo(`salida/${p.montaje!.nombre}-${f}.mp4`)) : [],
      verificacion: p.verificacion,
      uso: p.uso,
      error: p.error,
      posicion_en_cola: this.cola.posicion(p.id),
      creado_por: p.creado_por_nombre ?? p.creado_por,
      carpeta_drive: p.estado === "listo" ? this.carpetaConVideos(p) : null,
      creado: p.creado,
      actualizado: p.actualizado,
    };
  }
}

const AVISO_COPIA = "No se pudo guardar el video en la carpeta de Drive.";

/** Nombre válido para una carpeta en Windows, macOS y Drive. */
export function nombreDeCarpeta(texto: string): string {
  const limpio = texto
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80)
    .replace(/[. …]+$/, "");
  return limpio || "video";
}

function recortar(texto: string, palabras: number): string {
  const p = texto.trim().split(/\s+/);
  return p.length <= palabras ? p.join(" ") : p.slice(0, palabras).join(" ") + "…";
}

export function slug(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48)
    .replace(/-$/, "");
}
