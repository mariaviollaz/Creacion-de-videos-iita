import { useCallback, useEffect, useState } from "react";
import { OBJETIVOS, type EscenaPropuesta, type PedidoVista } from "../../../compartido/esquemas.ts";
import { api, EN_PROCESO } from "../api.ts";
import { Aviso, Cargando, Estado, fecha, NOMBRE_FORMATO } from "../componentes.tsx";

const PASOS = ["Pedido", "Propuesta", "Revisión", "Render", "Listo"];
const PASO: Record<PedidoVista["estado"], number> = { nuevo: 1, generando: 1, previa_lista: 2, renderizando: 3, listo: 4, error: -1 };

export function Pedido({ id }: { id: string }) {
  const [p, setP] = useState<PedidoVista | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [miniaturas, setMiniaturas] = useState<Map<string, string>>(new Map());

  const cargar = useCallback(() => api.pedido(id).then(setP, (e: Error) => setError(e.message)), [id]);

  useEffect(() => {
    void cargar();
    api.biblioteca().then(
      (b) => setMiniaturas(new Map(b.archivos.filter((a) => a.miniatura).map((a) => [a.ruta, a.miniatura!]))),
      () => {},
    );
  }, [cargar]);

  // Mientras se genera o renderiza, consulta cada 3 segundos.
  useEffect(() => {
    if (!p || !EN_PROCESO.has(p.estado)) return;
    const reloj = setTimeout(cargar, 3000);
    return () => clearTimeout(reloj);
  }, [p, cargar]);

  if (error && !p) return <Aviso tipo="error" titulo="No se pudo abrir el pedido">{error}</Aviso>;
  if (!p) return null;

  const paso = PASO[p.estado];
  return (
    <section>
      <a href="#/" className="volver">← Pedidos</a>
      <div className="titulo-pagina titulo-con-estado">
        <div>
          <h1>{p.titulo}</h1>
          <p className="secundario">
            {p.pedido.formatos.map((f) => NOMBRE_FORMATO[f]).join(" y ")} · {p.pedido.duracion} s · pedido el {fecha(p.creado)}{p.creado_por ? ` por ${p.creado_por}` : ""}
          </p>
        </div>
        <Estado estado={p.estado} />
      </div>

      {paso >= 0 && (
        <ol className="pasos" aria-label="Avance">
          {PASOS.map((nombre, i) => (
            <li key={nombre} className={i < paso ? "hecho" : i === paso ? "actual" : undefined}>{nombre}</li>
          ))}
        </ol>
      )}

      {error && <Aviso tipo="error">{error}</Aviso>}
      <Estados p={p} alCambiar={(nuevo) => { setError(null); setP(nuevo); }} alFallar={setError} />

      {p.propuesta && p.estado !== "generando" && p.estado !== "nuevo" && (
        <Propuesta p={p} miniaturas={miniaturas} />
      )}

      <details className="tarjeta pedido-original">
        <summary>Pedido original{p.comentarios.length > 0 ? ` y ${p.comentarios.length} pedido(s) de cambios` : ""}</summary>
        <dl>
          <dt>Qué comunicar</dt><dd>{p.pedido.mensaje}</dd>
          <dt>Objetivo</dt><dd>{OBJETIVOS[p.pedido.objetivo]}</dd>
          {p.pedido.publico && (<><dt>Público</dt><dd>{p.pedido.publico}</dd></>)}
          {p.pedido.datos && (<><dt>Datos</dt><dd>{p.pedido.datos}</dd></>)}
          {p.comentarios.map((c, i) => (
            <div key={c.fecha}><dt>Cambio {i + 1} · {fecha(c.fecha)}</dt><dd>{c.texto}</dd></div>
          ))}
        </dl>
        {(p.uso.llamadas ?? 0) > 0 && (
          <p className="secundario pequeno">
            Claude: {p.uso.llamadas} llamada(s) en {p.uso.segundos ?? "?"} s · costo estimado{" "}
            <strong>US$ {(p.uso.costo_usd ?? 0).toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 3 })}</strong>
            {" "}({miles(p.uso.entrada)} tokens de entrada, {miles(p.uso.cache_leida)} desde caché, {miles(p.uso.salida)} de salida).
          </p>
        )}
      </details>
    </section>
  );
}

function Estados({ p, alCambiar, alFallar }: { p: PedidoVista; alCambiar: (p: PedidoVista) => void; alFallar: (e: string) => void }) {
  const [comentario, setComentario] = useState("");
  const [ocupado, setOcupado] = useState(false);

  async function hacer(accion: () => Promise<PedidoVista>) {
    setOcupado(true);
    try {
      alCambiar(await accion());
      setComentario("");
    } catch (e) {
      alFallar((e as Error).message);
    } finally {
      setOcupado(false);
    }
  }

  const cola = p.posicion_en_cola && p.posicion_en_cola > 0 ? ` Hay ${p.posicion_en_cola} trabajo(s) antes.` : "";
  const pedirCambios = (
    <form
      className="pedir-cambios"
      onSubmit={(e) => {
        e.preventDefault();
        void hacer(() => api.cambios(p.id, comentario));
      }}
    >
      <label htmlFor="comentario" className="etiqueta-campo">¿Qué querés cambiar?</label>
      <textarea
        id="comentario"
        rows={3}
        value={comentario}
        onChange={(e) => setComentario(e.target.value)}
        placeholder="Ej.: El gancho con la foto del robot en la cancha. En la escena 3 el dato correcto es «inicio 10 de marzo»."
      />
      <button type="submit" className="boton" disabled={ocupado || comentario.trim().length < 3}>Pedir cambios</button>
    </form>
  );

  switch (p.estado) {
    case "nuevo":
    case "generando":
      return (
        <Cargando
          titulo={p.estado === "nuevo" ? "En cola" : "Armando la propuesta y las previas"}
          detalle={`Elige el material, escribe los textos y arma un cuadro de cada escena. Suele tardar uno o dos minutos.${cola}`}
        />
      );
    case "renderizando":
      return <Cargando titulo="Renderizando el video" detalle={`Arma cada escena, la música y los formatos pedidos. Tarda unos minutos.${cola}`} />;
    case "error":
      return (
        <div className="tarjeta">
          <Aviso tipo="error" titulo="Algo salió mal">
            <p>{p.error?.split("\n")[0]}</p>
            {p.error?.includes("\n") && (
              <details className="detalle-tecnico">
                <summary>Detalle técnico</summary>
                <pre>{p.error.slice(p.error.indexOf("\n") + 1)}</pre>
              </details>
            )}
            {p.problemas.length > 0 && <ul>{p.problemas.map((x) => <li key={x}>{x}</li>)}</ul>}
          </Aviso>
          <div className="acciones">
            <button className="boton" disabled={ocupado} onClick={() => void hacer(() => api.reintentar(p.id))}>Reintentar</button>
          </div>
          {pedirCambios}
        </div>
      );
    case "previa_lista":
      return (
        <div className="tarjeta revision">
          <h2>Revisá la propuesta</h2>
          <p className="secundario">
            Mirá las previas de abajo: un cuadro por escena. Si está bien, aprobala y se renderiza el video. Si no, pedí cambios.
          </p>
          <Previas p={p} />
          <Avisos p={p} />
          <div className="acciones">
            <button className="boton boton-primario" disabled={ocupado} onClick={() => void hacer(() => api.aprobar(p.id))}>
              Aprobar y renderizar
            </button>
          </div>
          {pedirCambios}
        </div>
      );
    case "listo":
      return (
        <div className="tarjeta">
          <h2>Video listo</h2>
          <div className={`videos ${p.videos.length > 1 ? "dos" : ""}`}>
            {p.videos.map((v) => {
              const verif = p.verificacion.find((x) => x.archivo === v.nombre);
              return (
                <figure key={v.url} className={v.nombre.includes("9x16") ? "vertical" : "horizontal"}>
                  <video src={v.url} controls preload="metadata" />
                  <figcaption>
                    <a className="boton boton-primario" href={`${v.url}&descargar=1`} download={v.nombre}>Descargar {v.nombre.includes("9x16") ? "9:16" : "16:9"}</a>
                    {verif && (
                      <span className={verif.aprobado ? "control-ok" : "control-mal"}>
                        {verif.aprobado
                          ? "Control técnico aprobado"
                          : `Control técnico: ${((verif.detalle.errores as string[] | undefined) ?? ["con problemas"]).join(" ")}`}
                      </span>
                    )}
                  </figcaption>
                </figure>
              );
            })}
          </div>
          {p.carpeta_drive && (
            <p className="secundario">
              También se guardó en la carpeta de videos de Drive, en «{p.carpeta_drive}».
            </p>
          )}
          <Avisos p={p} />
          <Aviso tipo="info" titulo="Antes de publicar">
            La música es provisoria (generada, sin licencia de una biblioteca). Revisá también las autorizaciones de imagen y los datos a confirmar.
          </Aviso>
          {pedirCambios}
        </div>
      );
  }
}

function Previas({ p }: { p: PedidoVista }) {
  if (p.previas.length === 0) return null;
  return (
    <div className="previas">
      {p.previas.map((v) => (
        <figure key={v.url}>
          <figcaption>{v.nombre.includes("9x16") ? NOMBRE_FORMATO["9x16"] : NOMBRE_FORMATO["16x9"]}</figcaption>
          <a href={v.url} target="_blank" rel="noreferrer"><img src={v.url} alt={`Previa ${v.nombre}`} /></a>
        </figure>
      ))}
    </div>
  );
}

function Avisos({ p }: { p: PedidoVista }) {
  const datos = p.propuesta?.datos_a_confirmar ?? [];
  return (
    <>
      {datos.length > 0 && (
        <Aviso tipo="atencion" titulo="Datos a confirmar">
          <ul>{datos.map((d) => <li key={d}>{d}</li>)}</ul>
        </Aviso>
      )}
      {p.advertencias.length > 0 && (
        <Aviso tipo="atencion" titulo="Para revisar">
          <ul>{p.advertencias.map((d) => <li key={d}>{d}</li>)}</ul>
        </Aviso>
      )}
    </>
  );
}

function Propuesta({ p, miniaturas }: { p: PedidoVista; miniaturas: Map<string, string> }) {
  const prop = p.propuesta!;
  const [copiado, setCopiado] = useState(false);
  let t = 0;
  return (
    <div className="tarjeta">
      <h2>Guion</h2>
      <p className="idea">{prop.idea}</p>
      <div className="tabla-envoltorio">
        <table className="guion">
          <thead>
            <tr><th>#</th><th>Tiempo</th><th>Material</th><th>Texto en pantalla</th><th>Por qué</th></tr>
          </thead>
          <tbody>
            {prop.escenas.map((e, i) => {
              const desde = t;
              t += e.duracion;
              return (
                <tr key={i}>
                  <td>{i + 1}</td>
                  <td className="tiempo">{formatoTiempo(desde)}–{formatoTiempo(t)}</td>
                  <td><Material e={e} miniatura={e.archivo ? miniaturas.get(e.archivo) : undefined} /></td>
                  <td><Textos e={e} /></td>
                  <td className="secundario">
                    {e.por_que}
                    {prop.transicion_despues_de_escena === i + 1 && <span className="chip">Transición de marca después</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <h3>Texto para la publicación</h3>
      <div className="texto-publicacion">
        <p>{prop.texto_publicacion}</p>
        <button
          className="boton boton-chico"
          onClick={() => void navigator.clipboard.writeText(prop.texto_publicacion).then(() => setCopiado(true))}
        >
          {copiado ? "Copiado" : "Copiar"}
        </button>
      </div>
    </div>
  );
}

function Material({ e, miniatura }: { e: EscenaPropuesta; miniatura?: string }) {
  if (e.plantilla === "cierre") return <span className="chip">Cierre de marca</span>;
  if (!e.archivo) return <span className="chip">Placa {e.fondo === "blanco" ? "blanca" : "azul"}</span>;
  const nombre = e.archivo.split("/").at(-1);
  return (
    <div className="material">
      {miniatura ? <img src={miniatura} alt="" /> : <div className="sin-miniatura" />}
      <span>
        {e.plantilla === "placa" && <span className="chip">Placa</span>}
        {e.desde !== null && <span className="chip">Video desde {formatoTiempo(e.desde)}</span>}
        <span className="nombre-archivo" title={e.archivo}>{nombre}</span>
      </span>
    </div>
  );
}

function Textos({ e }: { e: EscenaPropuesta }) {
  return (
    <div className="textos">
      {e.etiqueta && <span className="t-etiqueta">{e.etiqueta}</span>}
      {e.titulo && <strong>{e.titulo}</strong>}
      {e.bajada && <span>{e.bajada}</span>}
      {e.mensaje && <strong>{e.mensaje}</strong>}
    </div>
  );
}

function miles(n?: number): string {
  return (n ?? 0).toLocaleString("es-AR");
}

function formatoTiempo(s: number): string {
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}${s % 1 ? ",5" : ""}`;
}
