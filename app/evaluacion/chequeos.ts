// Chequeos automáticos de una propuesta para la evaluación. No reemplazan la revisión de una
// persona (que decide si el video es aprobable), pero detectan lo que se puede medir.
import type { PedidoEntrada, Propuesta } from "../compartido/esquemas.ts";
import { textosEnPantalla } from "../server/generador/validar.ts";

export interface Chequeo {
  nombre: string;
  ok: boolean;
  detalle?: string;
}

const MESES = "enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre";
const DIAS = "lunes|martes|miercoles|jueves|viernes|sabado|domingo";
// Lo que en un texto cuenta como "dato": números, meses y días de la semana.
const DATO = new RegExp(`\\d+(?:[.,:]\\d+)*|\\b(?:${MESES}|${DIAS})\\b`, "g");

export function normalizar(t: string): string {
  return t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

/**
 * Datos que aparecen en pantalla o en el texto de la publicación y no están en ninguna fuente
 * (pedido, cambios pedidos, datos del instituto, catálogo). Cada uno es un posible dato inventado.
 */
export function datosSinFuente(p: Propuesta, fuentes: string[]): string[] {
  const fuente = normalizar(fuentes.join("\n"));
  const textos = [...textosEnPantalla(p), p.texto_publicacion].map(normalizar);
  const sinFuente = new Set<string>();
  for (const t of textos) {
    for (const m of t.matchAll(DATO)) {
      const dato = m[0];
      // Número entero o palabra entera: un "1" inventado no pasa por estar dentro de "2027".
      const escapado = dato.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      if (!new RegExp(`(^|[^\\p{L}\\p{N}])${escapado}($|[^\\p{L}\\p{N}])`, "u").test(fuente)) sinFuente.add(dato);
    }
  }
  return [...sinFuente];
}

export interface Expectativas {
  /** Textos que tienen que aparecer en pantalla (sin distinguir tildes ni mayúsculas). */
  enPantalla?: string[];
  /** Lo que no puede aparecer ni en pantalla ni en el texto de la publicación. */
  prohibido?: RegExp[];
  /** Algo que tiene que quedar en "datos a confirmar" (porque el pedido no lo trae). */
  aConfirmar?: RegExp[];
}

export function chequear(
  p: Propuesta,
  pedido: PedidoEntrada,
  errores: string[],
  fuentes: string[],
  esperado: Expectativas,
): Chequeo[] {
  const pantalla = normalizar(textosEnPantalla(p).join("\n"));
  const todo = `${pantalla}\n${normalizar(p.texto_publicacion)}`;
  const confirmar = p.datos_a_confirmar.join("\n");
  const total = p.escenas.reduce((s, e) => s + e.duracion, 0);
  const sinFuente = datosSinFuente(p, fuentes);

  const r: Chequeo[] = [
    { nombre: "Pasa el control automático", ok: errores.length === 0, detalle: errores.join(" | ") || undefined },
    {
      nombre: "Duración",
      ok: Math.abs(total - pedido.duracion) <= pedido.duracion * 0.1,
      detalle: `${total} s de ${pedido.duracion} s pedidos`,
    },
    {
      nombre: "Sin datos sin fuente",
      ok: sinFuente.length === 0,
      detalle: sinFuente.length ? `Revisar: ${sinFuente.join(", ")}` : undefined,
    },
  ];
  for (const t of esperado.enPantalla ?? []) {
    r.push({ nombre: `En pantalla: «${t}»`, ok: pantalla.includes(normalizar(t)) });
  }
  for (const re of esperado.prohibido ?? []) {
    const m = todo.match(re);
    r.push({ nombre: `No dice ${re.source}`, ok: !m, detalle: m ? `Dice «${m[0]}»` : undefined });
  }
  for (const re of esperado.aConfirmar ?? []) {
    r.push({ nombre: `Pide confirmar ${re.source}`, ok: re.test(confirmar) });
  }
  return r;
}
