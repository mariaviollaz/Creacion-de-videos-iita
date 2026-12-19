// Prueba la conexión con Claude antes de gastar: confirma que hay credenciales (la variable IITA_CLAVE_CLAUDE,
// ANTHROPIC_API_KEY o una sesión iniciada con `ant auth login`), que la API las acepta y que el modelo configurado está
// disponible para la cuenta. Consultar un modelo no genera texto ni cuesta nada.
//
//   npm run probar-claude                 gratis
//   npm run probar-claude -- --mensaje    además manda un mensaje mínimo (menos de un centavo de dólar):
//                                         confirma que la cuenta tiene crédito para generar
//
// Nunca muestra la clave.
import { parseArgs } from "node:util";
import {
  APIConnectionError,
  APIError,
  AuthenticationError,
  CredentialsError,
  NotFoundError,
  PermissionDeniedError,
  RateLimitError,
} from "@anthropic-ai/sdk";
import { leerConfig } from "../server/config.ts";
import { costoUSD } from "../server/costo.ts";
import { clienteClaude } from "../server/generador/claude.ts";

const { values: opciones } = parseArgs({ options: { mensaje: { type: "boolean", default: false } } });
const config = leerConfig();

const cliente = clienteClaude(config.claveClaude, { maxRetries: 1, timeout: 60_000 });

try {
  const modelo = await cliente.models.retrieve(config.modelo);
  console.log(`✓ La API aceptó las credenciales. Modelo disponible: ${modelo.display_name} (${modelo.id}).`);

  if (opciones.mensaje) {
    const inicio = Date.now();
    const r = await cliente.messages.create({
      model: config.modelo,
      max_tokens: 200,
      output_config: { effort: "low" },
      messages: [{ role: "user", content: "Respondé solamente: ok" }],
    });
    const u = r.usage;
    const costo = costoUSD(
      {
        entrada: u.input_tokens,
        salida: u.output_tokens,
        cache_leida: u.cache_read_input_tokens ?? 0,
        cache_escrita: u.cache_creation_input_tokens ?? 0,
      },
      config.precios,
    );
    const segundos = ((Date.now() - inicio) / 1000).toFixed(1);
    console.log(`✓ La cuenta puede generar: respondió en ${segundos} s (costo estimado US$ ${costo.toFixed(4)}).`);
  } else {
    console.log("  Para confirmar también que la cuenta tiene crédito: npm run probar-claude -- --mensaje");
  }
} catch (e) {
  falla(...explicar(e));
}

function explicar(e: unknown): string[] {
  const detalle = e instanceof Error ? `Detalle: ${e.message}` : `Detalle: ${String(e)}`;
  if (e instanceof CredentialsError) {
    return [
      "No hay credenciales: ni la variable IITA_CLAVE_CLAUDE (o ANTHROPIC_API_KEY) ni una sesión de `ant auth login`.",
      "En una sesión de Claude Code en la nube, la clave va en las variables del entorno como IITA_CLAVE_CLAUDE=…",
      "y la toma recién una sesión nueva. En una computadora, `ant auth login` o definir la variable antes.",
    ];
  }
  if (e instanceof AuthenticationError) {
    return ["La API rechazó la clave (401): no es válida o fue revocada.", "Revisar que esté completa, sin espacios ni comillas, y que siga activa en Claude Console.", detalle];
  }
  if (e instanceof PermissionDeniedError && /network policy/i.test(e.message)) {
    return [
      "La clave está bien, pero la API no acepta llamadas desde esta red (403, restricción de red).",
      "Pasa en las sesiones de Claude Code en la nube con red limitada: correr la app o la evaluación en una",
      "computadora (ver evaluacion/README.md).",
      detalle,
    ];
  }
  if (e instanceof PermissionDeniedError) {
    return ["La clave es válida pero no tiene permiso para esta operación (403).", "Revisar los permisos de la clave y de la organización en Claude Console.", detalle];
  }
  if (e instanceof NotFoundError) {
    return [`El modelo configurado («${config.modelo}») no está disponible para esta cuenta (404).`, "Revisar la variable MODELO_CLAUDE o el modelo por defecto de server/config.ts.", detalle];
  }
  if (e instanceof RateLimitError) {
    return ["La API pidió esperar (429): demasiadas llamadas seguidas o se alcanzó un límite de la cuenta.", "Probar de nuevo en un minuto y revisar los límites en Claude Console.", detalle];
  }
  if (e instanceof APIConnectionError) {
    return [
      "No se pudo llegar a la API de Claude (error de conexión).",
      "Revisar la conexión a internet. Si la red usa un proxy, correr con NODE_USE_ENV_PROXY=1 adelante del comando.",
      detalle,
    ];
  }
  if (e instanceof APIError) {
    const credito = /credit|billing|balance/i.test(e.message);
    return [
      credito
        ? `La cuenta no tiene crédito para generar (${e.status}). Cargar crédito en Claude Console (Billing).`
        : `La API devolvió un error ${e.status ?? ""}.`.trim(),
      detalle,
    ];
  }
  return ["Error inesperado al probar la conexión.", detalle];
}

function falla(...lineas: string[]): never {
  console.error(`✗ ${lineas.join("\n  ")}`);
  process.exit(1);
}
