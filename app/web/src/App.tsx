import { useEffect, useState } from "react";
import { api, SIN_SESION, type Sesion } from "./api.ts";
import { Ingreso } from "./paginas/Ingreso.tsx";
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
  // undefined: todavía no se sabe; null: hace falta iniciar sesión.
  const [sesion, setSesion] = useState<Sesion | null | undefined>(undefined);
  // Motivo con el que volvió del ingreso con Google (?ingreso=denegado, …). Se lee una vez y se borra de la dirección.
  const [motivo] = useState(() => new URLSearchParams(location.search).get("ingreso"));
  useEffect(() => {
    if (motivo) history.replaceState(null, "", location.pathname + location.hash);
    api.salud().then((s) => setGenerador(s.generador), () => setGenerador(null));
    api.sesion().then(setSesion, () => setSesion(null));
    const sinSesion = () => setSesion(null);
    window.addEventListener(SIN_SESION, sinSesion);
    return () => window.removeEventListener(SIN_SESION, sinSesion);
  }, [motivo]);

  if (sesion === undefined) return null;
  if (sesion === null) return <Ingreso motivo={motivo} />;

  const salir = () => {
    api.salir().finally(() => setSesion(null));
  };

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
            {sesion.modo === "google" && (
              <span className="usuario">
                <span title={sesion.correo}>{sesion.nombre}</span>
                <button type="button" className="boton boton-chico" onClick={salir}>Salir</button>
              </span>
            )}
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
