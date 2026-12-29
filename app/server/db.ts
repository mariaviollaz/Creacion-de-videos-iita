// Base de datos SQLite: un solo archivo en datos/estudio.db.
// Las migraciones se aplican en orden y se registran con PRAGMA user_version,
// así una base vieja se actualiza sola al arrancar la versión nueva de la app.
import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

export type BaseDeDatos = Database.Database;

const MIGRACIONES: string[] = [
  `CREATE TABLE pedidos (
     id          TEXT PRIMARY KEY,
     titulo      TEXT NOT NULL,
     estado      TEXT NOT NULL,
     pedido      TEXT NOT NULL,
     propuesta   TEXT,
     montaje     TEXT,
     problemas   TEXT NOT NULL DEFAULT '[]',
     advertencias TEXT NOT NULL DEFAULT '[]',
     comentarios TEXT NOT NULL DEFAULT '[]',
     verificacion TEXT NOT NULL DEFAULT '[]',
     uso         TEXT NOT NULL DEFAULT '{}',
     error       TEXT,
     creado      TEXT NOT NULL,
     actualizado TEXT NOT NULL
   );
   CREATE TABLE trabajos (
     id         INTEGER PRIMARY KEY AUTOINCREMENT,
     pedido_id  TEXT NOT NULL REFERENCES pedidos(id),
     tipo       TEXT NOT NULL,
     estado     TEXT NOT NULL,
     intentos   INTEGER NOT NULL DEFAULT 0,
     error      TEXT,
     creado     TEXT NOT NULL,
     empezado   TEXT,
     terminado  TEXT
   );
   CREATE INDEX trabajos_pendientes ON trabajos(estado, id);`,
  // Fase 2: inicio de sesión. De las sesiones se guarda solo un resumen (hash) de la cookie.
  `ALTER TABLE pedidos ADD COLUMN creado_por TEXT;
   ALTER TABLE pedidos ADD COLUMN creado_por_nombre TEXT;
   CREATE TABLE sesiones (
     hash    TEXT PRIMARY KEY,
     correo  TEXT NOT NULL,
     nombre  TEXT NOT NULL,
     creada  TEXT NOT NULL,
     expira  TEXT NOT NULL
   );
   CREATE TABLE ingresos (
     estado      TEXT PRIMARY KEY,
     verificador TEXT NOT NULL,
     creado      TEXT NOT NULL
   );`,
];

export function abrirBase(dirDatos: string): BaseDeDatos {
  fs.mkdirSync(dirDatos, { recursive: true });
  const db = new Database(path.join(dirDatos, "estudio.db"));
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  migrar(db);
  return db;
}

export function abrirBaseEnMemoria(): BaseDeDatos {
  const db = new Database(":memory:");
  db.pragma("foreign_keys = ON");
  migrar(db);
  return db;
}

function migrar(db: BaseDeDatos): void {
  const version = db.pragma("user_version", { simple: true }) as number;
  for (let i = version; i < MIGRACIONES.length; i++) {
    db.transaction(() => {
      db.exec(MIGRACIONES[i]!);
      db.pragma(`user_version = ${i + 1}`);
    })();
  }
}
