import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { leerConfig } from "../server/config.ts";
import { acumular, costoUSD } from "../server/costo.ts";

const precios = { entrada: 4, salida: 20, cache_leida: 0.2, cache_escrita: 5 };

describe("costo", () => {
  it("cobra cada tipo de token a su precio", () => {
    // 1 M de cada uno: 4 + 20 + 0,2 + 5
    assert.equal(costoUSD({ entrada: 1e6, salida: 1e6, cache_leida: 1e6, cache_escrita: 1e6 }, precios), 29.2);
    // Un pedido típico: 3 000 de entrada, 6 000 de caché leídos, 4 000 de salida.
    assert.equal(costoUSD({ entrada: 3000, cache_leida: 6000, salida: 4000 }, precios), 0.0932);
  });

  it("acumula las vueltas de cambios y recalcula el costo", () => {
    const primera = acumular({}, { entrada: 1000, salida: 1000, cache_leida: 0, cache_escrita: 8000, llamadas: 1, segundos: 40.4 }, "claude", precios);
    const segunda = acumular(primera, { entrada: 1000, salida: 1000, cache_leida: 8000, cache_escrita: 0, llamadas: 2, segundos: 30 }, "claude", precios);
    assert.equal(segunda.llamadas, 3);
    assert.equal(segunda.segundos, 70);
    assert.equal(segunda.costo_usd, costoUSD(segunda, precios));
  });

  it("los precios se pueden cambiar por variables de entorno, y rechaza valores inválidos", () => {
    assert.equal(leerConfig({ PRECIO_SALIDA: "25" }).precios.salida, 25);
    assert.equal(leerConfig({}).precios.entrada, 4);
    assert.throws(() => leerConfig({ PRECIO_ENTRADA: "caro" }));
  });
});
