import { useEffect, useState } from "react";
import type { ElementoBiblioteca } from "../../../compartido/esquemas.ts";
import { api } from "../api.ts";
import { Aviso } from "../componentes.tsx";
import { nombreEvento } from "./NuevoPedido.tsx";

const AUTORIZACION: Record<string, string> = { si: "Autorizada", pendiente: "Autorización pendiente", no: "No usar" };

export function Biblioteca() {
  const [datos, setDatos] = useState<{ eventos: string[]; archivos: ElementoBiblioteca[] } | null>(null);
  const [evento, setEvento] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.biblioteca().then(setDatos, (e: Error) => setError(e.message));
  }, []);

  if (error) return <Aviso tipo="error" titulo="No se pudo cargar la biblioteca">{error}</Aviso>;
  if (!datos) return null;
  const archivos = datos.archivos.filter((a) => !evento || a.evento === evento);

  return (
    <section>
      <div className="titulo-pagina">
        <h1>Biblioteca de medios</h1>
        <p className="secundario">
          {datos.archivos.length} archivos. Para sumar material, subilo a la carpeta de Drive «IITA – Biblioteca de medios» y catalogalo
          (por ahora lo hace el agente archivista; en la fase 2 lo hace la app sola).
        </p>
      </div>
      <div className="opciones filtros">
        <button className={`opcion ${evento === "" ? "elegida" : ""}`} onClick={() => setEvento("")}>Todo</button>
        {datos.eventos.map((ev) => (
          <button key={ev} className={`opcion ${evento === ev ? "elegida" : ""}`} onClick={() => setEvento(ev)}>
            {nombreEvento(ev)}
          </button>
        ))}
      </div>
      <ul className="grilla-biblioteca">
        {archivos.map((a) => (
          <li key={a.id} className="tarjeta elemento">
            <div className="miniatura">
              {a.miniatura ? <img src={a.miniatura} alt={a.descripcion} loading="lazy" /> : <div className="sin-miniatura" />}
              {a.tipo === "video" && <span className="duracion">▶ {Math.round(a.duracion_s ?? 0)} s</span>}
              {a.destacado && <span className="destacado" title="Destacado">★</span>}
            </div>
            <p>{a.descripcion || <em>Sin describir</em>}</p>
            <p className="secundario pequeno">
              <span className={`autorizacion autorizacion-${a.autorizacion}`}>{AUTORIZACION[a.autorizacion] ?? a.autorizacion}</span>
              {" · "}{a.orientacion} · calidad {a.calidad}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
