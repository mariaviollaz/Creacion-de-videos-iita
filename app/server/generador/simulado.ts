// Generador simulado: arma una propuesta fija a partir del catálogo, sin llamar a Claude.
// Sirve para desarrollar y probar todo el resto de la app (cola, previas, render, interfaz)
// sin gastar en la API. Sus textos son de prueba y lo avisa en "datos_a_confirmar".
import type { EscenaPropuesta, Propuesta } from "../../compartido/esquemas.ts";
import type { EntradaCatalogo } from "../biblioteca.ts";
import type { ContextoGeneracion, Generador, ResultadoGeneracion, Validador } from "./tipos.ts";

const SIN_AJUSTES = { posicion: null, enfoque: null } as const;

export class GeneradorSimulado implements Generador {
  readonly nombre = "simulado" as const;

  async generar(ctx: ContextoGeneracion, validar: Validador): Promise<ResultadoGeneracion> {
    const propuesta = proponer(ctx);
    const { errores, advertencias } = validar(propuesta);
    return { propuesta, errores, advertencias, uso: { entrada: 0, salida: 0, cache_leida: 0, llamadas: 0 } };
  }
}

function proponer(ctx: ContextoGeneracion): Propuesta {
  const { pedido } = ctx;
  const fotos = ordenar(ctx.material.filter((m) => m.tipo === "foto"));
  const video = ctx.material.find(
    (m) => m.tipo === "video" && (m.momentos ?? []).some((mo) => !/no usar/i.test(mo.nota ?? "")),
  );
  // Cada vuelta de cambios rota las fotos, para que se note que la propuesta se rehízo.
  const corrimiento = ctx.comentarios.length;
  const foto = (i: number) => fotos.length ? fotos[(i + corrimiento) % fotos.length]! : null;

  const escenas: EscenaPropuesta[] = [];
  const cierre = 4.5;
  let total = 0;
  let i = 0;
  while (total + cierre + 3.5 <= pedido.duracion + 1) {
    let e: EscenaPropuesta;
    if (i === 1 && pedido.duracion >= 30) {
      e = placa(pedido.mensaje);
    } else if (i === 3 && video) {
      const tramo = video.momentos.find((mo) => !/no usar/i.test(mo.nota ?? ""))!;
      e = escena(video, 3.5, i, tramo.desde);
    } else {
      const f = foto(i);
      e = f ? escena(f, 3.5, i, null) : placa(pedido.mensaje);
    }
    escenas.push(e);
    total += e.duracion;
    i++;
  }
  escenas.push({
    ...base("cierre", cierre),
    mensaje: "Una nueva forma de aprender",
    por_que: "Cierre de marca.",
  });

  return {
    titulo_de_trabajo: recortar(pedido.mensaje, 6),
    idea: "Propuesta de prueba armada sin Claude, con el material destacado de la biblioteca.",
    escenas,
    transicion_despues_de_escena: escenas.length >= 5 ? Math.floor(escenas.length / 2) : null,
    datos_a_confirmar: [
      "Propuesta simulada: los textos son de prueba. Con el generador de Claude salen del pedido.",
      "Lema del cierre «Una nueva forma de aprender»: falta confirmar que es el oficial.",
    ],
    texto_publicacion: `${recortar(pedido.mensaje, 25)}\n\n(Texto de prueba del generador simulado.)`,
  };
}

function base(plantilla: EscenaPropuesta["plantilla"], duracion: number): EscenaPropuesta {
  return {
    plantilla, duracion, archivo: null, desde: null, encuadre: null, movimiento: null, fondo: null,
    etiqueta: null, titulo: null, bajada: null, mensaje: null,
    ajustes_9x16: { ...SIN_AJUSTES }, ajustes_16x9: { ...SIN_AJUSTES }, por_que: "",
  };
}

function escena(m: EntradaCatalogo, duracion: number, i: number, desde: number | null): EscenaPropuesta {
  const movimientos = ["acercar", "alejar", "derecha", "izquierda"] as const;
  return {
    ...base("escena", duracion),
    archivo: m.ruta,
    desde,
    encuadre: m.orientacion === "horizontal" && m.tipo === "video" ? "tarjeta" : "completo",
    movimiento: m.tipo === "foto" ? movimientos[i % movimientos.length]! : null,
    etiqueta: "Borrador",
    titulo: recortar(m.descripcion || "Material de la biblioteca", 5),
    bajada: m.evento ? `Material de ${m.evento.replace(/^\d{4}-\d{2}_/, "").replaceAll("-", " ")}` : null,
    por_que: m.destacado ? "Foto marcada como destacada en el catálogo." : "Material del catálogo.",
  };
}

function placa(mensaje: string): EscenaPropuesta {
  return {
    ...base("placa", 4),
    fondo: "noche",
    etiqueta: "En el IITA",
    titulo: recortar(mensaje, 6),
    por_que: "Placa con la idea principal del pedido.",
  };
}

function ordenar(fotos: EntradaCatalogo[]): EntradaCatalogo[] {
  const puntaje = (m: EntradaCatalogo) => (m.destacado ? 2 : 0) + (m.calidad === "alta" ? 1 : 0);
  return [...fotos].sort((a, b) => puntaje(b) - puntaje(a) || a.ruta.localeCompare(b.ruta));
}

function recortar(texto: string, palabras: number): string {
  const p = texto.replace(/[.,;:]+$/, "").trim().split(/\s+/);
  return p.length <= palabras ? p.join(" ") : p.slice(0, palabras).join(" ").replace(/[.,;:]+$/, "") + "…";
}
