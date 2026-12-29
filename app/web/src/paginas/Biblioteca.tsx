import { useCallback, useEffect, useState } from "react";
import { api, type EstadoBiblioteca } from "../api.ts";
import { Aviso } from "../componentes.tsx";
import { nombreEvento } from "./NuevoPedido.tsx";

const AUTORIZACION: Record<string, string> = { si: "Autorizada", pendiente: "Autorización pendiente", no: "No usar" };

export function Biblioteca() {
  const [datos, setDatos] = useState<EstadoBiblioteca | null>(null);
  const [evento, setEvento] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(() => api.biblioteca().then(setDatos, (e: Error) => setError(e.message)), []);
  useEffect(() => {
    void cargar();
  }, [cargar]);
  const actualizando = datos?.actualizacion?.actualizando ?? false;
  // Mientras se actualiza, se consulta cada 3 segundos hasta que termine.
  useEffect(() => {
    if (!actualizando) return;
    const reloj = setInterval(() => void cargar(), 3000);
    return () => clearInterval(reloj);
  }, [actualizando, cargar]);

  if (error) return <Aviso tipo="error" titulo="No se pudo cargar la biblioteca">{error}</Aviso>;
  if (!datos) return null;
  const archivos = datos.archivos.filter((a) => !evento || a.evento === evento);
  const ultima = datos.actualizacion?.ultima;
  const actualizar = () => {
    setError(null);
    api.actualizarBiblioteca().then(() => cargar(), (e: Error) => setError(e.message));
  };

  return (
    <section>
      <div className="titulo-pagina titulo-con-estado">
        <div>
          <h1>Biblioteca de medios</h1>
          <p className="secundario">
            {datos.archivos.length} archivos. Para sumar material, subilo a la carpeta de Drive «IITA – Biblioteca de medios»
            (una subcarpeta por evento) y tocá «Actualizar biblioteca».
          </p>
        </div>
        {datos.actualizacion && (
          <button type="button" className="boton" onClick={actualizar} disabled={actualizando}>
            {actualizando ? "Actualizando…" : "Actualizar biblioteca"}
          </button>
        )}
      </div>
      {ultima && !actualizando && (
        ultima.error ? (
          <Aviso tipo="error" titulo="No se pudo actualizar la biblioteca">
            {ultima.error} Revisá que Google Drive para computadoras esté abierto y sincronizado.
          </Aviso>
        ) : (
          <p className="secundario pequeno">
            Actualizada: {ultima.nuevos === 0 ? "no había archivos nuevos" : ultima.nuevos === 1 ? "1 archivo nuevo" : `${ultima.nuevos} archivos nuevos`}.
          </p>
        )
      )}
      {datos.sin_describir > 0 && (
        <Aviso tipo="atencion" titulo={datos.sin_describir === 1 ? "1 archivo sin describir" : `${datos.sin_describir} archivos sin describir`}>
          La app todavía no los usa en las propuestas, porque no sabe qué muestran. Por ahora los describe el agente archivista en
          Claude Code; más adelante, la app sola.
        </Aviso>
      )}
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
