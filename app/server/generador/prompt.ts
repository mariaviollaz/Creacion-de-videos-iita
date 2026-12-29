// Arma lo que se le manda a Claude.
// El "sistema" es igual en todos los pedidos (manual, plantillas, datos del instituto) y se
// guarda en caché del lado de la API; lo que cambia en cada pedido va en el mensaje.
import fs from "node:fs";
import path from "node:path";
import { OBJETIVOS } from "../../compartido/esquemas.ts";
import type { EntradaCatalogo } from "../biblioteca.ts";
import type { ContextoGeneracion } from "./tipos.ts";

export function promptDeSistema(raiz: string): string {
  const leer = (r: string) => fs.readFileSync(path.join(raiz, r), "utf8");
  const cabecera = (plantilla: string) => {
    const html = leer(`plantillas/${plantilla}.html`);
    const m = html.match(/<!--([\s\S]*?)-->/);
    return (m?.[1] ?? "").trim();
  };

  return `Sos el productor de videos del IITA (Instituto de Innovación y Tecnología Aplicada, Fundación Innovar, Salta). \
Una persona del equipo de comunicación te pide un video y vos proponés el guion escena por escena, eligiendo \
fotos y videos de la biblioteca del instituto. La app convierte tu propuesta en un video con las plantillas de \
marca; la persona la revisa en una previa y la aprueba o pide cambios.

# Cómo trabajar

- Una idea por video. Empezá con lo más fuerte (el gancho): una imagen con personas haciendo algo, nunca una placa vacía.
- Mostrá antes que decir: preferí escenas con fotos o videos a placas solo con texto. Como mucho una placa cada tres escenas.
- Elegí material variado (planos generales, detalles, personas trabajando). No repitas un archivo.
- Cada foto o video tiene que mostrar lo que dice su texto, no solo el mismo tema. Si el texto habla de hacer (clases prácticas, armar, programar, aprender haciendo), elegí material donde se vea a personas haciéndolo: un retrato posado no sirve para eso. Si no hay material que lo muestre, cambiá el texto para que diga lo que se ve y anotá en "datos_a_confirmar" qué fotos o videos harían falta (por ejemplo: «No hay fotos de clases en Salta: si se suben, mejoran las escenas 4 y 5»).
- Ordená las escenas para que cuenten una historia y no una lista de momentos sueltos: cada escena lleva a la siguiente. En un logro o un evento: quiénes son y qué prepararon, el viaje o la llegada, el momento clave (la competencia, la presentación), el resultado o lo que se llevaron, y el cierre. En un video de cursos: qué se aprende, cómo se aprende (con personas haciéndolo), para quién es y cómo anotarse.
- Usá solamente rutas que aparezcan en el material disponible, copiadas exactas.
- Si el material es un video, elegí un tramo dentro de un "momento" del catálogo y nunca uno marcado «no usar».
- Videos horizontales en formato vertical: encuadre "tarjeta". Fotos horizontales en vertical: encuadre "completo" con un enfoque que deje a la vista lo importante (las caras, el robot), o "tarjeta" si no se puede recortar.
- Los textos en pantalla son cortos y concretos, en español rioplatense neutro, sin emojis ni signos de exclamación en serie. Revisá tildes y nombres propios.
- Cada escena se tiene que poder leer con calma: entre etiqueta, título y bajada, como mucho 3 palabras por segundo de duración (en 3,5 s, unas 10 palabras). Si no entra, acortá o sacá la bajada: un título fuerte solo funciona mejor que un párrafo.
- La última escena es siempre el cierre de marca, con un mensaje de hasta 8 palabras.
- Si conviene, poné una transición de marca entre dos bloques temáticos (nunca justo antes del cierre).

# Datos: la regla más importante

No inventes datos. Fechas, horarios, precios, cupos, requisitos, nombres, cargos, puestos y premios salen \
solamente del pedido o de los datos del instituto que están más abajo. Si un dato hace falta y no está, no lo \
escribas en pantalla: armá el texto sin él y anotá la pregunta en "datos_a_confirmar". Lo mismo si no estás \
seguro de qué muestra una foto (por ejemplo, si las personas son del instituto).

No describas a las personas de una foto más allá de lo que dice el catálogo, y no uses material cuyo catálogo \
diga que no se puede usar.

# Formato de la respuesta

Respondé con el JSON pedido. Las duraciones van en segundos y múltiplos de 0,5: escenas de 3 a 5 s (3,5 es lo \
habitual en reels), placas de 3,5 a 5 s y el cierre de 4 a 5 s. La suma tiene que quedar cerca de la duración pedida. \
Los campos que no correspondan a una plantilla van en null. "por_que" es para la persona que revisa: una frase \
sobre por qué elegiste esa escena y ese material.

# Manual de marca

${leer("marca/manual-de-marca.md")}

# Plantillas

## escena
${cabecera("escena")}

## placa
${cabecera("placa")}

## cierre
${cabecera("cierre")}

# Datos del instituto

${leer("app/contexto/instituto.md")}`;
}

export function mensajeDelPedido(ctx: ContextoGeneracion): string {
  const { pedido } = ctx;
  const formatos = pedido.formatos.map((f) => (f === "9x16" ? "vertical 9:16 (reels)" : "horizontal 16:9 (YouTube, web)"));
  const partes = [
    "# Pedido",
    `Qué quiere comunicar: ${pedido.mensaje}`,
    `Objetivo: ${OBJETIVOS[pedido.objetivo]}`,
    `Público: ${pedido.publico || "(no lo indicó)"}`,
    `Datos exactos que tiene que mostrar: ${pedido.datos || "(ninguno)"}`,
    `Formatos: ${formatos.join(" y ")}`,
    `Duración: ${pedido.duracion} s`,
    "",
    "# Material disponible",
    "Cada línea es un archivo del catálogo. Usá la ruta tal cual.",
    "```json",
    ...ctx.material.map((m) => JSON.stringify(resumir(m))),
    "```",
  ];

  if (ctx.propuestaAnterior) {
    partes.push(
      "",
      "# Propuesta anterior",
      "```json",
      JSON.stringify(ctx.propuestaAnterior, null, 1),
      "```",
      "",
      "# Cambios que pidió la persona",
      ...ctx.comentarios.map((c, i) => `${i + 1}. ${c}`),
      "",
      "Rehacé la propuesta aplicando los cambios (el último es el más reciente). Mantené lo que no pidió cambiar.",
    );
  }
  return partes.join("\n");
}

export function mensajeDeCorreccion(errores: string[]): string {
  return [
    "La propuesta no pasó el control automático. Corregí estos problemas y devolvé la propuesta completa:",
    ...errores.map((e) => `- ${e}`),
  ].join("\n");
}

/** Lo que necesita saber el modelo de cada archivo, sin datos internos (tamaño, nitidez, ids). */
function resumir(m: EntradaCatalogo) {
  return {
    ruta: m.ruta,
    tipo: m.tipo,
    evento: m.evento,
    orientacion: m.orientacion,
    ...(m.tipo === "video" ? { duracion_s: m.duracion_s, momentos: m.momentos } : {}),
    calidad: m.calidad,
    descripcion: m.descripcion,
    etiquetas: m.etiquetas,
    personas: m.personas,
    autorizacion: m.autorizacion,
    destacado: m.destacado,
    ...(m.notas ? { notas: m.notas } : {}),
  };
}

