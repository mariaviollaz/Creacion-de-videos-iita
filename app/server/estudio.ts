// Puente con las herramientas del estudio (Python + FFmpeg + Playwright).
// La app no renderiza nada por su cuenta: llama a herramientas/montar.py, lo mismo que usan
// los agentes de Claude Code, así hay un solo camino para armar videos.
import { spawn, type ChildProcess } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import type { Verificacion } from "../compartido/esquemas.ts";

export interface Estudio {
  /** Cuadros sueltos de cada escena, para revisar en segundos. Devuelve los JPG generados. */
  previa(montaje: string, formatos: string[]): Promise<string[]>;
  /** El video final y su control técnico. */
  render(montaje: string, formatos: string[]): Promise<{ videos: string[]; verificacion: Verificacion[] }>;
  /** Corta lo que esté corriendo (al cerrar la app). */
  cancelar?(): void;
}

const MINUTO = 60_000;

export class EstudioPython implements Estudio {
  private readonly raiz: string;
  private readonly python: string;
  private readonly activos = new Set<ChildProcess>();

  constructor(raiz: string, python = "python3") {
    this.raiz = raiz;
    this.python = python;
  }

  async previa(montaje: string, formatos: string[]): Promise<string[]> {
    await this.correr([path.join(this.raiz, "herramientas/montar.py"), montaje, "--previa"], 10 * MINUTO);
    const dir = path.dirname(montaje);
    return formatos.map((f) => path.join(dir, "trabajo", `previa-${f}.jpg`)).filter((p) => fs.existsSync(p));
  }

  async render(montaje: string, formatos: string[]) {
    await this.correr([path.join(this.raiz, "herramientas/montar.py"), montaje], 30 * MINUTO);
    const dir = path.dirname(montaje);
    const nombre = (JSON.parse(fs.readFileSync(montaje, "utf8")) as { nombre: string }).nombre;
    const videos = formatos.map((f) => path.join(dir, "salida", `${nombre}-${f}.mp4`));
    const verificacion: Verificacion[] = [];
    for (const v of videos) {
      if (!fs.existsSync(v)) throw new Error(`montar.py terminó pero no generó ${path.basename(v)}`);
      // verificar_video.py sale con código 1 cuando el video no pasa el control: eso no es una
      // falla de la herramienta, es un resultado que se muestra.
      const salida = await this.correr([path.join(this.raiz, "herramientas/verificar_video.py"), v, "--json"], 5 * MINUTO, [0, 1]);
      const detalle = JSON.parse(salida) as Record<string, unknown>;
      verificacion.push({ archivo: path.basename(v), aprobado: detalle.aprobado === true, detalle });
    }
    return { videos, verificacion };
  }

  cancelar(): void {
    for (const hijo of this.activos) matarGrupo(hijo);
  }

  private correr(args: string[], limite: number, codigosOk = [0]): Promise<string> {
    return new Promise((resolver, rechazar) => {
      // detached: el proceso queda en su propio grupo, así al cortarlo por tiempo también se
      // cortan los ffmpeg y navegadores que lanzó.
      const hijo = spawn(this.python, args, { cwd: this.raiz, stdio: ["ignore", "pipe", "pipe"], detached: true });
      let out = "";
      let err = "";
      hijo.stdout.on("data", (d: Buffer) => (out += d.toString()));
      hijo.stderr.on("data", (d: Buffer) => (err += d.toString()));
      this.activos.add(hijo);
      const reloj = setTimeout(() => matarGrupo(hijo), limite);
      hijo.on("error", (e) => {
        clearTimeout(reloj);
        this.activos.delete(hijo);
        rechazar(e);
      });
      hijo.on("close", (codigo, senal) => {
        clearTimeout(reloj);
        this.activos.delete(hijo);
        if (codigo !== null && codigosOk.includes(codigo)) return resolver(out);
        const motivo = senal ? `se cortó por tiempo (${Math.round(limite / MINUTO)} min)` : `salió con código ${codigo}`;
        rechazar(new Error(`${path.basename(args[0]!)} ${motivo}: ${(err || out).trim().slice(-1500)}`));
      });
    });
  }
}

function matarGrupo(hijo: ChildProcess): void {
  try {
    process.kill(-hijo.pid!, "SIGKILL");
  } catch {
    hijo.kill("SIGKILL");
  }
}
