// Inicio de sesión con Google, con un proveedor falso: no sale a internet.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, before, describe, it } from "node:test";
import type { FastifyInstance } from "fastify";
import { Biblioteca } from "../server/biblioteca.ts";
import { leerConfig } from "../server/config.ts";
import { abrirBaseEnMemoria, type BaseDeDatos } from "../server/db.ts";
import type { Estudio } from "../server/estudio.ts";
import { crearApp } from "../server/index.ts";
import { desafioDe, RUTA_VUELTA, type Identidad, type ProveedorIdentidad } from "../server/sesion.ts";
import { bibliotecaTemporal, PEDIDO } from "./ayudas.ts";

const ENTORNO = {
  INICIO_SESION: "google",
  GOOGLE_CLIENTE_ID: "cliente-de-prueba",
  GOOGLE_CLIENTE_SECRETO: "secreto-de-prueba",
  CORREOS_AUTORIZADOS: "Equipo@Ejemplo.com, otra@ejemplo.com",
};

/** Hace de Google: el código "ok:correo" entra con ese correo; "sin-verificar:correo", con el correo sin verificar. */
class GoogleFalso implements ProveedorIdentidad {
  desafios = new Map<string, string>();
  urlDeIngreso(estado: string, desafio: string): string {
    this.desafios.set(estado, desafio);
    return `https://cuentas.ejemplo/autorizar?state=${estado}`;
  }
  async canjear(codigo: string, verificador: string): Promise<Identidad> {
    // Google rechaza el canje si el verificador no corresponde al desafío (PKCE).
    if (![...this.desafios.values()].includes(desafioDe(verificador))) throw new Error("PKCE inválido");
    const [tipo, correo] = codigo.split(":");
    if (tipo === "falla") throw new Error("Google no responde");
    return { correo: correo!, verificado: tipo === "ok", nombre: "Persona de prueba" };
  }
}

const estudio: Estudio = {
  async previa() {
    return [];
  },
  async render() {
    return { videos: [], verificacion: [] };
  },
};

function cookie(res: { cookies: { name: string; value: string }[] }, nombre: string): string | undefined {
  return res.cookies.find((c) => c.name === nombre)?.value;
}

describe("inicio de sesión con Google", () => {
  let app: FastifyInstance;
  let db: BaseDeDatos;
  const google = new GoogleFalso();

  before(async () => {
    db = abrirBaseEnMemoria();
    const config = { ...leerConfig(ENTORNO), dirDatos: fs.mkdtempSync(path.join(os.tmpdir(), "estudio-sesion-")) };
    ({ app } = await crearApp({
      config,
      db,
      estudio,
      biblioteca: new Biblioteca(bibliotecaTemporal()),
      identidad: google,
      registrar: false,
    }));
  });
  after(() => app.close());

  /** Recorre el ingreso completo y devuelve las cookies y a dónde volvió. */
  async function entrar(codigo: string) {
    const ida = await app.inject({ method: "GET", url: "/api/sesion/entrar" });
    assert.equal(ida.statusCode, 302);
    const estado = new URL(ida.headers.location as string).searchParams.get("state")!;
    const ingreso = cookie(ida, "estudio_ingreso")!;
    const vuelta = await app.inject({
      method: "GET",
      url: `${RUTA_VUELTA}?code=${encodeURIComponent(codigo)}&state=${estado}`,
      cookies: { estudio_ingreso: ingreso },
    });
    return { vuelta, estado, ingreso, sesion: cookie(vuelta, "estudio_sesion") };
  }

  it("sin sesión, la API pide iniciarla; la salud sigue abierta", async () => {
    assert.equal((await app.inject({ method: "GET", url: "/api/pedidos" })).statusCode, 401);
    assert.equal((await app.inject({ method: "GET", url: "/api/biblioteca" })).statusCode, 401);
    assert.equal((await app.inject({ method: "GET", url: "/api/pedidos/2026-12-29-abcdef/archivos/salida/x.mp4" })).statusCode, 401);
    assert.equal((await app.inject({ method: "GET", url: "/api/salud" })).statusCode, 200);
    const s = await app.inject({ method: "GET", url: "/api/sesion" });
    assert.equal(s.statusCode, 401);
    assert.equal(s.json().modo, "google");
  });

  it("entra una persona autorizada, aunque Google escriba el correo con otras mayúsculas", async () => {
    const { vuelta, sesion } = await entrar("ok:equipo@ejemplo.com");
    assert.equal(vuelta.statusCode, 302);
    assert.equal(vuelta.headers.location, "/");
    assert.ok(sesion);
    const c = vuelta.cookies.find((x) => x.name === "estudio_sesion")!;
    assert.equal(c.httpOnly, true);
    assert.equal(c.sameSite, "Lax");

    const yo = await app.inject({ method: "GET", url: "/api/sesion", cookies: { estudio_sesion: sesion! } });
    assert.deepEqual(yo.json(), { correo: "equipo@ejemplo.com", nombre: "Persona de prueba", modo: "google" });

    const creado = await app.inject({ method: "POST", url: "/api/pedidos", payload: PEDIDO, cookies: { estudio_sesion: sesion! } });
    assert.equal(creado.statusCode, 201);
    assert.equal(creado.json().creado_por, "Persona de prueba");
    const fila = db.prepare("SELECT creado_por FROM pedidos WHERE id = ?").get(creado.json().id) as { creado_por: string };
    assert.equal(fila.creado_por, "equipo@ejemplo.com");
  });

  it("en la base se guarda el hash de la cookie, no la cookie", async () => {
    const { sesion } = await entrar("ok:otra@ejemplo.com");
    const filas = db.prepare("SELECT hash FROM sesiones").all() as { hash: string }[];
    assert.ok(filas.length > 0);
    assert.ok(filas.every((f) => f.hash !== sesion && /^[0-9a-f]{64}$/.test(f.hash)));
  });

  it("rechaza una cuenta que no está en la lista o con el correo sin verificar", async () => {
    for (const codigo of ["ok:intruso@ejemplo.com", "sin-verificar:equipo@ejemplo.com"]) {
      const { vuelta, sesion } = await entrar(codigo);
      assert.equal(vuelta.headers.location, "/?ingreso=denegado");
      assert.equal(sesion, undefined);
    }
  });

  it("rechaza un ingreso con el estado de otro navegador, o usado dos veces", async () => {
    const ida = await app.inject({ method: "GET", url: "/api/sesion/entrar" });
    const estado = new URL(ida.headers.location as string).searchParams.get("state")!;
    const sinCookie = await app.inject({ method: "GET", url: `${RUTA_VUELTA}?code=ok:equipo@ejemplo.com&state=${estado}` });
    assert.equal(sinCookie.headers.location, "/?ingreso=vencido");

    const { estado: usado, ingreso } = await entrar("ok:equipo@ejemplo.com");
    const otraVez = await app.inject({
      method: "GET",
      url: `${RUTA_VUELTA}?code=ok:equipo@ejemplo.com&state=${usado}`,
      cookies: { estudio_ingreso: ingreso },
    });
    assert.equal(otraVez.headers.location, "/?ingreso=vencido");
    assert.equal(cookie(otraVez, "estudio_sesion"), undefined);
  });

  it("si la persona cancela en Google o Google falla, vuelve con un aviso", async () => {
    const cancelado = await app.inject({ method: "GET", url: `${RUTA_VUELTA}?error=access_denied` });
    assert.equal(cancelado.headers.location, "/?ingreso=cancelado");
    const { vuelta } = await entrar("falla:equipo@ejemplo.com");
    assert.equal(vuelta.headers.location, "/?ingreso=error");
  });

  it("al salir, la cookie deja de servir", async () => {
    const { sesion } = await entrar("ok:equipo@ejemplo.com");
    const salir = await app.inject({ method: "POST", url: "/api/sesion/salir", cookies: { estudio_sesion: sesion! } });
    assert.equal(salir.statusCode, 200);
    const despues = await app.inject({ method: "GET", url: "/api/pedidos", cookies: { estudio_sesion: sesion! } });
    assert.equal(despues.statusCode, 401);
  });

  it("una sesión vencida no sirve", async () => {
    const { sesion } = await entrar("ok:equipo@ejemplo.com");
    db.prepare("UPDATE sesiones SET expira = ?").run(new Date(Date.now() - 1000).toISOString());
    const r = await app.inject({ method: "GET", url: "/api/pedidos", cookies: { estudio_sesion: sesion! } });
    assert.equal(r.statusCode, 401);
  });

  it("rechaza acciones que vienen de otro sitio", async () => {
    const { sesion } = await entrar("ok:equipo@ejemplo.com");
    const ajeno = await app.inject({
      method: "POST",
      url: "/api/pedidos",
      payload: PEDIDO,
      headers: { origin: "https://otro-sitio.ejemplo" },
      cookies: { estudio_sesion: sesion! },
    });
    assert.equal(ajeno.statusCode, 403);
    const cruzado = await app.inject({
      method: "POST",
      url: "/api/pedidos",
      payload: PEDIDO,
      headers: { "sec-fetch-site": "cross-site" },
      cookies: { estudio_sesion: sesion! },
    });
    assert.equal(cruzado.statusCode, 403);
    const propio = await app.inject({
      method: "POST",
      url: "/api/pedidos",
      payload: PEDIDO,
      headers: { origin: "http://localhost:3001", "sec-fetch-site": "same-origin" },
      cookies: { estudio_sesion: sesion! },
    });
    assert.equal(propio.statusCode, 201);
  });
});

describe("configuración del inicio de sesión", () => {
  it("sin inicio de sesión, la app solo escucha en la misma computadora", () => {
    assert.equal(leerConfig({}).sesion.modo, "desactivado");
    assert.doesNotThrow(() => leerConfig({ HOST: "localhost" }));
    assert.throws(() => leerConfig({ HOST: "0.0.0.0" }), /INICIO_SESION=google/);
    assert.doesNotThrow(() => leerConfig({ ...ENTORNO, HOST: "0.0.0.0" }));
  });

  it("con Google exige el cliente, el secreto y la lista, y normaliza los correos", () => {
    assert.throws(() => leerConfig({ INICIO_SESION: "google" }), /GOOGLE_CLIENTE_ID, GOOGLE_CLIENTE_SECRETO, CORREOS_AUTORIZADOS/);
    assert.throws(() => leerConfig({ ...ENTORNO, CORREOS_AUTORIZADOS: "equipo@ejemplo.com, no-es-un-correo" }), /no-es-un-correo/);
    const s = leerConfig({ ...ENTORNO, URL_PUBLICA: "https://estudio.ejemplo.org/" }).sesion;
    assert.deepEqual([...s.autorizados], ["equipo@ejemplo.com", "otra@ejemplo.com"]);
    assert.equal(s.urlPublica, "https://estudio.ejemplo.org");
    assert.throws(() => leerConfig({ ...ENTORNO, URL_PUBLICA: "https://estudio.ejemplo.org/app" }), /URL_PUBLICA/);
    assert.throws(() => leerConfig({ INICIO_SESION: "abierto" }), /INICIO_SESION/);
  });

  it("sin inicio de sesión, también rechaza acciones de otro sitio", async () => {
    const config = { ...leerConfig({}), dirDatos: fs.mkdtempSync(path.join(os.tmpdir(), "estudio-local-")) };
    const { app } = await crearApp({
      config,
      db: abrirBaseEnMemoria(),
      estudio,
      biblioteca: new Biblioteca(bibliotecaTemporal()),
      registrar: false,
    });
    try {
      const ajeno = await app.inject({ method: "POST", url: "/api/pedidos", payload: PEDIDO, headers: { origin: "https://otro-sitio.ejemplo" } });
      assert.equal(ajeno.statusCode, 403);
      const local = await app.inject({ method: "POST", url: "/api/pedidos", payload: PEDIDO });
      assert.equal(local.statusCode, 201);
      assert.equal(local.json().creado_por, null);
      const yo = await app.inject({ method: "GET", url: "/api/sesion" });
      assert.equal(yo.json().modo, "desactivado");
      assert.equal((await app.inject({ method: "GET", url: "/api/sesion/entrar" })).statusCode, 404);
    } finally {
      await app.close();
    }
  });
});
