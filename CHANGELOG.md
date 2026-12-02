# 📝 Changelog — MIVIA

Todos los cambios notables de este proyecto se documentan en este archivo.

El formato está basado en [Keep a Changelog](https://keepachangelog.com/es/1.1.0/),
y este proyecto adhiere a [Semantic Versioning](https://semver.org/lang/es/).

---

## [Unreleased]

### Added

- Documentación base completa: `README.md` (antes vacío), `ARQUITECTURE.md`, `CONTRIBUTING.md`, `CHANGELOG.md` y `LICENSE` (MIT).
- Reescritura de `deployment/frontend/README.md` (antes era el README por defecto de create-next-app).
- Archivo `.env` con placeholder para `GITHUB_TOKEN` (ignorado por git) y plantilla `.env.example`.
- Instrucciones persistentes del agente (`AGENTS.md`, `.agents/`).
- **Despliegue con Docker**: `deployment/backend/Dockerfile` (FastAPI + PyTorch CPU), `deployment/frontend/Dockerfile` (Next.js en 3 etapas), `docker-compose.yml` (backend en :8000 + frontend en :3000 con healthcheck y rewrites internos) y `.dockerignore` (excluye datos pesados, `.venv`, `node_modules` y `.env`).

### Fixed

- `deployment/backend/requirements.txt`: typo `uvicorn[standard]==0.30.6y` → `0.30.6` (rompía la instalación del backend).
- `deployment/backend/app/models/model_loader.py`: reemplazados emojis (✅ ⚠️ 🏗️) por etiquetas ASCII (`[OK]`, `[AVISO]`, `[CARGA]`) en 4 `print` — crasheaban con `UnicodeEncodeError` en consolas cp1252 de Windows.
- `deployment/backend/app/services/prediction_service.py`: mismo fix para el `print` de error (`[ERROR]`).
- `deployment/backend/app/routes/github_commits.py`: compatible con PyGithub 2.x — `commit.files` devuelve un `PaginatedList` sin `len()`; nuevo helper `_count_files()` aplicado en `/github/commits` y `/github/commits/{hash}`.
- `deployment/frontend/next.config.ts`: warning de Next.js por dos `package-lock.json` (raíz y frontend) resuelto con `outputFileTracingRoot` apuntando a la raíz del repo.

### Changed

- `AGENTS.md`: variable de entorno frontend corregida a `NEXT_PUBLIC_LOCALAPI` (antes decía `NEXT_PUBLIC_API_URL`, que no existe en el código).
- `deployment/backend/requirements.txt`: añadidas las dependencias de runtime que faltaban (`python-dotenv`, `numpy`, `pandas`, `soundfile`, `librosa`, `tqdm`, `PyGithub`) — en local funcionaban porque las instalaba el `pyproject.toml`, pero cualquier entorno limpio (Docker) crasheaba al importar.
- `deployment/frontend/services/api.ts`: `NEXT_PUBLIC_API_URL` tiene prioridad si está definida (usado por Docker para apuntar al proxy `/api` del propio origen); en desarrollo sigue usando `NEXT_PUBLIC_LOCALAPI`.

---

## [0.1.0] — 2026-11-25

### Added

- Configuración `.env` para la API de GitHub (token y detalles del repositorio).
- Scripts de gestión de dependencias (`update_dependencies.ps1`, `update_dependencies.sh`).

### Changed

- Versión de Python actualizada en notebooks y archivos de configuración.
- Mejoras de estilo en el Dashboard: nuevo icono SVG, títulos y subtítulos claros, parámetro `aprox` en `DashboardCard`.

### Fixed

- Errores en los notebooks de evaluación (conteos de ejecución y rutas de modelos).

---

## [0.0.9] — 2026-06-17

### Changed

- Incorporación general de cambios pendientes (dashboard, estilos y EDA).

---

## [0.0.8] — 2026-05-29

### Added

- Métricas por clase en el dataset.
- EDA acústico ejecutado y refactorizado.
- Gráficos adicionales y ajustes de fuentes.

### Changed

- Últimos ajustes de estilo ("Cambios Ultimo Min").

---

## [0.0.7] — 2026-05-28

### Added

- Formato del historial de predicciones.
- Botón de play para reproducir audios predichos.
- Card "Rendimiento del sistema" en la wiki.
- Formato de audio con fondo oscuro y letra clara.

---

## [0.0.6] — 2026-05-27

### Added

- Frase descriptiva de arquitectura del modelo en la wiki.
- Explicación de distribución por formato de audio.
- Componente de historial de git.

### Changed

- Refactor del dashboard de despliegue.
- Mejoras de dark mode y paleta de colores (claro/oscuro).
- Fix de conflictos con `dashboard_cache`.

---

## [0.0.5] — 2026-05-26

### Added

- Campos `f1_macro` y `f1_weighted` en `dashboard_cache.json`.
- Referencias bibliográficas.

### Changed

- Actualización del archivo de métricas.
- Color de texto en `HomeContent`.

---

## [0.0.4] — 2026-05-25

### Added

- Componente de agradecimientos e historial de git en el frontend.
- EDA de AudioSet y enumeración de sus segmentos.
- Formato de los notebooks de inferencia (`05.x`).

### Changed

- `dashboard_routes` actualizado.
- Formato de notebooks de evaluación e inferencia.
- Eliminación de warnings y limpieza de formato en notebooks de EDA.

### Removed

- Notebook EDA de Siren Sounds.

---

## [0.0.3] — 2026-05-24

### Added

- Wallpaper y logo de MIVIA.
- Sidebar rediseñado.

### Changed

- Formato de los notebooks `02.3`, `05.1`.
- Enlace de evaluación "Híbrida" con terminología en inglés.
- Refactor de estructura de código para legibilidad.
- Cambios nocturnos de estilo generales.

---

## [0.0.2] — 2026-05-08

### Added

- Notebooks de construcción del dataset (`00.x`) y EDA inicial.
- Scripts de preprocesamiento y configuración de paths (`src/utils/config.py`).
- Procesamiento de ESC-50 y AudioSet con sus CSV.

### Changed

- Refactor de la estructura del proyecto.

---

## [0.0.1] — 2026-05-01

### Added

- Estructura inicial de carpetas, scripts y documentación.
- Configuración de dependencias (`pyproject.toml`, `requirements.txt`, `venv_instructions.txt`).
- Notebooks de preparación de datos.
- Script de procesamiento de datasets de audio a CSV.
- Metadatos de UrbanSound8K y primer notebook de EDA.
- Documentación del planteamiento del problema.

---

## [0.0.0] — 2026-04-30

### Added

- Inicio del repositorio.
- Documentación de arquitectura y estructura de carpetas iniciales.

---

[Unreleased]: https://github.com/triopeligro/proyecto4geeks/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/triopeligro/proyecto4geeks/compare/v0.0.9...v0.1.0
[0.0.9]: https://github.com/triopeligro/proyecto4geeks/compare/v0.0.8...v0.0.9
[0.0.8]: https://github.com/triopeligro/proyecto4geeks/compare/v0.0.7...v0.0.8
[0.0.7]: https://github.com/triopeligro/proyecto4geeks/compare/v0.0.6...v0.0.7
[0.0.6]: https://github.com/triopeligro/proyecto4geeks/compare/v0.0.5...v0.0.6
[0.0.5]: https://github.com/triopeligro/proyecto4geeks/compare/v0.0.4...v0.0.5
[0.0.4]: https://github.com/triopeligro/proyecto4geeks/compare/v0.0.3...v0.0.4
[0.0.3]: https://github.com/triopeligro/proyecto4geeks/compare/v0.0.2...v0.0.3
[0.0.2]: https://github.com/triopeligro/proyecto4geeks/compare/v0.0.1...v0.0.2
[0.0.1]: https://github.com/triopeligro/proyecto4geeks/compare/v0.0.0...v0.0.1
[0.0.0]: https://github.com/triopeligro/proyecto4geeks/releases/tag/v0.0.0
