// Generador con Claude: un pedido entra, sale una propuesta validada.
//
// Es un flujo controlado por código, no un agente: una llamada con salida estructurada
// (el JSON tiene que cumplir el esquema Propuesta), el control automático de validar.ts y,
// si encuentra problemas, hasta MAX_CORRECCIONES vueltas más en la misma conversación.
import Anthropic, { type ClientOptions } from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { BetaMessageParam } from "@anthropic-ai/sdk/resources/beta/messages/messages";
import { Propuesta } from "../../compartido/esquemas.ts";
import { mensajeDeCorreccion, mensajeDelPedido, promptDeSistema } from "./prompt.ts";
import {
  RechazoDelModelo,
  USO_CERO,
  type ContextoGeneracion,
  type Generador,
  type ResultadoGeneracion,
  type Uso,
  type Validador,
} from "./tipos.ts";

const MAX_CORRECCIONES = 2;

export interface OpcionesClaude {
  raiz: string;
  modelo: string;
  /** Clave de IITA_CLAVE_CLAUDE (ver config.ts). Sin ella, el SDK busca sus credenciales habituales. */
  clave?: string;
  /** Para las pruebas: un cliente falso. */
  cliente?: Anthropic;
}

/** Cliente de la API: con la clave propia de la app si está, si no con las credenciales habituales del SDK. */
export function clienteClaude(clave?: string, opciones: Omit<ClientOptions, "apiKey"> = {}): Anthropic {
  return new Anthropic(clave ? { ...opciones, apiKey: clave } : opciones);
}

export class GeneradorClaude implements Generador {
  readonly nombre = "claude" as const;
  private readonly cliente: Anthropic;
  private readonly modelo: string;
  private readonly sistema: string;

  constructor(op: OpcionesClaude) {
    this.cliente = op.cliente ?? clienteClaude(op.clave);
    this.modelo = op.modelo;
    this.sistema = promptDeSistema(op.raiz);
  }

  async generar(ctx: ContextoGeneracion, validar: Validador): Promise<ResultadoGeneracion> {
    const mensajes: BetaMessageParam[] = [{ role: "user", content: mensajeDelPedido(ctx) }];
    const uso: Uso = { ...USO_CERO };
    const correcciones: string[][] = [];
    let resultado: Omit<ResultadoGeneracion, "uso"> | null = null;

    for (let vuelta = 0; vuelta <= MAX_CORRECCIONES; vuelta++) {
      // En streaming: con razonamiento adaptativo una respuesta puede tardar varios minutos.
      const respuesta = await this.cliente.beta.messages
        .stream({
          model: this.modelo,
          max_tokens: 32000,
          // Si el modelo declina por política, el servidor reintenta en el modelo de respaldo.
          betas: ["server-side-fallback-2026-07-01"],
          fallbacks: "default",
          // El sistema es igual en todos los pedidos: se cachea y las llamadas siguientes cuestan menos.
          cache_control: { type: "ephemeral" },
          system: this.sistema,
          output_config: { effort: "high", format: betaZodOutputFormat(Propuesta) },
          messages: mensajes,
        })
        .finalMessage();

      uso.llamadas++;
      uso.entrada += respuesta.usage.input_tokens;
      uso.cache_escrita += respuesta.usage.cache_creation_input_tokens ?? 0;
      uso.cache_leida += respuesta.usage.cache_read_input_tokens ?? 0;
      uso.salida += respuesta.usage.output_tokens;

      if (respuesta.stop_reason === "refusal") {
        throw new RechazoDelModelo("Claude no quiso responder este pedido. Reformulalo o consultá a quien administra la app.");
      }
      if (respuesta.stop_reason === "max_tokens") {
        throw new Error("La respuesta de Claude quedó cortada (límite de longitud). Probá con un pedido más acotado.");
      }
      const propuesta = respuesta.parsed_output;
      if (!propuesta) throw new Error("Claude respondió sin una propuesta válida.");

      const { errores, advertencias } = validar(propuesta);
      resultado = { propuesta, errores, advertencias };
      if (errores.length === 0 || vuelta === MAX_CORRECCIONES) break;

      correcciones.push(errores);
      // Se devuelve la respuesta completa (con su razonamiento) y se piden las correcciones.
      mensajes.push(
        { role: "assistant", content: respuesta.content },
        { role: "user", content: mensajeDeCorreccion(errores) },
      );
    }

    return { ...resultado!, correcciones, uso };
  }
}
