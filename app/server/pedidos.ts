// Guardado de pedidos en la base. Solo lee y escribe filas: las reglas están en flujo.ts.
import type { EstadoPedido, PedidoEntrada, Propuesta, UsoPedido, Verificacion } from "../compartido/esquemas.ts";
import type { BaseDeDatos } from "./db.ts";
import type { Montaje } from "./generador/montaje.ts";
import type { SQLInputValue } from "node:sqlite";

export interface Pedido {
  id: string;
  titulo: string;
  estado: EstadoPedido;
  pedido: PedidoEntrada;
  propuesta: Propuesta | null;
  montaje: Montaje | null;
  problemas: string[];
  advertencias: string[];
  comentarios: { fecha: string; texto: string }[];
  verificacion: Verificacion[];
  uso: UsoPedido;
  error: string | null;
  creado: string;
  actualizado: string;
  /** Correo y nombre de quien hizo el pedido (null en los pedidos de antes del inicio de sesión). */
  creado_por: string | null;
  creado_por_nombre: string | null;
}

const COLUMNAS = new Set([
  "titulo", "estado", "pedido", "propuesta", "montaje", "problemas", "advertencias",
  "comentarios", "verificacion", "uso", "error", "actualizado",
]);
const JSON_CAMPOS = ["pedido", "propuesta", "montaje", "problemas", "advertencias", "comentarios", "verificacion", "uso"] as const;

export class RepositorioPedidos {
  private readonly db: BaseDeDatos;

  constructor(db: BaseDeDatos) {
    this.db = db;
  }

  insertar(p: Pedido): void {
    this.db
      .prepare(
        `INSERT INTO pedidos (id, titulo, estado, pedido, propuesta, montaje, problemas, advertencias,
           comentarios, verificacion, uso, error, creado, actualizado, creado_por, creado_por_nombre)
         VALUES (@id, @titulo, @estado, @pedido, @propuesta, @montaje, @problemas, @advertencias,
           @comentarios, @verificacion, @uso, @error, @creado, @actualizado, @creado_por, @creado_por_nombre)`,
      )
      .run(aFila(p));
  }

  obtener(id: string): Pedido | null {
    const fila = this.db.prepare("SELECT * FROM pedidos WHERE id = ?").get(id) as Record<string, unknown> | undefined;
    return fila ? deFila(fila) : null;
  }

  listar(limite = 100): Pedido[] {
    const filas = this.db.prepare("SELECT * FROM pedidos ORDER BY creado DESC LIMIT ?").all(limite) as Record<string, unknown>[];
    return filas.map(deFila);
  }

  /** Cambia solo los campos indicados y actualiza la fecha de modificación. */
  actualizar(id: string, cambios: Partial<Omit<Pedido, "id" | "creado" | "actualizado">>): Pedido {
    const fila = aFila({ ...cambios, actualizado: new Date().toISOString() } as Partial<Pedido>);
    // Los nombres de columna salen de una lista fija, nunca de datos de afuera.
    const columnas = Object.keys(fila).filter((c) => COLUMNAS.has(c));
    this.db.prepare(`UPDATE pedidos SET ${columnas.map((c) => `${c} = @${c}`).join(", ")} WHERE id = @id`).run({ ...Object.fromEntries(columnas.map((c) => [c, fila[c]])), id });
    return this.obtener(id)!;
  }
}

function aFila(p: Partial<Pedido>): Record<string, SQLInputValue> {
  const fila: Record<string, SQLInputValue> = {};
  for (const [k, v] of Object.entries(p)) {
    if (v === undefined) continue;
    fila[k] = (JSON_CAMPOS as readonly string[]).includes(k) ? (v === null ? null : JSON.stringify(v)) : (v as SQLInputValue);
  }
  return fila;
}

function deFila(fila: Record<string, unknown>): Pedido {
  const p: Record<string, unknown> = { ...fila };
  for (const k of JSON_CAMPOS) p[k] = fila[k] == null ? null : JSON.parse(fila[k] as string);
  return p as unknown as Pedido;
}
