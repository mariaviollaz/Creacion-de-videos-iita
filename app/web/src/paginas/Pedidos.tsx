import { useEffect, useState } from "react";
import type { PedidoVista } from "../../../compartido/esquemas.ts";
import { api, EN_PROCESO } from "../api.ts";
import { Aviso, Estado, fecha, NOMBRE_FORMATO } from "../componentes.tsx";

export function Pedidos() {
  const [pedidos, setPedidos] = useState<PedidoVista[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let vivo = true;
    let reloj: ReturnType<typeof setTimeout>;
    const cargar = () =>
      api.pedidos().then(
        (p) => {
          if (!vivo) return;
          setPedidos(p);
          setError(null);
          // Mientras haya algo en proceso, se actualiza solo.
          if (p.some((x) => EN_PROCESO.has(x.estado))) reloj = setTimeout(cargar, 4000);
        },
        (e: Error) => vivo && setError(e.message),
      );
    void cargar();
    return () => {
      vivo = false;
      clearTimeout(reloj);
    };
  }, []);

  if (error) return <Aviso tipo="error" titulo="No se pudo cargar la lista">{error}</Aviso>;
  if (!pedidos) return null;

  return (
    <section>
      <div className="titulo-pagina">
        <h1>Pedidos de video</h1>
      </div>
      {pedidos.length === 0 ? (
        <div className="vacio">
          <h2>Todavía no hay pedidos</h2>
          <p>Contá qué querés comunicar y la app arma una propuesta con fotos y videos de la biblioteca.</p>
          <a href="#/nuevo" className="boton boton-primario">Pedir el primer video</a>
        </div>
      ) : (
        <ul className="lista-pedidos">
          {pedidos.map((p) => (
            <li key={p.id}>
              <a href={`#/pedidos/${p.id}`} className="tarjeta tarjeta-pedido">
                <div>
                  <h2>{p.titulo}</h2>
                  <p className="secundario">
                    {p.pedido.formatos.map((f) => NOMBRE_FORMATO[f]).join(" y ")} · {p.pedido.duracion} s · {fecha(p.creado)}{p.creado_por ? ` · ${p.creado_por}` : ""}
                  </p>
                </div>
                <Estado estado={p.estado} />
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
