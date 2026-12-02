/**
 * Prefija una ruta de asset público con el basePath de despliegue.
 *
 * Next aplica el basePath automáticamente solo a next/link, next/router y a
 * los assets que procesa webpack; las rutas absolutas que llegan al navegador
 * tal cual (props de iconos, mask-image inline) hay que construirlas a mano.
 *
 * NEXT_PUBLIC_BASE_PATH se inyecta en el build (Docker: /mivia; local: vacío).
 */
export function asset(path: string): string {
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  // Solo las rutas raíz (/...) llevan prefijo; URLs absolutas (https://...,
  // data:...) y rutas ya prefijadas se devuelven tal cual.
  return base && path.startsWith("/") && !path.startsWith(`${base}/`)
    ? `${base}${path}`
    : path;
}
