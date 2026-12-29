// Pantalla para entrar con la cuenta de Google del equipo.

const MOTIVOS: Record<string, { clase: string; texto: string }> = {
  denegado: {
    clase: "aviso-error",
    texto:
      "Esa cuenta de Google no tiene acceso al estudio. Probá con la cuenta del equipo, o pedile a quien administra la app que agregue tu correo.",
  },
  cancelado: { clase: "aviso-info", texto: "No se completó el ingreso con Google. Podés volver a intentarlo." },
  vencido: { clase: "aviso-atencion", texto: "El ingreso tardó demasiado o se abrió en otra ventana. Volvé a intentarlo." },
  error: { clase: "aviso-error", texto: "No se pudo confirmar la cuenta con Google. Probá de nuevo en unos minutos." },
};

export function Ingreso({ motivo }: { motivo: string | null }) {
  const aviso = motivo ? MOTIVOS[motivo] : undefined;
  return (
    <main className="ingreso">
      <div className="tarjeta ingreso-tarjeta">
        <img src="/marca/logo/iita-logo-color.png" alt="IITA" height={56} />
        <h1>Estudio de video</h1>
        <p>Entrá con tu cuenta de Google del equipo para pedir y revisar videos.</p>
        {aviso && <div className={`aviso ${aviso.clase}`}>{aviso.texto}</div>}
        <a className="boton boton-primario" href="/api/sesion/entrar">Entrar con Google</a>
      </div>
      <div className="franja" aria-hidden="true"><span /><span /><span /><span /></div>
    </main>
  );
}
