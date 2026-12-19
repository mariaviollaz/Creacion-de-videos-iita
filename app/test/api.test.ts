// Prueba la API de punta a punta con el generador simulado y un estudio falso
// (no renderiza: escribe archivos vacíos donde montar.py dejaría las previas y los videos).
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, before, describe, it } from "node:test";
import type { FastifyInstance } from "fastify";
import type { PedidoVista } from "../compartido/esquemas.ts";
import { Biblioteca } from "../server/biblioteca.ts";
import { leerConfig } from "../server/config.ts";
import { abrirBaseEnMemoria } from "../server/db.ts";
import type { Estudio } from "../server/estudio.ts";
import type { Flujo } from "../server/flujo.ts";
import { crearApp } from "../server/index.ts";
import { bibliotecaTemporal, PEDIDO } from "./ayudas.ts";

class EstudioFalso implements Estudio {
  previas = 0;
  renders = 0;
  async previa(montaje: string, formatos: string[]) {
    this.previas++;
    const dir = path.join(path.dirname(montaje), "trabajo");
    fs.mkdirSync(dir, { recursive: true });
    return formatos.map((f) => {
      const p = path.join(dir, `previa-${f}.jpg`);
      fs.writeFileSync(p, "jpg");
      return p;
    });
  }
  async render(montaje: string, formatos: string[]) {
    this.renders++;
    const { nombre } = JSON.parse(fs.readFileSync(montaje, "utf8")) as { nombre: string };
    const dir = path.join(path.dirname(montaje), "salida");
    fs.mkdirSync(dir, { recursive: true });
    const videos = formatos.map((f) => path.join(dir, `${nombre}-${f}.mp4`));
    for (const v of videos) fs.writeFileSync(v, "mp4");
    return { videos, verificacion: videos.map((v) => ({ archivo: path.basename(v), aprobado: true, detalle: {} })) };
  }
}

describe("API de pedidos", () => {
  let app: FastifyInstance;
  let flujo: Flujo;
  const estudio = new EstudioFalso();
  const dirDatos = fs.mkdtempSync(path.join(os.tmpdir(), "estudio-datos-"));

  before(async () => {
    const config = { ...leerConfig({}), dirDatos };
    ({ app, flujo } = await crearApp({
      config,
      db: abrirBaseEnMemoria(),
      biblioteca: new Biblioteca(bibliotecaTemporal()),
      estudio,
      registrar: false,
    }));
  });
  after(async () => {
    await app.close();
    fs.rmSync(dirDatos, { recursive: true, force: true });
  });

  const pedir = async (method: "GET" | "POST", url: string, payload?: object) => {
    const r = await app.inject({ method, url, payload });
    return { codigo: r.statusCode, cuerpo: r.json() as PedidoVista & { error?: string } };
  };

  it("rechaza un pedido incompleto con un mensaje claro", async () => {
    const r = await pedir("POST", "/api/pedidos", { ...PEDIDO, mensaje: "corto", formatos: [] });
    assert.equal(r.codigo, 400);
  });

  let id = "";

  it("crea un pedido y llega a la previa", async () => {
    const r = await pedir("POST", "/api/pedidos", PEDIDO);
    assert.equal(r.codigo, 201);
    id = r.cuerpo.id;
    await flujo.cola.vaciar();

    const v = (await pedir("GET", `/api/pedidos/${id}`)).cuerpo;
    assert.equal(v.estado, "previa_lista", v.error ?? "");
    assert.equal(v.previas.length, 2);
    assert.ok(v.propuesta && v.propuesta.escenas.at(-1)?.plantilla === "cierre");
    assert.equal(v.uso.generador, "simulado");
    assert.ok(fs.existsSync(path.join(dirDatos, "pedidos", id, "montaje.json")));
  });

  it("sirve la previa, pero ningún otro archivo de la carpeta", async () => {
    const v = (await pedir("GET", `/api/pedidos/${id}`)).cuerpo;
    const previa = await app.inject({ method: "GET", url: v.previas[0]!.url });
    assert.equal(previa.statusCode, 200);
    assert.equal(previa.headers["content-type"], "image/jpeg");
    for (const url of [
      `/api/pedidos/${id}/archivos/montaje.json`,
      `/api/pedidos/${id}/archivos/../../estudio.db`,
      `/api/pedidos/${id}/archivos/salida/..%2F..%2Fmontaje.json`,
      `/api/pedidos/..%2F..%2F/archivos/trabajo/previa-9x16.jpg`,
    ]) {
      const r = await app.inject({ method: "GET", url });
      assert.equal(r.statusCode, 404, url);
    }
  });

  it("al pedir cambios rehace la propuesta y guarda el comentario", async () => {
    const r = await pedir("POST", `/api/pedidos/${id}/cambios`, { comentario: "Usá otra foto para el gancho" });
    assert.equal(r.codigo, 200);
    await flujo.cola.vaciar();
    const v = (await pedir("GET", `/api/pedidos/${id}`)).cuerpo;
    assert.equal(v.estado, "previa_lista");
    assert.equal(v.comentarios.length, 1);
    assert.equal(estudio.previas, 2);
  });

  it("al aprobar renderiza y deja los videos para descargar", async () => {
    const r = await pedir("POST", `/api/pedidos/${id}/aprobar`);
    assert.equal(r.codigo, 200);
    assert.equal(r.cuerpo.estado, "renderizando");
    // Mientras renderiza no se puede volver a aprobar.
    assert.equal((await pedir("POST", `/api/pedidos/${id}/aprobar`)).codigo, 409);
    await flujo.cola.vaciar();

    const v = (await pedir("GET", `/api/pedidos/${id}`)).cuerpo;
    assert.equal(v.estado, "listo");
    assert.equal(v.videos.length, 2);
    assert.ok(v.verificacion.every((x) => x.aprobado));
    const video = await app.inject({ method: "GET", url: `${v.videos[0]!.url}&descargar=1` });
    assert.equal(video.statusCode, 200);
    assert.match(String(video.headers["content-disposition"]), /attachment; filename=".+\.mp4"/);
  });

  it("lista los pedidos y la biblioteca", async () => {
    const lista = await app.inject({ method: "GET", url: "/api/pedidos" });
    assert.equal((lista.json() as unknown[]).length, 1);
    const bib = (await app.inject({ method: "GET", url: "/api/biblioteca" })).json() as { archivos: unknown[] };
    assert.equal(bib.archivos.length, 6);
  });

  it("responde 404 para un pedido que no existe", async () => {
    assert.equal((await pedir("GET", "/api/pedidos/2026-01-01-abcdef")).codigo, 404);
    assert.equal((await pedir("GET", "/api/pedidos/cualquier-cosa")).codigo, 404);
  });
});

describe("cuando falla el render", () => {
  it("muestra un mensaje claro sin rutas internas y «Reintentar» vuelve a renderizar", async () => {
    const dirDatos = fs.mkdtempSync(path.join(os.tmpdir(), "estudio-datos-"));
    const estudio = new EstudioFalso();
    let fallar = true;
    const renderOriginal = estudio.render.bind(estudio);
    estudio.render = async (m, f) => {
      if (fallar) throw new Error(`ffmpeg falló en ${dirDatos}/pedidos/x/trabajo`);
      return renderOriginal(m, f);
    };
    const { app, flujo } = await crearApp({
      config: { ...leerConfig({}), dirDatos },
      db: abrirBaseEnMemoria(),
      biblioteca: new Biblioteca(bibliotecaTemporal()),
      estudio,
      registrar: false,
    });
    try {
      const { id } = (await app.inject({ method: "POST", url: "/api/pedidos", payload: PEDIDO })).json() as PedidoVista;
      await flujo.cola.vaciar();
      await app.inject({ method: "POST", url: `/api/pedidos/${id}/aprobar` });
      await flujo.cola.vaciar();

      let v = (await app.inject({ method: "GET", url: `/api/pedidos/${id}` })).json() as PedidoVista;
      assert.equal(v.estado, "error");
      assert.match(v.error!.split("\n")[0]!, /No se pudo renderizar el video/);
      assert.ok(!v.error!.includes(dirDatos), "el error no debe mostrar rutas del servidor");

      fallar = false;
      assert.equal((await app.inject({ method: "POST", url: `/api/pedidos/${id}/reintentar` })).statusCode, 200);
      await flujo.cola.vaciar();
      v = (await app.inject({ method: "GET", url: `/api/pedidos/${id}` })).json() as PedidoVista;
      assert.equal(v.estado, "listo");
      assert.equal(estudio.previas, 1, "reintentar un render no rehace la propuesta");
    } finally {
      await app.close();
      fs.rmSync(dirDatos, { recursive: true, force: true });
    }
  });
});
