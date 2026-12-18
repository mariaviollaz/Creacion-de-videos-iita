// Lee los parámetros de la URL y prepara la plantilla para renderizar.
//   ?formato=16x9|9x16|1x1   &dur=segundos   &salida=0|1   &<param>=texto
// Cada elemento con data-param="nombre" recibe el texto del parámetro "nombre".
// Si el parámetro viene vacío, el elemento se oculta (data-opcional) o
// conserva su texto por defecto.
(function () {
  const q = new URLSearchParams(location.search);
  const formato = q.get("formato") || "16x9";
  const dur = parseFloat(q.get("dur") || document.body.dataset.dur || "4");
  document.body.classList.add("f-" + formato);
  document.body.style.setProperty("--dur", String(dur));
  if (q.get("salida") === "0") document.body.classList.add("sin-salida");
  if (q.get("fondo")) document.body.dataset.fondo = q.get("fondo");

  document.querySelectorAll("[data-param]").forEach((el) => {
    const v = q.get(el.dataset.param);
    if (v !== null && v !== "") {
      el.textContent = v;
    } else if (v === "" || ("opcional" in el.dataset && v === null)) {
      if ("opcional" in el.dataset) el.remove();
    }
  });

  const imgs = [...document.images].map((im) =>
    im.complete ? Promise.resolve() : new Promise((r) => { im.onload = im.onerror = r; })
  );
  window.__listo = Promise.all([document.fonts.ready, ...imgs]).then(() => {
    document.getAnimations().forEach((a) => { a.pause(); a.currentTime = 0; });
    return { formato, dur };
  });

  // El renderizador llama a esta función para fijar el tiempo de cada cuadro.
  window.__irA = (segundos) => {
    document.getAnimations().forEach((a) => { a.currentTime = segundos * 1000; });
  };
})();
