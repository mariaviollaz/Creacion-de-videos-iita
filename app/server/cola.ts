// Cola de trabajos guardada en la base de datos.
// Renderizar ocupa toda la máquina, así que se procesa de a un trabajo por vez (concurrencia 1),
// en orden de llegada. Si la app se reinicia a mitad de un trabajo, al arrancar lo vuelve a poner
// en la cola: ningún pedido queda colgado.
import type { BaseDeDatos } from "./db.ts";

export type TipoTrabajo = "generar" | "renderizar";
type Manejador = (pedidoId: string) => Promise<void>;

interface FilaTrabajo {
  id: number;
  pedido_id: string;
  tipo: TipoTrabajo;
}

export class Cola {
  private readonly db: BaseDeDatos;
  private readonly manejadores: Record<TipoTrabajo, Manejador>;
  private readonly alFallar: (pedidoId: string, tipo: TipoTrabajo, error: unknown) => void;
  private ocupada = false;
  private detenida = false;
  private enCurso: Promise<void> = Promise.resolve();

  constructor(
    db: BaseDeDatos,
    manejadores: Record<TipoTrabajo, Manejador>,
    alFallar: (pedidoId: string, tipo: TipoTrabajo, error: unknown) => void,
  ) {
    this.db = db;
    this.manejadores = manejadores;
    this.alFallar = alFallar;
    db.prepare("UPDATE trabajos SET estado = 'pendiente', empezado = NULL WHERE estado = 'en_curso'").run();
  }

  encolar(pedidoId: string, tipo: TipoTrabajo): void {
    this.db
      .prepare("INSERT INTO trabajos (pedido_id, tipo, estado, creado) VALUES (?, ?, 'pendiente', ?)")
      .run(pedidoId, tipo, new Date().toISOString());
    this.despertar();
  }

  /** 0 = se está procesando; 1 = es el próximo; null = no está en la cola. */
  posicion(pedidoId: string): number | null {
    const filas = this.db
      .prepare("SELECT pedido_id, estado FROM trabajos WHERE estado IN ('en_curso', 'pendiente') ORDER BY estado = 'pendiente', id")
      .all() as { pedido_id: string; estado: string }[];
    const i = filas.findIndex((f) => f.pedido_id === pedidoId);
    if (i < 0) return null;
    return filas[0]?.estado === "en_curso" ? i : i + 1;
  }

  tienePendientes(pedidoId: string): boolean {
    return this.posicion(pedidoId) !== null;
  }

  despertar(): void {
    if (this.ocupada || this.detenida) return;
    this.ocupada = true;
    this.enCurso = this.procesar().finally(() => (this.ocupada = false));
  }

  /** Deja de tomar trabajos. El que estaba en curso queda "en_curso" y se retoma al volver a arrancar. */
  detener(): void {
    this.detenida = true;
  }

  /** Para las pruebas: espera a que la cola quede vacía. */
  async vaciar(): Promise<void> {
    while (this.ocupada) await this.enCurso;
  }

  private async procesar(): Promise<void> {
    for (;;) {
      if (this.detenida) return;
      const t = this.db
        .prepare("SELECT id, pedido_id, tipo FROM trabajos WHERE estado = 'pendiente' ORDER BY id LIMIT 1")
        .get() as FilaTrabajo | undefined;
      if (!t) return;
      this.db
        .prepare("UPDATE trabajos SET estado = 'en_curso', intentos = intentos + 1, empezado = ? WHERE id = ?")
        .run(new Date().toISOString(), t.id);
      try {
        await this.manejadores[t.tipo](t.pedido_id);
        this.db.prepare("UPDATE trabajos SET estado = 'hecho', terminado = ? WHERE id = ?").run(new Date().toISOString(), t.id);
      } catch (e) {
        if (this.detenida) return; // la app se está cerrando: se retoma al volver a arrancar
        const mensaje = e instanceof Error ? e.message : String(e);
        this.db
          .prepare("UPDATE trabajos SET estado = 'error', error = ?, terminado = ? WHERE id = ?")
          .run(mensaje, new Date().toISOString(), t.id);
        this.alFallar(t.pedido_id, t.tipo, e);
      }
    }
  }
}
