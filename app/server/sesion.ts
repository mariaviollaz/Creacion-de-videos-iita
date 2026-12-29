// Inicio de sesión con Google y protección de la API.
//
// Flujo (OAuth 2.0 con código de autorización y PKCE):
//   /api/sesion/entrar ──► Google ──► /api/sesion/google/vuelta ──► cookie de sesión ──► /
// Solo se piden el nombre y el correo (openid, email, profile): no hace falta que Google verifique la app
// y la sesión no vence a los 7 días. Entra quien tenga el correo verificado y esté en CORREOS_AUTORIZADOS.
//
// La cookie lleva un valor al azar; en la base se guarda solo su hash, así una copia de la base no sirve
// para entrar. Las cookies son HttpOnly y SameSite=Lax, y las acciones (POST) rechazan pedidos que vengan
// de otro sitio.
import { createHash, randomBytes } from "node:crypto";
import fastifyCookie from "@fastify/cookie";
import type { FastifyInstance, FastifyRequest } from "fastify";
import { CodeChallengeMethod, OAuth2Client } from "google-auth-library";
import type { ConfigSesion } from "./config.ts";
import type { BaseDeDatos } from "./db.ts";

export interface Usuario {
  correo: string;
  nombre: string;
}

export interface Identidad {
  correo: string;
  verificado: boolean;
  nombre: string;
}

/** Quién confirma la identidad. En la app es Google; en las pruebas, uno falso. */
export interface ProveedorIdentidad {
  urlDeIngreso(estado: string, desafio: string): string;
  canjear(codigo: string, verificador: string): Promise<Identidad>;
}

declare module "fastify" {
  interface FastifyRequest {
    usuario: Usuario | null;
  }
}

export const RUTA_VUELTA = "/api/sesion/google/vuelta";
const COOKIE_SESION = "estudio_sesion";
const COOKIE_INGRESO = "estudio_ingreso";
const MINUTOS_INGRESO = 10;
export const USUARIO_LOCAL: Usuario = { correo: "local", nombre: "Esta computadora" };
/** Rutas de /api que se pueden usar sin sesión. */
const PUBLICAS = new Set(["/api/salud", "/api/sesion", "/api/sesion/entrar", RUTA_VUELTA, "/api/sesion/salir"]);

export class ProveedorGoogle implements ProveedorIdentidad {
  private readonly cliente: OAuth2Client;
  private readonly clienteId: string;

  constructor(config: ConfigSesion) {
    this.clienteId = config.googleClienteId!;
    this.cliente = new OAuth2Client({
      clientId: config.googleClienteId,
      clientSecret: config.googleClienteSecreto,
      redirectUri: config.urlPublica + RUTA_VUELTA,
    });
  }

  urlDeIngreso(estado: string, desafio: string): string {
    return this.cliente.generateAuthUrl({
      scope: ["openid", "email", "profile"],
      state: estado,
      code_challenge: desafio,
      code_challenge_method: CodeChallengeMethod.S256,
      prompt: "select_account",
    });
  }

  async canjear(codigo: string, verificador: string): Promise<Identidad> {
    const { tokens } = await this.cliente.getToken({ code: codigo, codeVerifier: verificador });
    if (!tokens.id_token) throw new Error("Google no devolvió la identidad (id_token).");
    // Verifica la firma de Google, el destinatario (nuestra app), el emisor y el vencimiento.
    const ticket = await this.cliente.verifyIdToken({ idToken: tokens.id_token, audience: this.clienteId });
    const datos = ticket.getPayload();
    if (!datos?.email) throw new Error("La cuenta de Google no informó un correo.");
    return { correo: datos.email, verificado: datos.email_verified === true, nombre: datos.name || datos.email };
  }
}

/** Sesiones e ingresos en curso, en la base. */
export class Sesiones {
  private readonly db: BaseDeDatos;
  private readonly duracionMs: number;

  constructor(db: BaseDeDatos, duracionDias: number) {
    this.db = db;
    this.duracionMs = duracionDias * 24 * 3600 * 1000;
  }

  crear(u: Usuario): string {
    const token = aleatorio();
    const ahora = Date.now();
    this.db
      .prepare("INSERT INTO sesiones (hash, correo, nombre, creada, expira) VALUES (?, ?, ?, ?, ?)")
      .run(hash(token), u.correo, u.nombre, new Date(ahora).toISOString(), new Date(ahora + this.duracionMs).toISOString());
    return token;
  }

  buscar(token: string | undefined): Usuario | null {
    if (!token || token.length > 100) return null;
    const fila = this.db.prepare("SELECT correo, nombre, expira FROM sesiones WHERE hash = ?").get(hash(token)) as
      | { correo: string; nombre: string; expira: string }
      | undefined;
    if (!fila || Date.parse(fila.expira) <= Date.now()) return null;
    return { correo: fila.correo, nombre: fila.nombre };
  }

  borrar(token: string | undefined): void {
    if (token) this.db.prepare("DELETE FROM sesiones WHERE hash = ?").run(hash(token));
  }

  /** Quita a alguien de todas sus sesiones (por ejemplo, si salió de la lista de autorizados). */
  borrarDe(correo: string): void {
    this.db.prepare("DELETE FROM sesiones WHERE correo = ?").run(correo);
  }

  guardarIngreso(estado: string, verificador: string): void {
    this.limpiar();
    this.db.prepare("INSERT INTO ingresos (estado, verificador, creado) VALUES (?, ?, ?)").run(
      estado,
      verificador,
      new Date().toISOString(),
    );
  }

  /** Devuelve el verificador y borra el ingreso: cada uno sirve una sola vez. */
  tomarIngreso(estado: string): string | null {
    const fila = this.db.prepare("SELECT verificador, creado FROM ingresos WHERE estado = ?").get(estado) as
      | { verificador: string; creado: string }
      | undefined;
    if (!fila) return null;
    this.db.prepare("DELETE FROM ingresos WHERE estado = ?").run(estado);
    return Date.now() - Date.parse(fila.creado) <= MINUTOS_INGRESO * 60 * 1000 ? fila.verificador : null;
  }

  limpiar(): void {
    const ahora = new Date();
    this.db.prepare("DELETE FROM sesiones WHERE expira <= ?").run(ahora.toISOString());
    this.db
      .prepare("DELETE FROM ingresos WHERE creado <= ?")
      .run(new Date(ahora.getTime() - MINUTOS_INGRESO * 60 * 1000).toISOString());
  }
}

/** Registra las rutas de sesión y el control de acceso a /api. Va antes que las demás rutas. */
export async function registrarSesion(
  app: FastifyInstance,
  config: ConfigSesion,
  sesiones: Sesiones,
  proveedor: ProveedorIdentidad | null,
): Promise<void> {
  await app.register(fastifyCookie);
  app.decorateRequest("usuario", null);
  const segura = config.urlPublica.startsWith("https://");
  const origenPublico = new URL(config.urlPublica).origin;

  app.addHook("onRequest", async (req, reply) => {
    const ruta = req.url.split("?")[0]!;
    if (!ruta.startsWith("/api/")) return;
    if (!mismoSitio(req, origenPublico)) {
      return reply.code(403).send({ error: "Pedido rechazado: viene de otro sitio." });
    }
    req.usuario = config.modo === "desactivado" ? USUARIO_LOCAL : sesiones.buscar(req.cookies[COOKIE_SESION]);
    // Si alguien salió de la lista, sus sesiones dejan de valer aunque no hayan vencido.
    if (req.usuario && config.modo === "google" && !config.autorizados.has(req.usuario.correo.toLowerCase())) {
      sesiones.borrarDe(req.usuario.correo);
      req.usuario = null;
    }
    if (!req.usuario && !PUBLICAS.has(ruta)) {
      return reply.code(401).send({ error: "Hace falta iniciar sesión." });
    }
  });

  app.get("/api/sesion", async (req, reply) => {
    if (!req.usuario) return reply.code(401).send({ error: "Hace falta iniciar sesión.", modo: config.modo });
    return { ...req.usuario, modo: config.modo };
  });

  if (config.modo === "desactivado" || !proveedor) return;

  app.get("/api/sesion/entrar", async (_req, reply) => {
    const estado = aleatorio();
    const verificador = aleatorio();
    sesiones.guardarIngreso(estado, verificador);
    reply.setCookie(COOKIE_INGRESO, estado, {
      httpOnly: true,
      sameSite: "lax",
      secure: segura,
      path: "/api/sesion",
      maxAge: MINUTOS_INGRESO * 60,
    });
    return reply.redirect(proveedor.urlDeIngreso(estado, desafioDe(verificador)));
  });

  app.get<{ Querystring: { code?: string; state?: string; error?: string } }>(RUTA_VUELTA, async (req, reply) => {
    const volver = (motivo: string) => reply.clearCookie(COOKIE_INGRESO, { path: "/api/sesion" }).redirect(`/?ingreso=${motivo}`);
    const { code, state, error } = req.query;
    if (error) return volver("cancelado");
    // El estado tiene que coincidir con el de la cookie de este navegador (evita que otro sitio inicie
    // una sesión ajena) y ser de hace menos de 10 minutos.
    const verificador = state && state === req.cookies[COOKIE_INGRESO] ? sesiones.tomarIngreso(state) : null;
    if (!code || !verificador) return volver("vencido");

    let identidad: Identidad;
    try {
      identidad = await proveedor.canjear(code, verificador);
    } catch (e) {
      // Solo el mensaje: el error de la librería puede traer el pedido completo, con el secreto del cliente.
      req.log.error(`No se pudo completar el ingreso con Google: ${(e as Error).message}`);
      return volver("error");
    }
    const correo = identidad.correo.toLowerCase();
    if (!identidad.verificado || !config.autorizados.has(correo)) {
      // No se registra el correo: es un dato personal de alguien que no es del equipo.
      req.log.warn("Ingreso rechazado: la cuenta no está en la lista de autorizados");
      return volver("denegado");
    }
    const token = sesiones.crear({ correo, nombre: identidad.nombre });
    reply.setCookie(COOKIE_SESION, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: segura,
      path: "/",
      maxAge: config.duracionDias * 24 * 3600,
    });
    return reply.clearCookie(COOKIE_INGRESO, { path: "/api/sesion" }).redirect("/");
  });

  app.post("/api/sesion/salir", async (req, reply) => {
    sesiones.borrar(req.cookies[COOKIE_SESION]);
    return reply.clearCookie(COOKIE_SESION, { path: "/" }).send({ ok: true });
  });
}

/**
 * Las acciones (todo lo que no es GET) tienen que venir de la propia app. Los navegadores mandan
 * Origin o Sec-Fetch-Site; si viene de otro sitio, se rechaza. Vale también sin inicio de sesión:
 * evita que una página cualquiera apruebe un pedido en la app de esta computadora.
 */
function mismoSitio(req: FastifyRequest, origenPublico: string): boolean {
  if (req.method === "GET" || req.method === "HEAD") return true;
  const sitio = req.headers["sec-fetch-site"];
  if (sitio && sitio !== "same-origin" && sitio !== "none") return false;
  const origen = req.headers.origin;
  if (!origen) return true;
  const host = req.headers.host;
  return origen === origenPublico || (!!host && (origen === `http://${host}` || origen === `https://${host}`));
}

function aleatorio(): string {
  return randomBytes(32).toString("base64url");
}

function hash(valor: string): string {
  return createHash("sha256").update(valor).digest("hex");
}

export function desafioDe(verificador: string): string {
  return createHash("sha256").update(verificador).digest("base64url");
}

