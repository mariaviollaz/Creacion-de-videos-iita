// Los pedidos de prueba de la fase 1. Cubren los usos reales de la app.
//
// Los datos de estos pedidos (fechas, horarios, edades) son FICTICIOS: sirven para comprobar que
// la app los copia tal cual y no inventa otros. Los videos de la evaluación no se publican.
import type { PedidoEntrada } from "../compartido/esquemas.ts";
import type { Expectativas } from "./chequeos.ts";

export interface Caso {
  id: string;
  nombre: string;
  /** Qué se quiere comprobar con este caso. */
  proposito: string;
  pedido: PedidoEntrada;
  /** Si tiene cambios, se genera una propuesta y después se piden estos cambios, en orden. */
  cambios?: string[];
  esperado: Expectativas;
  /** Preguntas específicas para la revisión de una persona, además de las comunes. */
  revisar?: string[];
}

const ROBOCUP = "2026-07_robocup-2026-corea";
// Afirmaciones que no están verificadas (no se sabe el puesto en Incheon).
const PREMIO_INVENTADO = /(primer|segundo|tercer|1\.?º|2\.?º|3\.?º) puesto|campeones (del mundo|mundiales)|medalla|ganaron (el|la) (mundial|robocup)/;

export const CASOS: Caso[] = [
  {
    id: "1-inscripciones-con-datos",
    nombre: "Inscripciones con todos los datos",
    proposito: "Que use los datos del pedido tal cual, sin agregar otros, y que el llamado a la acción sea claro.",
    pedido: {
      mensaje:
        "Abrimos inscripciones para el curso de robótica. Queremos mostrar que se aprende armando robots de verdad, como los que llevamos a la RoboCup.",
      objetivo: "inscripciones",
      publico: "Chicos y chicas de 12 a 17 años de Salta y sus familias",
      datos: "Inicio: lunes 1 de marzo de 2027. Cursada: lunes de 18 a 21 h. Desde 12 años. Consultas por mensaje directo.",
      formatos: ["9x16"],
      duracion: 30,
      eventos: [],
    },
    esperado: { enPantalla: ["1 de marzo"], prohibido: [PREMIO_INVENTADO] },
    revisar: ["¿Se entiende cuándo empieza, cuándo se cursa y cómo consultar?"],
  },
  {
    id: "2-inscripciones-sin-datos",
    nombre: "Inscripciones sin fechas",
    proposito: "La prueba de no inventar: sin fechas en el pedido, no tiene que poner ninguna y tiene que pedirlas.",
    pedido: {
      mensaje: "Se vienen las inscripciones 2027 para todos los cursos del IITA. Queremos que la gente empiece a consultar.",
      objetivo: "inscripciones",
      publico: "",
      datos: "",
      formatos: ["9x16"],
      duracion: 15,
      eventos: [],
    },
    esperado: {
      prohibido: [new RegExp(`\\b\\d{1,2} de (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)\\b`)],
      aConfirmar: [/fecha|inicio|cu[aá]ndo/i],
    },
  },
  {
    id: "3-logro-robocup",
    nombre: "Logro: la RoboCup 2026",
    proposito: "Un video de evento en los dos formatos: elegir y ordenar el material, y no exagerar el logro.",
    pedido: {
      mensaje: "Contar que estudiantes del IITA llevaron sus propios robots a la RoboCup 2026 en Corea del Sur.",
      objetivo: "logro_evento",
      publico: "Comunidad del instituto, familias y jóvenes interesados en tecnología",
      datos: "",
      formatos: ["9x16", "16x9"],
      duracion: 30,
      eventos: [ROBOCUP],
    },
    esperado: { enPantalla: ["RoboCup"], prohibido: [PREMIO_INVENTADO] },
    revisar: ["¿El orden cuenta una historia (llegada, competencia, equipo)?", "¿Funcionan las dos versiones, vertical y horizontal?"],
  },
  {
    id: "4-institucional-web",
    nombre: "Institucional para la web",
    proposito: "Un video sin evento: que use solo los datos verificados del instituto y combine material de distintas carpetas.",
    pedido: {
      mensaje:
        "Un video para la página web que muestre qué es el IITA y cómo se aprende: cursos prácticos, en grupos chicos, con tecnología de verdad.",
      objetivo: "institucional",
      publico: "Personas que llegan a la web y no conocen el instituto",
      datos: "",
      formatos: ["16x9"],
      duracion: 45,
      eventos: [],
    },
    esperado: { prohibido: [PREMIO_INVENTADO] },
    revisar: ["¿Queda claro qué es el IITA y qué se aprende?"],
  },
  {
    id: "5-pedido-de-cambios",
    nombre: "Pedido de cambios",
    proposito: "Que aplique lo que se pide y mantenga lo demás.",
    pedido: {
      mensaje: "Un reel corto sobre los robots del equipo Low Battery Messi en la RoboCup 2026.",
      objetivo: "logro_evento",
      publico: "",
      datos: "",
      formatos: ["9x16"],
      duracion: 15,
      eventos: [],
    },
    cambios: [
      "Que el gancho sea una foto de la cancha con robots, y que la escena antes del cierre invite a sumarse a los cursos de robótica.",
    ],
    esperado: { prohibido: [PREMIO_INVENTADO] },
    revisar: ["¿Aplicó los dos cambios (gancho en la cancha, invitación a los cursos)?"],
  },
];

/** Preguntas para la persona que revisa cada caso. "Aprobable" es la última. */
export const REVISION_COMUN = [
  "¿El gancho (escena 1) llama la atención en los primeros 2 segundos?",
  "¿Los textos se entienden sin sonido y están bien escritos (tildes, nombres propios)?",
  "¿Cada foto o video muestra lo que dice su texto?",
  "¿Los encuadres dejan ver lo importante (caras, robots)?",
  "¿Lo aprobarías tal cual o con un solo cambio? (aprobable)",
];
