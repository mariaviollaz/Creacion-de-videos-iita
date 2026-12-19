// Datos de prueba compartidos: una biblioteca chica en una carpeta temporal.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { EscenaPropuesta, PedidoEntrada, Propuesta } from "../compartido/esquemas.ts";
import type { EntradaCatalogo } from "../server/biblioteca.ts";

export function entrada(ruta: string, extra: Partial<EntradaCatalogo> = {}): EntradaCatalogo {
  return {
    ruta,
    tipo: "foto",
    evento: "2026-07_robocup",
    ancho: 1920,
    alto: 1080,
    orientacion: "horizontal",
    calidad: "alta",
    descripcion: "Estudiantes trabajando con un robot en la cancha",
    etiquetas: ["robots"],
    personas: "grupo",
    menores: null,
    autorizacion: "si",
    destacado: true,
    momentos: [],
    notas: "",
    ...extra,
  };
}

export const FOTOS = [1, 2, 3, 4, 5].map((i) => entrada(`biblioteca/medios/2026-07_robocup/foto${i}.jpg`));
export const VIDEO = entrada("biblioteca/medios/2026-07_robocup/clip.mp4", {
  tipo: "video",
  duracion_s: 60,
  calidad: "media",
  momentos: [
    { desde: 10, hasta: 20, nota: "robot en la pista" },
    { desde: 30, hasta: 40, nota: "menores de otro equipo: no usar" },
  ],
});
export const MATERIAL = [...FOTOS, VIDEO];

/** Crea una carpeta con biblioteca/catalogo.json y archivos vacíos para cada entrada. */
export function bibliotecaTemporal(material = MATERIAL): string {
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), "estudio-iita-"));
  const archivos: Record<string, EntradaCatalogo> = {};
  material.forEach((m, i) => {
    archivos[`archivo-${i}`] = m;
    fs.mkdirSync(path.join(raiz, path.dirname(m.ruta)), { recursive: true });
    fs.writeFileSync(path.join(raiz, m.ruta), "");
  });
  fs.mkdirSync(path.join(raiz, "biblioteca"), { recursive: true });
  fs.writeFileSync(path.join(raiz, "biblioteca", "catalogo.json"), JSON.stringify({ archivos }));
  return raiz;
}

export const PEDIDO: PedidoEntrada = {
  mensaje: "Mostrar que estudiantes del IITA llevaron sus robots a la RoboCup 2026",
  objetivo: "logro_evento",
  publico: "Jóvenes de Salta",
  datos: "",
  formatos: ["9x16", "16x9"],
  duracion: 15,
  eventos: [],
};

const SIN_AJUSTES = { posicion: null, enfoque: null };

export function escena(extra: Partial<EscenaPropuesta> = {}): EscenaPropuesta {
  return {
    plantilla: "escena",
    duracion: 3.5,
    archivo: FOTOS[0]!.ruta,
    desde: null,
    encuadre: "completo",
    movimiento: "acercar",
    fondo: null,
    etiqueta: "RoboCup 2026",
    titulo: "De Salta al mundial",
    bajada: "Incheon, Corea del Sur",
    mensaje: null,
    ajustes_9x16: { ...SIN_AJUSTES },
    ajustes_16x9: { ...SIN_AJUSTES },
    por_que: "Gancho",
    ...extra,
  };
}

export function cierre(): EscenaPropuesta {
  return escena({
    plantilla: "cierre", duracion: 4.5, archivo: null, encuadre: null, movimiento: null,
    etiqueta: null, titulo: null, bajada: null, mensaje: "Una nueva forma de aprender",
  });
}

/** Propuesta válida de 15 s: tres escenas con foto, una con video y el cierre. */
export function propuestaValida(): Propuesta {
  return {
    titulo_de_trabajo: "Robots del IITA en la RoboCup",
    idea: "Estudiantes del IITA en el mundial de robótica",
    escenas: [
      escena(),
      escena({ archivo: FOTOS[1]!.ruta, duracion: 3 }),
      escena({ archivo: VIDEO.ruta, desde: 11, encuadre: "tarjeta", movimiento: null, duracion: 3.5 }),
      cierre(),
    ],
    transicion_despues_de_escena: 2,
    datos_a_confirmar: [],
    texto_publicacion: "Texto",
  };
}
