#!/usr/bin/env node
// Renderiza una plantilla HTML de /plantillas a video (MP4 o MOV con transparencia) o a imagen.
//
// Uso:
//   node herramientas/render_plantilla.cjs plantillas/placa.html --out salida.mp4 \
//        [--formato 16x9|9x16|1x1] [--dur 4.5] [--fps 30] [--alpha] [--still 2.0] \
//        [titulo="Inscripciones 2027"] [bajada="..."] [fondo=blanco] ...
//
//   --alpha        exporta MOV ProRes 4444 con canal alfa (zócalos, transiciones).
//   --still T      en lugar de video, guarda un PNG del instante T (segundos).
//
// Requiere: Node 18+, FFmpeg en el PATH y Playwright con Chromium
//   (npm i -D playwright && npx playwright install chromium).

const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const { chromium } = require("playwright");

const RAIZ = path.resolve(__dirname, "..");
const TIPOS = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".svg": "image/svg+xml", ".ttf": "font/ttf", ".woff2": "font/woff2", ".json": "application/json" };
const TAMANOS = { "16x9": [1920, 1080], "9x16": [1080, 1920], "1x1": [1080, 1080] };

function leerArgs(argv) {
  const o = { formato: "16x9", fps: 30, alpha: false, params: {} };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--out") o.out = argv[++i];
    else if (a === "--formato") o.formato = argv[++i];
    else if (a === "--dur") o.dur = parseFloat(argv[++i]);
    else if (a === "--fps") o.fps = parseInt(argv[++i], 10);
    else if (a === "--alpha") o.alpha = true;
    else if (a === "--still") o.still = parseFloat(argv[++i]);
    else if (a.includes("=") && !a.startsWith("--")) { const k = a.slice(0, a.indexOf("=")); o.params[k] = a.slice(k.length + 1); }
    else if (!o.plantilla) o.plantilla = a;
    else throw new Error("Argumento no reconocido: " + a);
  }
  if (!o.plantilla || !o.out) throw new Error("Faltan la plantilla o --out. Ver el encabezado del script.");
  if (!TAMANOS[o.formato]) throw new Error("Formato no válido: " + o.formato);
  return o;
}

// Archivos fuera del repositorio que se pasan como parámetro (por ejemplo imagen=/ruta/foto.jpg).
// Solo se sirven los que figuran acá.
const EXTERNOS = new Map();
function publicarSiEsArchivo(valor) {
  const abs = path.resolve(valor);
  if (!valor || !fs.existsSync(abs) || !fs.statSync(abs).isFile()) return valor;
  const id = String(EXTERNOS.size) + path.extname(abs);
  EXTERNOS.set(id, abs);
  return "/__archivo/" + id;
}

function servir() {
  const srv = http.createServer((req, res) => {
    const ruta = decodeURIComponent(new URL(req.url, "http://x").pathname);
    const p = ruta.startsWith("/__archivo/")
      ? EXTERNOS.get(ruta.slice("/__archivo/".length)) || ""
      : path.normalize(path.join(RAIZ, ruta));
    const permitido = ruta.startsWith("/__archivo/") ? p !== "" : p.startsWith(RAIZ);
    if (!permitido || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "Content-Type": TIPOS[path.extname(p).toLowerCase()] || "application/octet-stream" });
    fs.createReadStream(p).pipe(res);
  });
  return new Promise((r) => srv.listen(0, "127.0.0.1", () => r(srv)));
}

async function main() {
  const o = leerArgs(process.argv.slice(2));
  const [w, h] = TAMANOS[o.formato];
  const srv = await servir();
  const rel = path.relative(RAIZ, path.resolve(o.plantilla)).split(path.sep).join("/");
  for (const k of Object.keys(o.params)) o.params[k] = publicarSiEsArchivo(o.params[k]);
  const q = new URLSearchParams({ formato: o.formato, ...o.params });
  if (o.dur) q.set("dur", String(o.dur));
  const url = `http://127.0.0.1:${srv.address().port}/${rel}?${q}`;

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const errores = [];
  page.on("pageerror", (e) => errores.push(e.message));
  page.on("requestfailed", (r) => errores.push("No cargó: " + r.url()));
  await page.goto(url);
  const info = await page.evaluate(() => window.__listo);
  const dur = o.dur || info.dur;
  if (errores.length) console.warn("Avisos de la plantilla:\n  " + errores.join("\n  "));

  if (o.still !== undefined) {
    await page.evaluate((t) => window.__irA(t), o.still);
    fs.mkdirSync(path.dirname(path.resolve(o.out)), { recursive: true });
    fs.writeFileSync(o.out, await page.screenshot({ type: "png", omitBackground: o.alpha }));
    console.log(`${o.out}  (${w}x${h}, t=${o.still}s)`);
  } else {
    const n = Math.round(dur * o.fps);
    const salida = o.alpha
      ? ["-c:v", "prores_ks", "-profile:v", "4444", "-pix_fmt", "yuva444p10le", "-vendor", "apl0"]
      : ["-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", "-movflags", "+faststart"];
    fs.mkdirSync(path.dirname(path.resolve(o.out)), { recursive: true });
    const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(o.fps),
      "-c:v", "png", "-i", "-", ...salida, "-r", String(o.fps), o.out], { stdio: ["pipe", "inherit", "inherit"] });
    for (let i = 0; i < n; i++) {
      await page.evaluate((t) => window.__irA(t), i / o.fps);
      const png = await page.screenshot({ type: "png", omitBackground: o.alpha });
      if (!ff.stdin.write(png)) await new Promise((r) => ff.stdin.once("drain", r));
    }
    ff.stdin.end();
    const code = await new Promise((r) => ff.on("close", r));
    if (code !== 0) throw new Error("FFmpeg terminó con código " + code);
    console.log(`${o.out}  (${w}x${h}, ${dur}s, ${o.fps} fps, ${n} cuadros${o.alpha ? ", con alfa" : ""})`);
  }
  await browser.close();
  srv.close();
}

main().catch((e) => { console.error(e.message || e); process.exit(1); });
