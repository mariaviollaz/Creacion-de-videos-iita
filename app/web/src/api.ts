// Llamadas a la API del servidor. Si algo falla, el mensaje del error ya viene en castellano.
import type { ElementoBiblioteca, PedidoEntrada, PedidoVista } from "../../compartido/esquemas.ts";

async function pedir<T>(url: string, metodo = "GET", cuerpo?: unknown): Promise<T> {
  const r = await fetch(url, {
    method: metodo,
    headers: cuerpo === undefined ? undefined : { "content-type": "application/json" },
    body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
  });
  const datos = (await r.json().catch(() => ({}))) as { error?: string; detalle?: string[] };
  // Si la sesión venció mientras la página estaba abierta, la app vuelve a la pantalla de ingreso.
  if (r.status === 401 && url !== "/api/sesion") window.dispatchEvent(new Event(SIN_SESION));
  if (!r.ok) throw new Error(datos.detalle?.join(" ") || datos.error || `Error ${r.status}`);
  return datos as T;
}

export const SIN_SESION = "estudio:sin-sesion";

export interface EstadoBiblioteca {
  eventos: string[];
  archivos: ElementoBiblioteca[];
  sin_describir: number;
  actualizacion: { actualizando: boolean; ultima: { fecha: string; nuevos: number; error: string | null } | null } | null;
}

export interface Sesion {
  correo: string;
  nombre: string;
  modo: "google" | "desactivado";
}

export const api = {
  sesion: () => pedir<Sesion>("/api/sesion"),
  salir: () => pedir<{ ok: boolean }>("/api/sesion/salir", "POST"),
  salud: () => pedir<{ ok: boolean; generador: "claude" | "simulado"; videos_en_drive: boolean }>("/api/salud"),
  biblioteca: () => pedir<EstadoBiblioteca>("/api/biblioteca"),
  actualizarBiblioteca: () => pedir<EstadoBiblioteca["actualizacion"]>("/api/biblioteca/actualizar", "POST"),
  pedidos: () => pedir<PedidoVista[]>("/api/pedidos"),
  pedido: (id: string) => pedir<PedidoVista>(`/api/pedidos/${id}`),
  crear: (p: PedidoEntrada) => pedir<PedidoVista>("/api/pedidos", "POST", p),
  cambios: (id: string, comentario: string) => pedir<PedidoVista>(`/api/pedidos/${id}/cambios`, "POST", { comentario }),
  aprobar: (id: string) => pedir<PedidoVista>(`/api/pedidos/${id}/aprobar`, "POST"),
  reintentar: (id: string) => pedir<PedidoVista>(`/api/pedidos/${id}/reintentar`, "POST"),
};

export const EN_PROCESO = new Set(["nuevo", "generando", "renderizando"]);
