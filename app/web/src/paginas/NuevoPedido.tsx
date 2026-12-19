import { useEffect, useState, type FormEvent } from "react";
import { OBJETIVOS, PedidoEntrada } from "../../../compartido/esquemas.ts";
import { api } from "../api.ts";
import { Aviso } from "../componentes.tsx";

type Objetivo = keyof typeof OBJETIVOS;

export function NuevoPedido() {
  const [mensaje, setMensaje] = useState("");
  const [objetivo, setObjetivo] = useState<Objetivo>("inscripciones");
  const [publico, setPublico] = useState("");
  const [datos, setDatos] = useState("");
  const [formatos, setFormatos] = useState<("9x16" | "16x9")[]>(["9x16"]);
  const [duracion, setDuracion] = useState<15 | 30 | 45>(30);
  const [eventos, setEventos] = useState<string[]>([]);
  const [disponibles, setDisponibles] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    api.biblioteca().then((b) => setDisponibles(b.eventos), () => {});
  }, []);

  const alternar = <T,>(lista: T[], valor: T) => (lista.includes(valor) ? lista.filter((x) => x !== valor) : [...lista, valor]);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    // Se valida con el mismo esquema que usa el servidor.
    const r = PedidoEntrada.safeParse({ mensaje, objetivo, publico, datos, formatos, duracion, eventos });
    if (!r.success) {
      setError(r.error.issues.map((i) => i.message).join(" "));
      return;
    }
    setEnviando(true);
    setError(null);
    try {
      const p = await api.crear(r.data);
      location.hash = `#/pedidos/${p.id}`;
    } catch (err) {
      setError((err as Error).message);
      setEnviando(false);
    }
  }

  return (
    <section className="angosto">
      <div className="titulo-pagina">
        <h1>Nuevo video</h1>
        <p className="secundario">Completá lo que sepas. Después vas a ver una propuesta y podés pedir cambios antes de renderizar.</p>
      </div>
      <form onSubmit={enviar} className="formulario tarjeta">
        <label className="campo">
          <span className="etiqueta-campo">¿Qué querés comunicar?</span>
          <textarea
            value={mensaje}
            onChange={(e) => setMensaje(e.target.value)}
            rows={4}
            required
            placeholder="Ej.: Abrimos inscripciones para el curso de robótica de marzo. Mostrar a estudiantes armando robots."
          />
        </label>

        <fieldset className="campo">
          <legend className="etiqueta-campo">Objetivo</legend>
          <div className="opciones">
            {(Object.keys(OBJETIVOS) as Objetivo[]).map((o) => (
              <label key={o} className={`opcion ${objetivo === o ? "elegida" : ""}`}>
                <input type="radio" name="objetivo" checked={objetivo === o} onChange={() => setObjetivo(o)} />
                {OBJETIVOS[o]}
              </label>
            ))}
          </div>
        </fieldset>

        <label className="campo">
          <span className="etiqueta-campo">¿A quién está dirigido? <em>(opcional)</em></span>
          <input value={publico} onChange={(e) => setPublico(e.target.value)} placeholder="Ej.: adolescentes de 13 a 17 años y sus familias" />
        </label>

        <label className="campo">
          <span className="etiqueta-campo">Datos exactos que tienen que aparecer <em>(opcional)</em></span>
          <textarea
            value={datos}
            onChange={(e) => setDatos(e.target.value)}
            rows={3}
            placeholder="Fechas, horarios, cupos, requisitos, nombres y cargos, tal cual tienen que salir."
          />
          <span className="ayuda">La app no inventa datos: lo que no esté acá ni en los datos del instituto no aparece en el video.</span>
        </label>

        <div className="fila-campos">
          <fieldset className="campo">
            <legend className="etiqueta-campo">Formatos</legend>
            <div className="opciones">
              {([["9x16", "Vertical 9:16 · Reels"], ["16x9", "Horizontal 16:9 · YouTube y web"]] as const).map(([f, nombre]) => (
                <label key={f} className={`opcion ${formatos.includes(f) ? "elegida" : ""}`}>
                  <input type="checkbox" checked={formatos.includes(f)} onChange={() => setFormatos(alternar(formatos, f))} />
                  {nombre}
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset className="campo">
            <legend className="etiqueta-campo">Duración</legend>
            <div className="opciones">
              {([15, 30, 45] as const).map((d) => (
                <label key={d} className={`opcion ${duracion === d ? "elegida" : ""}`}>
                  <input type="radio" name="duracion" checked={duracion === d} onChange={() => setDuracion(d)} />
                  {d} s
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        {disponibles.length > 0 && (
          <fieldset className="campo">
            <legend className="etiqueta-campo">Material <em>(si no elegís, usa toda la biblioteca)</em></legend>
            <div className="opciones">
              {disponibles.map((ev) => (
                <label key={ev} className={`opcion ${eventos.includes(ev) ? "elegida" : ""}`}>
                  <input type="checkbox" checked={eventos.includes(ev)} onChange={() => setEventos(alternar(eventos, ev))} />
                  {nombreEvento(ev)}
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {error && <Aviso tipo="error">{error}</Aviso>}
        <div className="acciones">
          <button type="submit" className="boton boton-primario" disabled={enviando}>
            {enviando ? "Enviando…" : "Armar propuesta"}
          </button>
        </div>
      </form>
    </section>
  );
}

export function nombreEvento(ev: string): string {
  const m = ev.match(/^(\d{4})-(\d{2})_(.*)$/);
  if (!m) return ev;
  const meses = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  return `${m[3]!.replaceAll("-", " ")} (${meses[Number(m[2]) - 1]} ${m[1]})`;
}
