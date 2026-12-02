import type { NextConfig } from "next";
import path from "node:path";

// Subruta bajo la que se sirve la app en producción (p. ej. /mivia detrás de
// Nginx). Vacío o ausente = raíz (desarrollo local). Se define en el build.
const basePath = process.env.NEXT_BASE_PATH || "";

const nextConfig: NextConfig = {
  // Subruta pública (Next la aplica a rutas, links y assets /_next/*).
  ...(basePath ? { basePath } : {}),

  // Fija la raíz del workspace para silenciar el aviso de lockfiles múltiples
  // (existe package-lock.json tanto en la raíz del repo como en este directorio).
  outputFileTracingRoot: path.join(__dirname, "../.."),

  async rewrites() {
    const isDev = process.env.NODE_ENV === "development";

    const apiBase = isDev
      ? process.env.LOCALAPI || "http://127.0.0.1:8000"
      : process.env.HTTPAPI || "http://andreseduardo.ddns.net:8000";

    return [
      {
        source: "/api/:path*",
        destination: `${apiBase}/:path*`,
      },
    ];
  },
};

export default nextConfig;
