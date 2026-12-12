import express from "express";
import path from "path";
import { createProxyMiddleware } from "http-proxy-middleware";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const FASTAPI_URL = process.env.FASTAPI_URL || "http://localhost:8000";

async function startServer() {
  const app = express();

  // Proxy all /api/* calls to the real FastAPI backend.
  // Browser sees same-origin requests, no CORS dance.
  app.use(
    "/api",
    createProxyMiddleware({
      target: FASTAPI_URL,
      changeOrigin: true,
      ws: true,
      // Express strips the mount path before the proxy sees it on normal HTTP
      // requests, so we restore it. But WebSocket upgrades bypass Express's
      // router entirely (handled on the raw `upgrade` event), arriving here
      // with the /api prefix still intact — prepending again doubled it to
      // /api/api/... and FastAPI rejected the connection with 403.
      pathRewrite: (path) => (path.startsWith("/api") ? path : `/api${path}`),
      logger: console,
    })
  );

  // Vite middleware for development (or static dist for prod)
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[SYSTEM] YOMU frontend → http://localhost:${PORT}`);
    console.log(`[SYSTEM] /api/* proxied to ${FASTAPI_URL}`);
  });
}

startServer();
