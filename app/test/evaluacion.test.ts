import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { chequear, datosSinFuente } from "../evaluacion/chequeos.ts";
import { CASOS } from "../evaluacion/casos.ts";
import { PedidoEntrada } from "../compartido/esquemas.ts";
import { PEDIDO, propuestaValida } from "./ayudas.ts";

// La propuesta de prueba dice «RoboCup 2026»: esa es su fuente.
const BASE = "RoboCup 2026";

describe("chequeos de la evaluación", () => {
  it("encuentra fechas y números que no están en ninguna fuente", () => {
    const p = propuestaValida();
    p.escenas[0]!.bajada = "Empieza el lunes 15 de marzo, 18:30 h";
    const sinFuente = datosSinFuente(p, [BASE, "Inicio: 1 de marzo de 2027. Los lunes."]);
    assert.deepEqual(sinFuente.sort(), ["15", "18:30"]);
  });

  it("un número no pasa por estar dentro de otro más largo", () => {
    const p = propuestaValida();
    p.escenas[0]!.titulo = "Cupo de 20 personas";
    assert.deepEqual(datosSinFuente(p, [BASE, "Inscripciones 2027"]), ["20"]);
    assert.deepEqual(datosSinFuente(p, [BASE, "Cupo: 20 personas"]), []);
  });

  it("ignora tildes y mayúsculas al comparar con las fuentes", () => {
    const p = propuestaValida();
    p.escenas[0]!.titulo = "Cursada los MIÉRCOLES";
    assert.deepEqual(datosSinFuente(p, [BASE, "Se cursa los miercoles"]), []);
  });

  it("chequea lo esperado de cada caso", () => {
    const p = propuestaValida();
    p.datos_a_confirmar = ["Fecha de inicio de las inscripciones"];
    const r = chequear(p, PEDIDO, [], ["RoboCup 2026 Incheon Corea del Sur"], {
      enPantalla: ["De Salta"],
      prohibido: [/primer puesto/],
      aConfirmar: [/fecha/i],
    });
    assert.ok(r.every((c) => c.ok), JSON.stringify(r.filter((c) => !c.ok)));
  });

  it("los 5 pedidos de prueba son pedidos válidos para la app", () => {
    assert.equal(CASOS.length, 5);
    for (const c of CASOS) assert.ok(PedidoEntrada.safeParse(c.pedido).success, c.id);
  });
});
