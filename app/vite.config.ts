// Interfaz web: en desarrollo, Vite sirve la interfaz en :5173 y le pasa /api y /marca al
// servidor (:3001). Para producción, `npm run build` la compila en web/dist y la sirve el servidor.
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const servidor = `http://127.0.0.1:${process.env.PUERTO ?? 3001}`;

export default defineConfig({
  root: fileURLToPath(new URL("./web", import.meta.url)),
  plugins: [react()],
  server: { port: 5173, proxy: { "/api": servidor, "/marca": servidor } },
  build: { outDir: "dist", emptyOutDir: true },
});
