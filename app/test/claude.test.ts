// Prueba el bucle de corrección del generador de Claude con un cliente falso: no llama a la API.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type Anthropic from "@anthropic-ai/sdk";
import type { Propuesta } from "../compartido/esquemas.ts";
import { RAIZ_REPO } from "../server/config.ts";
import { GeneradorClaude } from "../server/generador/claude.ts";
import { RechazoDelModelo } from "../server/generador/tipos.ts";
import { validarPropuesta } from "../server/generador/validar.ts";
import { MATERIAL, PEDIDO, propuestaValida } from "./ayudas.ts";

function respuesta(propuesta: Propuesta | null, stop_reason = "end_turn") {
  return {
    stop_reason,
    parsed_output: propuesta,
    content: [{ type: "text", text: JSON.stringify(propuesta) }],
    usage: { input_tokens: 1000, output_tokens: 500, cache_read_input_tokens: 800, cache_creation_input_tokens: 0 },
  };
}

function clienteFalso(respuestas: ReturnType<typeof respuesta>[]) {
  const llamadas: { messages: { role: string; content: unknown }[]; [k: string]: unknown }[] = [];
  const cliente = {
    beta: {
      messages: {
        stream: (params: (typeof llamadas)[number]) => {
          llamadas.push({ ...params, messages: structuredClone(params.messages) });
          return { finalMessage: async () => respuestas.shift()! };
        },
      },
    },
  } as unknown as Anthropic;
  return { cliente, llamadas };
}

const ctx = { pedido: PEDIDO, material: MATERIAL, propuestaAnterior: null, comentarios: [] };
const validar = (p: Propuesta) => validarPropuesta(p, PEDIDO, MATERIAL);

describe("GeneradorClaude", () => {
  it("si la propuesta tiene errores, los devuelve a Claude y usa la corrección", async () => {
    const mala = propuestaValida();
    mala.escenas[0]!.archivo = "biblioteca/medios/inventada.jpg";
    const { cliente, llamadas } = clienteFalso([respuesta(mala), respuesta(propuestaValida())]);
    const g = new GeneradorClaude({ raiz: RAIZ_REPO, modelo: "modelo-de-prueba", cliente });

    const r = await g.generar(ctx, validar);
    assert.deepEqual(r.errores, []);
    assert.equal(r.uso.llamadas, 2);
    assert.equal(r.uso.cache_leida, 1600);
    assert.equal(r.correcciones?.length, 1);
    assert.match(r.correcciones![0]!.join(" "), /no está entre el material/);

    // Segunda llamada: pedido + respuesta anterior + lista de errores.
    const segunda = llamadas[1]!;
    assert.equal(segunda.messages.length, 3);
    assert.equal(segunda.messages[1]!.role, "assistant");
    assert.match(String(segunda.messages[2]!.content), /no está entre el material/);
    // Parámetros que no pueden faltar.
    assert.equal(segunda.model, "modelo-de-prueba");
    assert.deepEqual(segunda.cache_control, { type: "ephemeral" });
    assert.equal(segunda.fallbacks, "default");
    assert.ok(String(segunda.system).includes("No inventes datos"));
  });

  it("después de 2 correcciones devuelve los errores que quedan", async () => {
    const mala = propuestaValida();
    mala.escenas.pop();
    const { cliente } = clienteFalso([respuesta(mala), respuesta(mala), respuesta(mala)]);
    const r = await new GeneradorClaude({ raiz: RAIZ_REPO, modelo: "m", cliente }).generar(ctx, validar);
    assert.equal(r.uso.llamadas, 3);
    assert.ok(r.errores.length > 0);
    assert.equal(r.correcciones?.length, 2, "dos vueltas corregidas; los errores de la tercera quedan en errores");
  });

  it("si Claude declina, lo informa sin reintentar", async () => {
    const { cliente } = clienteFalso([respuesta(null, "refusal")]);
    await assert.rejects(new GeneradorClaude({ raiz: RAIZ_REPO, modelo: "m", cliente }).generar(ctx, validar), RechazoDelModelo);
  });

  it("el pedido incluye el material con rutas exactas y los cambios pedidos", async () => {
    const { cliente, llamadas } = clienteFalso([respuesta(propuestaValida())]);
    await new GeneradorClaude({ raiz: RAIZ_REPO, modelo: "m", cliente }).generar(
      { ...ctx, propuestaAnterior: propuestaValida(), comentarios: ["Más corto el título"] },
      validar,
    );
    const texto = String(llamadas[0]!.messages[0]!.content);
    for (const m of MATERIAL) assert.ok(texto.includes(m.ruta), m.ruta);
    assert.match(texto, /1\. Más corto el título/);
    assert.match(texto, /no usar/);
  });
});
