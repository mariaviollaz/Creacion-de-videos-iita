// Corre los pedidos de prueba con el generador configurado y escribe un informe.
//
//   npm run evaluar                          con el generador de GENERADOR (simulado por defecto)
//   GENERADOR=claude npm run evaluar         con Claude (gasta: ver el costo en el informe)
//   npm run evaluar -- --casos 1,3           solo algunos casos (por el número o el id)
//   npm run evaluar -- --sin-previas         sin armar las previas (no necesita FFmpeg ni la biblioteca)
//   npm run evaluar -- --previas-de <dir>    arma las previas de una evaluación corrida con --sin-previas en
//                                            otra máquina, y rehace su informe (no llama a Claude)
//
// El informe queda en app/datos/evaluaciones/<fecha>-<generador>/informe.md, con las previas de cada
// caso y una lista para que una persona marque si cada propuesta es aprobable.
import fs from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import type { Propuesta } from "../compartido/esquemas.ts";
import { Biblioteca, type EntradaCatalogo } from "../server/biblioteca.ts";
import { leerConfig, RAIZ_REPO } from "../server/config.ts";
import { acumular } from "../server/costo.ts";
import { EstudioPython } from "../server/estudio.ts";
import { clienteClaude, GeneradorClaude } from "../server/generador/claude.ts";
import { aMontaje } from "../server/generador/montaje.ts";
import { GeneradorSimulado } from "../server/generador/simulado.ts";
import type { Generador } from "../server/generador/tipos.ts";
import { validarPropuesta } from "../server/generador/validar.ts";
import { CASOS, REVISION_COMUN, type Caso } from "./casos.ts";
import { chequear, type Chequeo } from "./chequeos.ts";

interface Resultado {
  caso: Caso;
  propuesta: Propuesta | null;
  /** Propuestas anteriores a los cambios, para comparar. */
  anteriores: Propuesta[];
  errores: string[];
  advertencias: string[];
  /** Errores que Claude tuvo que corregir, por vuelta. */
  correcciones?: string[][];
  chequeos: Chequeo[];
  previas: string[];
  uso: ReturnType<typeof acumular>;
  falla?: string;
}

const { values: opciones } = parseArgs({
  options: {
    casos: { type: "string" },
    "sin-previas": { type: "boolean", default: false },
    salida: { type: "string" },
    "previas-de": { type: "string" },
  },
});

const config = leerConfig();
const biblioteca = new Biblioteca(RAIZ_REPO);
const estudio = new EstudioPython(RAIZ_REPO, config.python);
const generador: Generador =
  config.generador === "claude" ? new GeneradorClaude({ raiz: RAIZ_REPO, modelo: config.modelo, clave: config.claveClaude }) : new GeneradorSimulado();
const instituto = fs.readFileSync(path.join(RAIZ_REPO, "app/contexto/instituto.md"), "utf8");

// Antes de gastar: si faltan archivos de la biblioteca el generador recibiría menos material y la evaluación
// no se podría comparar con otras corridas, y sin conexión con Claude no hay nada que probar (consultar el
// modelo no cuesta nada).
if (!opciones["sin-previas"]) {
  const faltan = [...biblioteca.entradas().values()].filter(
    (e) => !e.faltante && e.autorizacion !== "no" && !fs.existsSync(path.join(RAIZ_REPO, e.ruta)),
  );
  if (faltan.length > 0) {
    salir(
      `Faltan ${faltan.length} archivo(s) de la biblioteca en disco (por ejemplo ${faltan[0]!.ruta}).`,
      "Traerlos de Google Drive (ver evaluacion/README.md) o correr con --sin-previas.",
    );
  }
}

if (config.generador === "claude" && !opciones["previas-de"]) {
  try {
    await clienteClaude(config.claveClaude, { maxRetries: 1 }).models.retrieve(config.modelo);
  } catch (e) {
    salir(`No se pudo conectar con Claude: ${e instanceof Error ? e.message : String(e)}`, "Ver qué falta con: npm run probar-claude");
  }
}

function salir(...lineas: string[]): never {
  console.error(lineas.join("\n"));
  process.exit(1);
}

if (opciones["previas-de"]) {
  await armarPreviasDe(path.resolve(opciones["previas-de"]));
  process.exit(0);
}

const elegidos = opciones.casos
  ? CASOS.filter((c) => opciones.casos!.split(",").some((x) => c.id === x || c.id.startsWith(`${x}-`)))
  : CASOS;
const marca = new Date().toISOString().slice(0, 16).replace("T", "_").replace(":", "");
const dirSalida = path.resolve(opciones.salida ?? path.join(config.dirDatos, "evaluaciones", `${marca}-${generador.nombre}`));
fs.mkdirSync(dirSalida, { recursive: true });

console.log(`Evaluando ${elegidos.length} caso(s) con el generador ${generador.nombre}. Informe en ${dirSalida}`);
const resultados: Resultado[] = [];
for (const caso of elegidos) {
  process.stdout.write(`- ${caso.nombre}… `);
  const r = await correrCaso(caso);
  resultados.push(r);
  const ok = r.chequeos.filter((c) => c.ok).length;
  console.log(
    r.falla
      ? `FALLÓ: ${r.falla}`
      : `${ok}/${r.chequeos.length} chequeos, ${r.uso.llamadas} llamada(s), ${r.uso.segundos} s, US$ ${r.uso.costo_usd}`,
  );
}
fs.writeFileSync(path.join(dirSalida, "resultados.json"), JSON.stringify(resultados, null, 2));
fs.writeFileSync(path.join(dirSalida, "informe.md"), informe(resultados, generador.nombre));
console.log(`\nInforme: ${path.join(dirSalida, "informe.md")}`);

async function correrCaso(caso: Caso): Promise<Resultado> {
  const material = biblioteca.utilizables(caso.pedido.eventos, !opciones["sin-previas"]);
  const validar = (p: Propuesta) => validarPropuesta(p, caso.pedido, material);
  const r: Resultado = {
    caso, propuesta: null, anteriores: [], errores: [], advertencias: [], correcciones: [], chequeos: [], previas: [],
    uso: acumular({}, { entrada: 0, salida: 0, cache_leida: 0, cache_escrita: 0, llamadas: 0, segundos: 0 }, generador.nombre, config.precios),
  };
  try {
    const comentarios: string[] = [];
    for (let vuelta = 0; vuelta <= (caso.cambios?.length ?? 0); vuelta++) {
      if (vuelta > 0) {
        r.anteriores.push(r.propuesta!);
        comentarios.push(caso.cambios![vuelta - 1]!);
      }
      const inicio = performance.now();
      const g = await generador.generar(
        { pedido: caso.pedido, material, propuestaAnterior: vuelta > 0 ? r.propuesta : null, comentarios: [...comentarios] },
        validar,
      );
      r.uso = acumular(r.uso, { ...g.uso, segundos: (performance.now() - inicio) / 1000 }, generador.nombre, config.precios);
      Object.assign(r, { propuesta: g.propuesta, errores: g.errores, advertencias: g.advertencias });
      r.correcciones = [...(r.correcciones ?? []), ...(g.correcciones ?? [])];
    }
    r.chequeos = chequear(r.propuesta!, caso.pedido, r.errores, fuentes(caso, material), caso.esperado);

    const dir = path.join(dirSalida, caso.id);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "propuesta.json"), JSON.stringify(r.propuesta, null, 2));
    if (r.errores.length === 0 && !opciones["sin-previas"]) {
      const montaje = path.join(dir, "montaje.json");
      fs.writeFileSync(montaje, JSON.stringify(aMontaje(r.propuesta!, caso.pedido, caso.id, material), null, 2));
      r.previas = (await estudio.previa(montaje, caso.pedido.formatos)).map((p) => path.relative(dirSalida, p));
    }
  } catch (e) {
    r.falla = e instanceof Error ? e.message : String(e);
  }
  return r;
}

/**
 * Arma las previas de una evaluación corrida con --sin-previas en otra máquina (por ejemplo, una donde la API de
 * Claude funciona pero no está la biblioteca) y rehace el informe. Usa el mismo material que vio el generador:
 * el control de arriba ya confirmó que están todos los archivos.
 */
async function armarPreviasDe(dir: string): Promise<void> {
  const archivo = path.join(dir, "resultados.json");
  if (!fs.existsSync(archivo)) salir(`No está ${archivo}`);
  const rs = JSON.parse(fs.readFileSync(archivo, "utf8")) as Resultado[];
  console.log(`Armando previas de ${rs.length} caso(s) en ${dir}`);
  for (const r of rs) {
    r.caso = CASOS.find((c) => c.id === r.caso.id) ?? r.caso;
    if (r.falla || !r.propuesta || r.errores.length > 0) continue;
    process.stdout.write(`- ${r.caso.nombre}… `);
    const material = biblioteca.utilizables(r.caso.pedido.eventos);
    const montaje = path.join(dir, r.caso.id, "montaje.json");
    fs.mkdirSync(path.dirname(montaje), { recursive: true });
    fs.writeFileSync(montaje, JSON.stringify(aMontaje(r.propuesta, r.caso.pedido, r.caso.id, material), null, 2));
    try {
      r.previas = (await estudio.previa(montaje, r.caso.pedido.formatos)).map((p) => path.relative(dir, p));
      console.log("listas");
    } catch (e) {
      console.log(`FALLÓ: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  fs.writeFileSync(archivo, JSON.stringify(rs, null, 2));
  fs.writeFileSync(path.join(dir, "informe.md"), informe(rs, rs[0]?.uso.generador ?? generador.nombre));
  console.log(`\nInforme: ${path.join(dir, "informe.md")}`);
}

/** Todo lo que el generador podía usar como fuente de datos. */
function fuentes(caso: Caso, material: EntradaCatalogo[]): string[] {
  const p = caso.pedido;
  return [
    p.mensaje, p.publico, p.datos, ...(caso.cambios ?? []), instituto,
    ...material.flatMap((m) => [m.evento, m.descripcion, m.notas, ...(m.etiquetas ?? [])]),
  ];
}

function informe(rs: Resultado[], nombreGenerador: string): string {
  const total = rs.reduce((s, r) => s + (r.uso.costo_usd ?? 0), 0);
  const segundos = rs.reduce((s, r) => s + (r.uso.segundos ?? 0), 0);
  const usd = (n: number) => `US$ ${n.toFixed(3).replace(".", ",")}`;
  const l: string[] = [
    `# Evaluación del generador (${nombreGenerador})`,
    "",
    `Fecha: ${new Date().toLocaleString("es-AR")}.`,
    "",
    "> Los datos de los pedidos de prueba son ficticios. Estas propuestas y sus previas **no se publican**.",
    ...(nombreGenerador === "simulado"
      ? ["> **Generador simulado:** esto prueba el circuito de evaluación, no la calidad de Claude."]
      : []),
    "",
    "| Caso | Control | Chequeos | Llamadas | Tiempo | Costo | Aprobable |",
    "|---|---|---|---|---|---|---|",
    ...rs.map((r) => {
      const ok = r.chequeos.filter((c) => c.ok).length;
      return `| ${r.caso.nombre} | ${r.falla ? "falló" : r.errores.length ? "❌" : "✅"} | ${ok}/${r.chequeos.length} | ${r.uso.llamadas} | ${r.uso.segundos} s | ${usd(r.uso.costo_usd ?? 0)} | ☐ |`;
    }),
    "",
    `**Total:** ${usd(total)} · **promedio por pedido:** ${usd(total / Math.max(rs.length, 1))} · **tiempo promedio:** ${Math.round(segundos / Math.max(rs.length, 1))} s.`,
    "",
    "La columna «Aprobable» la completa una persona después de mirar las previas (meta de la fase 1: 4 de 5).",
  ];
  rs.forEach((r, i) => {
    l.push("", `## ${i + 1}. ${r.caso.nombre}`, "", `*Qué se prueba:* ${r.caso.proposito}`, "");
    l.push(`**Pedido:** ${r.caso.pedido.mensaje}`);
    if (r.caso.pedido.datos) l.push(`**Datos:** ${r.caso.pedido.datos}`);
    for (const c of r.caso.cambios ?? []) l.push(`**Cambio pedido:** ${c}`);
    if (r.falla) {
      l.push("", `**Falló:** ${r.falla}`);
      return;
    }
    const p = r.propuesta!;
    l.push("", `**Idea:** ${p.idea}`, "", "| # | Plantilla | s | Material | Texto en pantalla |", "|---|---|---|---|---|");
    p.escenas.forEach((e, j) => {
      const material = e.archivo ? `${e.archivo.split("/").at(-1)}${e.desde !== null ? ` (desde ${e.desde} s)` : ""}` : "—";
      const texto = [e.etiqueta && `*${e.etiqueta}*`, e.titulo && `**${e.titulo}**`, e.bajada, e.mensaje && `**${e.mensaje}**`]
        .filter(Boolean).join(" / ");
      l.push(`| ${j + 1} | ${e.plantilla} | ${e.duracion} | ${material} | ${texto.replaceAll("|", "/")} |`);
    });
    if (p.transicion_despues_de_escena) l.push("", `Transición de marca después de la escena ${p.transicion_despues_de_escena}.`);
    l.push("", `**Texto para la publicación:** ${p.texto_publicacion.replaceAll("\n", " ")}`);
    if (p.datos_a_confirmar.length) l.push("", "**Datos a confirmar:**", ...p.datos_a_confirmar.map((d) => `- ${d}`));
    if (r.advertencias.length) l.push("", "**Advertencias:**", ...r.advertencias.map((d) => `- ${d}`));
    if (r.correcciones?.length) {
      l.push("", "**Corregido automáticamente** (lo que no salió bien a la primera; sirve para ajustar el prompt):");
      r.correcciones.forEach((errs, i) => l.push(`- Vuelta ${i + 1}: ${errs.join(" · ")}`));
    }
    l.push("", "**Chequeos automáticos:**", ...r.chequeos.map((c) => `- ${c.ok ? "✅" : "❌"} ${c.nombre}${c.detalle ? ` (${c.detalle})` : ""}`));
    if (r.previas.length) l.push("", "**Previas:**", "", ...r.previas.map((v) => `![${path.basename(v)}](${v})`));
    l.push("", "**Revisión (la completa una persona):**", ...[...(r.caso.revisar ?? []), ...REVISION_COMUN].map((q) => `- [ ] ${q}`));
  });
  return l.join("\n") + "\n";
}
