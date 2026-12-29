// Punto de entrada del servidor: arma la app con sus dependencias y la pone a escuchar.
//   npm run dev     servidor + interfaz con recarga automática (desarrollo)
//   npm start       servidor sirviendo la interfaz compilada (npm run build)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import fastifyStatic from "@fastify/static";
import Fastify, { type FastifyInstance } from "fastify";
import { ActualizadorBiblioteca, Biblioteca } from "./biblioteca.ts";
import { leerConfig, RAIZ_REPO, type Config } from "./config.ts";
import { abrirBase, type BaseDeDatos } from "./db.ts";
import { EstudioPython, type Estudio } from "./estudio.ts";
import { Flujo } from "./flujo.ts";
import { GeneradorClaude } from "./generador/claude.ts";
import { GeneradorSimulado } from "./generador/simulado.ts";
import type { Generador } from "./generador/tipos.ts";
import { registrarRutas } from "./rutas.ts";
import { ProveedorGoogle, registrarSesion, Sesiones, type ProveedorIdentidad } from "./sesion.ts";

export interface PiezasApp {
  config: Config;
  db?: BaseDeDatos;
  generador?: Generador;
  estudio?: Estudio;
  biblioteca?: Biblioteca;
  /** Quién confirma la identidad al entrar (Google). Las pruebas pasan uno falso. */
  identidad?: ProveedorIdentidad;
  registrar?: boolean;
}

/** Arma la app. Las pruebas pasan sus propias piezas (base en memoria, estudio falso). */
export async function crearApp(piezas: PiezasApp): Promise<{ app: FastifyInstance; flujo: Flujo }> {
  const { config } = piezas;
  const db = piezas.db ?? abrirBase(config.dirDatos);
  const biblioteca = piezas.biblioteca ?? new Biblioteca(RAIZ_REPO, config.dirMedios);
  const generador =
    piezas.generador ??
    (config.generador === "claude"
      ? new GeneradorClaude({ raiz: RAIZ_REPO, modelo: config.modelo, clave: config.claveClaude })
      : new GeneradorSimulado());
  const estudio = piezas.estudio ?? new EstudioPython(RAIZ_REPO, config.python, config.dirMedios);
  const flujo = new Flujo({
    db,
    dirDatos: config.dirDatos,
    dirVideos: config.dirVideos,
    biblioteca,
    generador,
    estudio,
    precios: config.precios,
  });
  const actualizador = estudio.catalogar ? new ActualizadorBiblioteca(biblioteca, () => estudio.catalogar!()) : null;

  // Detrás de un proxy con HTTPS (fase 3), TRUST_PROXY=1 hace que se respete la dirección original.
  const app = Fastify({
    logger: piezas.registrar === false ? false : { level: "info" },
    trustProxy: process.env.TRUST_PROXY === "1",
  });
  app.addHook("onSend", async (_req, reply) => {
    reply.header("x-content-type-options", "nosniff");
    reply.header("referrer-policy", "same-origin");
  });

  // Logos y fuentes de la marca, para la interfaz.
  await app.register(fastifyStatic, { root: path.join(RAIZ_REPO, "marca"), prefix: "/marca/", decorateReply: true });
  // La interfaz compilada, si existe (en desarrollo la sirve Vite).
  if (fs.existsSync(config.dirWeb)) {
    await app.register(fastifyStatic, { root: config.dirWeb, prefix: "/", decorateReply: false, wildcard: false });
  }

  const identidad =
    config.sesion.modo === "google" ? (piezas.identidad ?? new ProveedorGoogle(config.sesion)) : null;
  await registrarSesion(app, config.sesion, new Sesiones(db, config.sesion.duracionDias), identidad);
  registrarRutas(app, { flujo, biblioteca, actualizador, generador: generador.nombre, videosEnDrive: !!config.dirVideos });
  app.addHook("onClose", async () => {
    flujo.cola.detener();
    estudio.cancelar?.();
    db.close();
  });
  // Si quedaron trabajos de una ejecución anterior, se retoman.
  flujo.cola.despertar();
  return { app, flujo };
}

async function principal(): Promise<void> {
  const config = leerConfig();
  const { app } = await crearApp({ config });
  for (const senal of ["SIGINT", "SIGTERM"] as const) {
    process.once(senal, () => {
      app.log.info("Cerrando. Si había un trabajo en curso, se retoma al volver a arrancar.");
      void app.close().then(() => process.exit(0));
    });
  }
  await app.listen({ port: config.puerto, host: config.host });
  app.log.info(
    `Estudio IITA en http://${config.host}:${config.puerto} (generador: ${config.generador}, ` +
      `inicio de sesión: ${config.sesion.modo}${config.sesion.modo === "google" ? `, ${config.sesion.autorizados.size} correos autorizados` : ""})`,
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  principal().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
