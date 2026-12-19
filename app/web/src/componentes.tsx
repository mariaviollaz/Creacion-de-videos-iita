import { NOMBRE_ESTADO, type EstadoPedido } from "../../compartido/esquemas.ts";

export function Estado({ estado }: { estado: EstadoPedido }) {
  return <span className={`estado estado-${estado}`}>{NOMBRE_ESTADO[estado]}</span>;
}

export function Aviso({ tipo, titulo, children }: { tipo: "error" | "atencion" | "info"; titulo?: string; children: React.ReactNode }) {
  return (
    <div className={`aviso aviso-${tipo}`} role={tipo === "error" ? "alert" : undefined}>
      {titulo && <strong>{titulo}</strong>}
      {children}
    </div>
  );
}

export function Cargando({ titulo, detalle }: { titulo: string; detalle?: string }) {
  return (
    <div className="cargando" role="status">
      <div className="cuadros-animados" aria-hidden="true"><span /><span /><span /><span /></div>
      <div>
        <strong>{titulo}</strong>
        {detalle && <p>{detalle}</p>}
      </div>
    </div>
  );
}

export function fecha(iso: string): string {
  return new Date(iso).toLocaleString("es-AR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

export const NOMBRE_FORMATO: Record<string, string> = { "9x16": "Vertical 9:16", "16x9": "Horizontal 16:9" };
