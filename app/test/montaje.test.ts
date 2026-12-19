import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { aMontaje } from "../server/generador/montaje.ts";
import { MATERIAL, PEDIDO, propuestaValida, VIDEO } from "./ayudas.ts";

describe("aMontaje", () => {
  it("traduce la propuesta al formato de herramientas/montar.py", () => {
    const p = propuestaValida();
    p.escenas[0]!.ajustes_9x16 = { posicion: "arriba", enfoque: "30% 60%" };
    p.escenas[2]!.ajustes_16x9 = { posicion: null, enfoque: "50% 40%" };
    const m = aMontaje(p, PEDIDO, "2026-12-19_prueba", MATERIAL);

    assert.equal(m.nombre, "2026-12-19_prueba");
    assert.deepEqual(m.formatos, ["9x16", "16x9"]);
    assert.deepEqual(m.escenas.map((e) => e.id), ["01-escena", "02-escena", "03-escena", "04-cierre"]);

    // Foto: va como "imagen", con movimiento y ajustes por formato.
    const foto = m.escenas[0]!;
    assert.equal(foto.params.imagen, p.escenas[0]!.archivo);
    assert.equal(foto.params.movimiento, "acercar");
    assert.deepEqual(foto["9x16"], { posicion: "arriba", enfoque: "30% 60%" });
    assert.equal(foto["16x9"], undefined);

    // Video: va en "video", sin imagen ni movimiento, y el enfoque es del clip.
    const clip = m.escenas[2]!;
    assert.deepEqual(clip.video, { archivo: VIDEO.ruta, desde: 11 });
    assert.equal(clip.params.imagen, undefined);
    assert.equal(clip.params.movimiento, undefined);
    assert.equal(clip.params.encuadre, "tarjeta");
    assert.deepEqual(clip["16x9"], { video: { enfoque: "50% 40%" } });

    // Cierre: solo el mensaje. Los null no viajan.
    assert.deepEqual(m.escenas[3]!.params, { mensaje: "Una nueva forma de aprender" });

    // La transición apunta al id de la escena 2.
    assert.deepEqual(m.transiciones, [{ despues_de: "02-escena" }]);
    assert.ok(m.musica.generar.semilla >= 1);
  });

  it("sin transición no agrega ninguna", () => {
    const p = propuestaValida();
    p.transicion_despues_de_escena = null;
    assert.deepEqual(aMontaje(p, PEDIDO, "x", MATERIAL).transiciones, []);
  });
});
