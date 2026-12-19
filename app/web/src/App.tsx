import { useEffect, useState } from "react";
import { api } from "./api.ts";
import { Biblioteca } from "./paginas/Biblioteca.tsx";
import { NuevoPedido } from "./paginas/NuevoPedido.tsx";
import { Pedido } from "./paginas/Pedido.tsx";
import { Pedidos } from "./paginas/Pedidos.tsx";

/** Rutas con # (#/nuevo, #/pedidos/ID): no necesitan configuración en el servidor. */
function useRuta(): string {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const alCambiar = () => {
      setHash(location.hash);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", alCambiar);
    return () => window.removeEventListener("hashchange", alCambiar);
  }, []);
  return hash.replace(/^#/, "") || "/";
}

export function App() {
  const ruta = useRuta();
  const [generador, setGenerador] = useState<string | null>(null);
  useEffect(() => {
    api.salud().then((s) => setGenerador(s.generador), () => setGenerador(null));
  }, []);

  const idPedido = ruta.match(/^\/pedidos\/([\w-]+)$/)?.[1];
  let pagina;
  if (ruta === "/nuevo") pagina = <NuevoPedido />;
  else if (ruta === "/biblioteca") pagina = <Biblioteca />;
  else if (idPedido) pagina = <Pedido id={idPedido} />;
  else pagina = <Pedidos />;

  const activo = (r: string) => (ruta === r || (r === "/" && !!idPedido) ? "activo" : undefined);
  return (
    <>
      <header className="cabecera">
        <div className="cabecera-contenido">
          <a href="#/" className="marca" aria-label="Inicio">
            <img src="/marca/logo/iita-logo-color.png" alt="IITA" height={40} />
            <span>Estudio de video</span>
          </a>
          <nav>
            <a href="#/" className={activo("/")}>Pedidos</a>
            <a href="#/biblioteca" className={activo("/biblioteca")}>Biblioteca</a>
            <a href="#/nuevo" className="boton boton-primario">Nuevo video</a>
          </nav>
        </div>
        <div className="franja" aria-hidden="true"><span /><span /><span /><span /></div>
      </header>
      {generador === "simulado" && (
        <div className="aviso-modo">
          Modo de prueba: las propuestas las arma un generador simulado, sin Claude. Sirve para probar la app; los textos no son reales.
        </div>
      )}
      <main className="contenido">{pagina}</main>
    </>
  );
}
