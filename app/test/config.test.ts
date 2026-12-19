import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { leerConfig } from "../server/config.ts";
import { clienteClaude } from "../server/generador/claude.ts";

describe("clave de Claude", () => {
  it("lee IITA_CLAVE_CLAUDE sin espacios y la ignora si está vacía", () => {
    assert.equal(leerConfig({ IITA_CLAVE_CLAUDE: "  sk-ant-prueba \n" }).claveClaude, "sk-ant-prueba");
    assert.equal(leerConfig({ IITA_CLAVE_CLAUDE: "  " }).claveClaude, undefined);
    assert.equal(leerConfig({}).claveClaude, undefined);
  });

  it("el cliente usa la clave propia cuando está", () => {
    assert.equal(clienteClaude("sk-ant-prueba").apiKey, "sk-ant-prueba");
  });
});
