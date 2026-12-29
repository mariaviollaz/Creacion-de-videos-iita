// API HTTP. Valida todo lo que llega con los esquemas de compartido/esquemas.ts y traduce
// los errores del flujo a códigos HTTP. No tiene lógica propia.
import fs from "node:fs";
import path from "node:path";
import type { FastifyInstance, FastifyReply } from "fastify";
import { z } from "zod";
import { CambiosEntrada, PedidoEntrada } from "../compartido/esquemas.ts";
import type { ActualizadorBiblioteca, Biblioteca } from "./biblioteca.ts";
import { ErrorDeFlujo, type Flujo } from "./flujo.ts";
import { USUARIO_LOCAL } from "./sesion.ts";

// Solo se sirven las previas, las hojas de contactos y los videos finales de cada pedido.
const ARCHIVO_PERMITIDO = /^(trabajo\/(previa|hoja)-(9x16|16x9)\.jpg|salida\/[\w.-]+\.mp4)$/;
const ID_PEDIDO = /^\d{4}-\d{2}-\d{2}-[0-9a-f]{6}$/;

export interface PiezasRutas {
  flujo: Flujo;
  biblioteca: Biblioteca;
  /** null si el estudio no sabe catalogar (pruebas). */
  actualizador: ActualizadorBiblioteca | null;
  generador: string;
  /** Si los videos terminados se copian a una carpeta de Drive. */
  videosEnDrive: boolean;
}

export function registrarRutas(app: FastifyInstance, piezas: PiezasRutas): void {
  const { flujo, biblioteca, actualizador, generador, videosEnDrive } = piezas;
  app.setErrorHandler((error, _req, reply) => {
    if (error instanceof ErrorDeFlujo) return reply.code(error.estado).send({ error: error.message });
    if (error instanceof z.ZodError) {
      return reply.code(400).send({ error: "Datos inválidos", detalle: error.issues.map((i) => i.message) });
    }
    const codigo = (error as { statusCode?: number }).statusCode ?? 500;
    if (codigo >= 500) app.log.error(error);
    return reply.code(codigo).send({ error: codigo >= 500 ? "Error interno" : (error as Error).message });
  });

  app.get("/api/salud", async () => ({ ok: true, generador, videos_en_drive: videosEnDrive }));

  // ---------- Biblioteca ----------

  app.get("/api/biblioteca", async () => ({
    eventos: biblioteca.eventos(),
    archivos: biblioteca.vista(),
    sin_describir: biblioteca.sinDescribir(),
    actualizacion: actualizador?.estado() ?? null,
  }));

  app.post("/api/biblioteca/actualizar", async (_req, reply) => {
    if (!actualizador) return reply.code(501).send({ error: "Esta instalación no puede actualizar la biblioteca." });
    if (!actualizador.iniciar()) return reply.code(409).send({ error: "La biblioteca ya se está actualizando." });
    return reply.code(202).send(actualizador.estado());
  });

  app.get<{ Params: { nombre: string } }>("/api/biblioteca/miniaturas/:nombre", async (req, reply) => {
    const ruta = biblioteca.rutaMiniatura(req.params.nombre);
    if (!ruta) return reply.code(404).send({ error: "No existe esa miniatura." });
    return enviarArchivo(reply, ruta, "image/jpeg");
  });

  // ---------- Pedidos ----------

  app.get("/api/pedidos", async () => flujo.lista());

  app.post("/api/pedidos", async (req, reply) => {
    const entrada = PedidoEntrada.parse(req.body);
    // Sin inicio de sesión (la app en una sola computadora) no se registra quién lo pidió.
    const autor = req.usuario && req.usuario.correo !== USUARIO_LOCAL.correo ? req.usuario : null;
    return reply.code(201).send(flujo.crear(entrada, autor));
  });

  app.get<{ Params: { id: string } }>("/api/pedidos/:id", async (req) => flujo.vista(idValido(req.params.id)));

  app.post<{ Params: { id: string } }>("/api/pedidos/:id/cambios", async (req) =>
    flujo.pedirCambios(idValido(req.params.id), CambiosEntrada.parse(req.body)),
  );

  app.post<{ Params: { id: string } }>("/api/pedidos/:id/aprobar", async (req) => flujo.aprobar(idValido(req.params.id)));

  app.post<{ Params: { id: string } }>("/api/pedidos/:id/reintentar", async (req) =>
    flujo.reintentar(idValido(req.params.id)),
  );

  app.get<{ Params: { id: string; "*": string }; Querystring: { descargar?: string } }>(
    "/api/pedidos/:id/archivos/*",
    async (req, reply) => {
      const id = idValido(req.params.id);
      const rel = req.params["*"];
      if (!ARCHIVO_PERMITIDO.test(rel)) return reply.code(404).send({ error: "Archivo no disponible." });
      const base = flujo.carpeta(id);
      const ruta = path.resolve(base, rel);
      if (!ruta.startsWith(base + path.sep) || !fs.existsSync(ruta)) {
        return reply.code(404).send({ error: "Archivo no disponible." });
      }
      if (req.query.descargar !== undefined) {
        reply.header("content-disposition", `attachment; filename="${path.basename(ruta)}"`);
      }
      return enviarArchivo(reply, ruta, rel.endsWith(".mp4") ? "video/mp4" : "image/jpeg");
    },
  );
}

function idValido(id: string): string {
  if (!ID_PEDIDO.test(id)) throw new ErrorDeFlujo(404, "No existe ese pedido.");
  return id;
}

function enviarArchivo(reply: FastifyReply, ruta: string, tipo: string) {
  // sendFile de @fastify/static maneja rangos (necesario para adelantar un video) y caché.
  return reply.type(tipo).sendFile(path.basename(ruta), path.dirname(ruta));
}
