// La biblioteca y los videos en carpetas de Google Drive para computadoras (simuladas con carpetas temporales).
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import type { PedidoVista } from "../compartido/esquemas.ts";
import { Biblioteca } from "../server/biblioteca.ts";
import { leerConfig } from "../server/config.ts";
import { abrirBaseEnMemoria } from "../server/db.ts";
import type { Estudio } from "../server/estudio.ts";
import { crearApp } from "../server/index.ts";
import { bibliotecaTemporal, entrada, MATERIAL, PEDIDO } from "./ayudas.ts";

const temporal = (nombre: string) => fs.mkdtempSync(path.join(os.tmpdir(), `estudio-${nombre}-`));

/** Estudio que no renderiza: escribe archivos vacíos. Su catalogar() agrega una foto nueva sin describir. */
class EstudioFalso implements Estudio {
  private readonly raizBiblioteca: string;
  constructor(raizBiblioteca: string) {
    this.raizBiblioteca = raizBiblioteca;
  }
  async previa(montaje: string, formatos: string[]) {
    const dir = path.join(path.dirname(montaje), "trabajo");
    fs.mkdirSync(dir, { recursive: true });
    return formatos.map((f) => {
      const p = path.join(dir, `previa-${f}.jpg`);
      fs.writeFileSync(p, "jpg");
      return p;
    });
  }
  async render(montaje: string, formatos: string[]) {
    const { nombre } = JSON.parse(fs.readFileSync(montaje, "utf8")) as { nombre: string };
    const dir = path.join(path.dirname(montaje), "salida");
    fs.mkdirSync(dir, { recursive: true });
    const videos = formatos.map((f) => path.join(dir, `${nombre}-${f}.mp4`));
    for (const v of videos) fs.writeFileSync(v, `video ${path.basename(v)}`);
    return { videos, verificacion: videos.map((v) => ({ archivo: path.basename(v), aprobado: true, detalle: {} })) };
  }
  async catalogar() {
    await new Promise((r) => setTimeout(r, 30));
    const archivo = path.join(this.raizBiblioteca, "biblioteca", "catalogo.json");
    const cat = JSON.parse(fs.readFileSync(archivo, "utf8")) as { archivos: Record<string, unknown> };
    cat.archivos["nueva"] = entrada("biblioteca/medios/2026-12_nuevo/foto.jpg", { descripcion: "", autorizacion: "pendiente" });
    fs.writeFileSync(archivo, JSON.stringify(cat));
  }
}

describe("biblioteca en una carpeta de Drive", () => {
  it("busca los archivos en la carpeta de Drive, con las mismas rutas del catálogo", () => {
    const raiz = bibliotecaTemporal();
    const drive = path.join(temporal("drive"), "Mi unidad", "IITA – Biblioteca de medios");
    // En Drive está solo una de las fotos del catálogo.
    const ruta = MATERIAL[0]!.ruta;
    const enDrive = path.join(drive, ...ruta.split("/").slice(2));
    fs.mkdirSync(path.dirname(enDrive), { recursive: true });
    fs.writeFileSync(enDrive, "");

    const b = new Biblioteca(raiz, drive);
    assert.equal(b.archivoDe(ruta), enDrive);
    assert.equal(b.archivoDe("plantillas/escena.html"), path.join(raiz, "plantillas/escena.html"));
    assert.deepEqual(b.utilizables().map((e) => e.ruta), [ruta]);
    // Sin la carpeta de Drive, usa biblioteca/medios del repositorio, donde están todas.
    assert.equal(new Biblioteca(raiz).utilizables().length, MATERIAL.length);
  });

  it("no le ofrece al generador lo que todavía no está descripto", () => {
    const raiz = bibliotecaTemporal([...MATERIAL, entrada("biblioteca/medios/2026-12_nuevo/foto.jpg", { descripcion: " " })]);
    const b = new Biblioteca(raiz);
    assert.equal(b.utilizables().length, MATERIAL.length);
    assert.equal(b.sinDescribir(), 1);
  });

  it("«Actualizar biblioteca» cataloga en segundo plano, de a una vez", async () => {
    const raiz = bibliotecaTemporal();
    const { app } = await crearApp({
      config: { ...leerConfig({}), dirDatos: temporal("datos") },
      db: abrirBaseEnMemoria(),
      biblioteca: new Biblioteca(raiz),
      estudio: new EstudioFalso(raiz),
      registrar: false,
    });
    try {
      const antes = (await app.inject({ method: "GET", url: "/api/biblioteca" })).json();
      assert.deepEqual(antes.actualizacion, { actualizando: false, ultima: null });
      assert.equal(antes.sin_describir, 0);

      const primera = await app.inject({ method: "POST", url: "/api/biblioteca/actualizar" });
      assert.equal(primera.statusCode, 202);
      assert.equal((await app.inject({ method: "POST", url: "/api/biblioteca/actualizar" })).statusCode, 409);

      let estado = antes;
      for (let i = 0; i < 50 && (estado.actualizacion.actualizando || !estado.actualizacion.ultima); i++) {
        await new Promise((r) => setTimeout(r, 20));
        estado = (await app.inject({ method: "GET", url: "/api/biblioteca" })).json();
      }
      assert.equal(estado.actualizacion.ultima.nuevos, 1);
      assert.equal(estado.actualizacion.ultima.error, null);
      assert.equal(estado.sin_describir, 1);
      assert.equal(estado.archivos.length, MATERIAL.length + 1);
    } finally {
      await app.close();
    }
  });
});

describe("videos terminados en una carpeta de Drive", () => {
  it("copia los videos a una carpeta por pedido y lo muestra en el pedido", async () => {
    const raiz = bibliotecaTemporal();
    const videos = path.join(temporal("drive"), "IITA – Videos");
    const { app, flujo } = await crearApp({
      config: { ...leerConfig({ IITA_VIDEOS: videos }), dirDatos: temporal("datos") },
      db: abrirBaseEnMemoria(),
      biblioteca: new Biblioteca(raiz),
      estudio: new EstudioFalso(raiz),
      registrar: false,
    });
    try {
      assert.equal((await app.inject({ method: "GET", url: "/api/salud" })).json().videos_en_drive, true);
      const { id } = (await app.inject({ method: "POST", url: "/api/pedidos", payload: PEDIDO })).json() as PedidoVista;
      await flujo.cola.vaciar();
      await app.inject({ method: "POST", url: `/api/pedidos/${id}/aprobar` });
      await flujo.cola.vaciar();

      const v = (await app.inject({ method: "GET", url: `/api/pedidos/${id}` })).json() as PedidoVista;
      assert.equal(v.estado, "listo", v.error ?? "");
      assert.ok(v.carpeta_drive?.startsWith(id.slice(0, 10)), String(v.carpeta_drive));
      const copiados = fs.readdirSync(path.join(videos, v.carpeta_drive!)).sort();
      assert.deepEqual(copiados, v.videos.map((x) => x.nombre).sort());
      assert.equal(copiados.length, 2);
    } finally {
      await app.close();
    }
  });

  it("si no puede copiar, el video igual queda listo y avisa", async () => {
    const raiz = bibliotecaTemporal();
    const ocupado = path.join(temporal("drive"), "no-es-carpeta");
    fs.writeFileSync(ocupado, "un archivo donde tendría que haber una carpeta");
    const { app, flujo } = await crearApp({
      config: { ...leerConfig({ IITA_VIDEOS: ocupado }), dirDatos: temporal("datos") },
      db: abrirBaseEnMemoria(),
      biblioteca: new Biblioteca(raiz),
      estudio: new EstudioFalso(raiz),
      registrar: false,
    });
    try {
      const { id } = (await app.inject({ method: "POST", url: "/api/pedidos", payload: PEDIDO })).json() as PedidoVista;
      await flujo.cola.vaciar();
      await app.inject({ method: "POST", url: `/api/pedidos/${id}/aprobar` });
      await flujo.cola.vaciar();
      const v = (await app.inject({ method: "GET", url: `/api/pedidos/${id}` })).json() as PedidoVista;
      assert.equal(v.estado, "listo");
      assert.equal(v.carpeta_drive, null);
      assert.ok(v.advertencias.some((a) => a.startsWith("No se pudo guardar el video en la carpeta de Drive.")));
    } finally {
      await app.close();
    }
  });
});
