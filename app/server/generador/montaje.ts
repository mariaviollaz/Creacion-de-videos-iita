// Traduce una propuesta (lo que decidió el generador) al montaje.json que entiende
// herramientas/montar.py. Es la única parte de la app que conoce ese formato.
import type { PedidoEntrada, Propuesta } from "../../compartido/esquemas.ts";
import type { EntradaCatalogo } from "../biblioteca.ts";

type Formato = "9x16" | "16x9";

export interface Montaje {
  nombre: string;
  formatos: Formato[];
  musica: { generar: { bpm: number; semilla: number } };
  escenas: EscenaMontaje[];
  transiciones: { despues_de: string }[];
}

interface AjustesMontaje {
  posicion?: string;
  enfoque?: string;
  /** En las escenas con video, el enfoque es del clip, no de la plantilla. */
  video?: { enfoque: string };
}

interface EscenaMontaje {
  id: string;
  plantilla: "escena" | "placa" | "cierre";
  dur: number;
  params: Record<string, string>;
  video?: { archivo: string; desde: number };
  "9x16"?: AjustesMontaje;
  "16x9"?: AjustesMontaje;
}

export function aMontaje(
  propuesta: Propuesta,
  pedido: PedidoEntrada,
  nombre: string,
  material: EntradaCatalogo[],
): Montaje {
  const porRuta = new Map(material.map((m) => [m.ruta, m]));
  const escenas = propuesta.escenas.map((e, i): EscenaMontaje => {
    const id = `${String(i + 1).padStart(2, "0")}-${e.plantilla}`;
    const m = e.archivo ? porRuta.get(e.archivo) : undefined;
    const params = limpiar({
      etiqueta: sinCortes(e.etiqueta),
      titulo: sinCortes(e.titulo),
      bajada: sinCortes(e.bajada),
      mensaje: sinCortes(e.mensaje),
      encuadre: e.plantilla === "escena" ? e.encuadre : null,
      movimiento: e.plantilla === "escena" && m?.tipo === "foto" ? e.movimiento : null,
      fondo: e.plantilla === "placa" ? e.fondo : null,
      imagen: m?.tipo === "foto" ? m.ruta : null,
    });
    const esc: EscenaMontaje = { id, plantilla: e.plantilla, dur: e.duracion, params };
    if (m?.tipo === "video") esc.video = { archivo: m.ruta, desde: e.desde ?? 0 };
    for (const f of pedido.formatos) {
      const a = f === "9x16" ? e.ajustes_9x16 : e.ajustes_16x9;
      const ajustes: AjustesMontaje = limpiar({ posicion: a.posicion });
      if (a.enfoque) {
        if (m?.tipo === "video") ajustes.video = { enfoque: a.enfoque };
        else ajustes.enfoque = a.enfoque;
      }
      if (Object.keys(ajustes).length > 0) esc[f] = ajustes;
    }
    return esc;
  });

  const t = propuesta.transicion_despues_de_escena;
  return {
    nombre,
    formatos: [...pedido.formatos],
    // Música provisoria generada (sin derechos de terceros): sirve para revisar el ritmo,
    // no para publicar. Se reemplaza cuando el instituto elija una biblioteca con licencia.
    musica: { generar: { bpm: 120, semilla: semilla(nombre) } },
    escenas,
    transiciones: t !== null && escenas[t - 1] ? [{ despues_de: escenas[t - 1]!.id }] : [],
  };
}

/** Un número no se separa de su unidad al cortar la línea («100 %», «21 h», «12 años»). */
export function sinCortes(texto: string | null): string | null {
  return texto && texto.replace(/(\d) (?=(%|h|hs|años|meses|semanas|horas|min)(?![\p{L}\p{N}]))/gu, "$1\u00A0");
}

function limpiar(o: Record<string, string | null | undefined>): Record<string, string> {
  return Object.fromEntries(Object.entries(o).filter((par): par is [string, string] => !!par[1]));
}

function semilla(texto: string): number {
  let h = 0;
  for (const c of texto) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return (h % 997) + 1;
}
