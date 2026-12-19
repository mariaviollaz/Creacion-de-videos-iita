// Llamadas a la API del servidor. Si algo falla, el mensaje del error ya viene en castellano.
import type { ElementoBiblioteca, PedidoEntrada, PedidoVista } from "../../compartido/esquemas.ts";

async function pedir<T>(url: string, metodo = "GET", cuerpo?: unknown): Promise<T> {
  const r = await fetch(url, {
    method: metodo,
    headers: cuerpo === undefined ? undefined : { "content-type": "application/json" },
    body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
  });
  const datos = (await r.json().catch(() => ({}))) as { error?: string; detalle?: string[] };
  if (!r.ok) throw new Error(datos.detalle?.join(" ") || datos.error || `Error ${r.status}`);
  return datos as T;
}

export const api = {
  salud: () => pedir<{ ok: boolean; generador: "claude" | "simulado" }>("/api/salud"),
  biblioteca: () => pedir<{ eventos: string[]; archivos: ElementoBiblioteca[] }>("/api/biblioteca"),
  pedidos: () => pedir<PedidoVista[]>("/api/pedidos"),
  pedido: (id: string) => pedir<PedidoVista>(`/api/pedidos/${id}`),
  crear: (p: PedidoEntrada) => pedir<PedidoVista>("/api/pedidos", "POST", p),
  cambios: (id: string, comentario: string) => pedir<PedidoVista>(`/api/pedidos/${id}/cambios`, "POST", { comentario }),
  aprobar: (id: string) => pedir<PedidoVista>(`/api/pedidos/${id}/aprobar`, "POST"),
  reintentar: (id: string) => pedir<PedidoVista>(`/api/pedidos/${id}/reintentar`, "POST"),
};

export const EN_PROCESO = new Set(["nuevo", "generando", "renderizando"]);
