import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { validarPropuesta } from "../server/generador/validar.ts";
import { cierre, escena, FOTOS, MATERIAL, PEDIDO, propuestaValida, VIDEO } from "./ayudas.ts";

const validar = (p = propuestaValida(), pedido = PEDIDO) => validarPropuesta(p, pedido, MATERIAL);
const algunError = (errores: string[], texto: RegExp) =>
  assert.ok(errores.some((e) => texto.test(e)), `Se esperaba un error ${texto}; hubo: ${errores.join(" | ")}`);

describe("validarPropuesta", () => {
  it("acepta una propuesta que cumple todas las reglas", () => {
    assert.deepEqual(validar().errores, []);
  });

  it("rechaza archivos que no están en el catálogo (un archivo inventado)", () => {
    const p = propuestaValida();
    p.escenas[0]!.archivo = "biblioteca/medios/no-existe.jpg";
    algunError(validar(p).errores, /no está entre el material/);
  });

  it("rechaza un tramo de video marcado «no usar»", () => {
    const p = propuestaValida();
    p.escenas[2]!.desde = 28;
    algunError(validar(p).errores, /no usar/);
  });

  it("rechaza un tramo que se sale del video", () => {
    const p = propuestaValida();
    p.escenas[2]!.desde = 58;
    algunError(validar(p).errores, /se sale del video/);
  });

  it("exige encuadre tarjeta para un video horizontal en vertical", () => {
    const p = propuestaValida();
    p.escenas[2]!.encuadre = "completo";
    algunError(validar(p).errores, /tarjeta/);
    // En un pedido solo horizontal, no hace falta.
    assert.deepEqual(validar(p, { ...PEDIDO, formatos: ["16x9"] }).errores, []);
  });

  it("exige que la duración total se parezca a la pedida", () => {
    const p = propuestaValida();
    p.escenas.splice(1, 0, escena({ archivo: FOTOS[2]!.ruta }), escena({ archivo: FOTOS[3]!.ruta }));
    algunError(validar(p).errores, /duración total/);
  });

  it("exige el cierre al final", () => {
    const p = propuestaValida();
    p.escenas.pop();
    p.escenas.push(escena({ archivo: FOTOS[4]!.ruta, duracion: 4.5 }));
    algunError(validar(p).errores, /cierre/);
  });

  it("aplica los límites de palabras del manual de marca", () => {
    const p = propuestaValida();
    p.escenas[0]!.titulo = "Un título de muchas más palabras que seis";
    algunError(validar(p).errores, /el título tiene 8 palabras/);
  });

  it("rechaza enfoques mal escritos", () => {
    const p = propuestaValida();
    p.escenas[0]!.ajustes_9x16.enfoque = "arriba a la izquierda";
    algunError(validar(p).errores, /enfoque/);
  });

  it("avisa (sin bloquear) las personas sin autorización y los datos sin confirmar", () => {
    const material = MATERIAL.map((m) => ({ ...m, autorizacion: "pendiente" as const }));
    const p = propuestaValida();
    p.escenas[1]!.bajada = "[CONFIRMAR: puesto obtenido]";
    const r = validarPropuesta(p, PEDIDO, material);
    assert.deepEqual(r.errores, []);
    assert.ok(r.advertencias.some((a) => /autorización/.test(a)));
    assert.ok(r.advertencias.some((a) => /sin confirmar/.test(a)));
  });

  it("no permite la transición justo antes del cierre", () => {
    const p = propuestaValida();
    p.transicion_despues_de_escena = 3;
    algunError(validar(p).errores, /transición/);
  });

  it("un video en una placa es un error", () => {
    const p = propuestaValida();
    p.escenas[1] = { ...escena({ archivo: VIDEO.ruta, desde: 10, encuadre: "tarjeta" }), plantilla: "placa", duracion: 4 };
    algunError(validar(p).errores, /solo van en escenas/);
    void cierre;
  });
});
