// Reglas que toda propuesta tiene que cumplir antes de renderizarse.
// Son las del manual de marca y las de las plantillas, escritas como código: así no dependen
// de que el modelo "se acuerde" de ellas. Los errores vuelven al generador para que corrija;
// las advertencias se muestran a la persona.
import type { PedidoEntrada, Propuesta } from "../../compartido/esquemas.ts";
import type { EntradaCatalogo } from "../biblioteca.ts";

export interface ResultadoValidacion {
  errores: string[];
  advertencias: string[];
}

// Manual de marca, sección 4: títulos de hasta 6 palabras y bajadas de hasta 14.
const LIMITE_PALABRAS = { etiqueta: 3, titulo: 6, bajada: 14, mensaje: 8 } as const;
const NOMBRE_CAMPO = { etiqueta: "la etiqueta", titulo: "el título", bajada: "la bajada", mensaje: "el mensaje" } as const;
const DURACION = { escena: [3, 5], placa: [3.5, 5], cierre: [4, 5] } as const;
const ENFOQUE = /^\d{1,3}% \d{1,3}%$/;

export function contarPalabras(texto: string): number {
  return texto.trim().split(/\s+/).filter((p) => /[\p{L}\p{N}]/u.test(p)).length;
}

export function textosEnPantalla(p: Propuesta): string[] {
  return p.escenas.flatMap((e) => [e.etiqueta, e.titulo, e.bajada, e.mensaje]).filter((t): t is string => !!t);
}

export function validarPropuesta(
  p: Propuesta,
  pedido: PedidoEntrada,
  material: EntradaCatalogo[],
): ResultadoValidacion {
  const errores: string[] = [];
  const advertencias: string[] = [];
  const porRuta = new Map(material.map((m) => [m.ruta, m]));
  const n = p.escenas.length;

  if (n < 3) errores.push("El video necesita al menos 3 escenas.");
  if (n > 14) errores.push(`Hay ${n} escenas: son demasiadas (máximo 14).`);

  const total = p.escenas.reduce((s, e) => s + e.duracion, 0);
  const min = pedido.duracion * 0.85;
  const max = pedido.duracion * 1.1;
  if (total < min || total > max) {
    errores.push(
      `La duración total es ${fmt(total)} s y se pidió un video de ${pedido.duracion} s ` +
        `(tiene que quedar entre ${fmt(min)} y ${fmt(max)} s).`,
    );
  }

  const cierres = p.escenas.filter((e) => e.plantilla === "cierre").length;
  if (p.escenas.at(-1)?.plantilla !== "cierre") errores.push("La última escena tiene que ser el cierre de marca.");
  if (cierres > 1) errores.push("Hay más de un cierre: tiene que haber uno solo, al final.");

  const usados = new Map<string, number>();
  let pendientes = 0;

  p.escenas.forEach((e, i) => {
    const nro = `Escena ${i + 1}`;
    const [dmin, dmax] = DURACION[e.plantilla];
    if (e.duracion < dmin || e.duracion > dmax) {
      errores.push(`${nro}: dura ${fmt(e.duracion)} s; una ${e.plantilla} tiene que durar entre ${dmin} y ${dmax} s.`);
    }
    if (Math.round(e.duracion * 2) !== e.duracion * 2) {
      errores.push(`${nro}: la duración tiene que ser múltiplo de 0,5 s.`);
    }

    // Textos
    for (const campo of ["etiqueta", "titulo", "bajada", "mensaje"] as const) {
      const t = e[campo];
      if (t && contarPalabras(t) > LIMITE_PALABRAS[campo]) {
        errores.push(`${nro}: ${NOMBRE_CAMPO[campo]} tiene ${contarPalabras(t)} palabras (máximo ${LIMITE_PALABRAS[campo]}).`);
      }
      if (t && /\[CONFIRMAR/i.test(t)) {
        advertencias.push(`${nro}: el texto en pantalla tiene un dato sin confirmar («${t}»).`);
      }
    }
    // Manual, sección 4: alrededor de 1 segundo cada 3 palabras para poder leerlo dos veces.
    const palabras = [e.etiqueta, e.titulo, e.bajada, e.mensaje].reduce((s, t) => s + (t ? contarPalabras(t) : 0), 0);
    if (palabras / 3 > e.duracion + 0.5) {
      advertencias.push(`${nro}: ${palabras} palabras en ${fmt(e.duracion)} s; puede no alcanzar el tiempo para leerlas.`);
    }
    if (e.plantilla !== "cierre" && !e.titulo) errores.push(`${nro}: falta el título.`);
    if (e.plantilla === "cierre" && !e.mensaje) errores.push(`${nro}: el cierre necesita un mensaje.`);
    if (e.plantilla !== "cierre" && e.mensaje) errores.push(`${nro}: "mensaje" es solo para el cierre.`);

    for (const f of ["ajustes_9x16", "ajustes_16x9"] as const) {
      const enfoque = e[f].enfoque;
      if (enfoque && !ENFOQUE.test(enfoque)) {
        errores.push(`${nro}: el enfoque "${enfoque}" tiene que tener la forma "40% 60%".`);
      }
    }

    // Material
    if (e.plantilla === "cierre" && e.archivo) errores.push(`${nro}: el cierre no lleva foto ni video.`);
    if (e.plantilla === "escena" && !e.archivo) {
      errores.push(`${nro}: una escena necesita una foto o un video; para una pantalla solo con texto usá una placa.`);
    }
    if (!e.archivo) return;

    const m = porRuta.get(e.archivo);
    if (!m) {
      errores.push(`${nro}: "${e.archivo}" no está entre el material disponible. Usá una ruta exacta del catálogo.`);
      return;
    }
    usados.set(m.ruta, (usados.get(m.ruta) ?? 0) + 1);
    if (m.autorizacion !== "si" && !["ninguna", "de espaldas"].includes(m.personas)) pendientes++;

    if (m.tipo === "video") {
      if (e.plantilla !== "escena") errores.push(`${nro}: los videos solo van en escenas, no en ${e.plantilla}.`);
      if (e.desde === null) {
        errores.push(`${nro}: falta "desde" (el segundo del video donde empieza el tramo).`);
      } else {
        const hasta = e.desde + e.duracion;
        if (e.desde < 0 || (m.duracion_s !== undefined && hasta > m.duracion_s)) {
          errores.push(`${nro}: el tramo ${fmt(e.desde)}–${fmt(hasta)} s se sale del video (dura ${fmt(m.duracion_s ?? 0)} s).`);
        }
        for (const mo of m.momentos ?? []) {
          const prohibido = /no usar/i.test(mo.nota ?? "");
          if (prohibido && e.desde < mo.hasta && hasta > mo.desde) {
            errores.push(`${nro}: el tramo pisa ${fmt(mo.desde)}–${fmt(mo.hasta)} s del video, marcado «${mo.nota}».`);
          }
        }
      }
      if (m.orientacion === "horizontal" && pedido.formatos.includes("9x16") && e.encuadre !== "tarjeta") {
        errores.push(`${nro}: un video horizontal en formato vertical va con encuadre "tarjeta".`);
      }
      if (m.calidad === "baja") advertencias.push(`${nro}: el video es de calidad baja; revisá que se vea bien.`);
    } else if (e.desde !== null) {
      errores.push(`${nro}: "desde" es solo para videos; para una foto va null.`);
    }
  });

  for (const [ruta, veces] of usados) {
    if (veces > 1) advertencias.push(`Se usa ${veces} veces el mismo archivo (${nombreArchivo(ruta)}).`);
  }
  if (pendientes > 0) {
    advertencias.push(
      `${pendientes} ${pendientes === 1 ? "escena muestra" : "escenas muestran"} personas sin autorización de imagen confirmada. ` +
        "Confirmala antes de publicar (si hay menores, es obligatoria).",
    );
  }

  const t = p.transicion_despues_de_escena;
  if (t !== null && (t < 1 || t >= n || p.escenas[t]?.plantilla === "cierre")) {
    errores.push(`La transición tiene que ir después de una escena entre la 1 y la ${n - 2}, nunca justo antes del cierre.`);
  }

  return { errores, advertencias };
}

function fmt(n: number): string {
  return String(Math.round(n * 10) / 10).replace(".", ",");
}

function nombreArchivo(ruta: string): string {
  return ruta.split("/").at(-1) ?? ruta;
}
