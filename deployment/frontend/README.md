# 🎛️ MIVIA — Frontend (Next.js)

Dashboard interactivo del proyecto **MIVIA** (Monitoreo Inteligente de Vigilancia con Inteligencia Artificial). Permite subir audios, ver predicciones del pipeline híbrido, explorar el dataset y consultar métricas de entrenamiento.

Parte de la solución de despliegue junto al backend FastAPI. Ver [`deployment/README.md`](../README.md) para la guía completa.

---

## 🛠️ Stack

| Tecnología | Uso |
|---|---|
| Next.js 15 (App Router) | Framework, rewrites a la API |
| React 19 | UI |
| TypeScript 5 | Tipado estricto |
| Tailwind CSS 4 + CSS Modules | Estilos (dark mode por defecto) |
| Recharts | Gráficos (barras, líneas, radar) |
| Framer Motion | Animaciones |
| Lucide React | Iconos |
| axios / fetch | Cliente HTTP |

**Tipografías:** Century Gothic (principal) y Forte (títulos), cargadas vía `next/font/local` desde `app/fonts/`.

---

## 🚀 Inicio rápido

```powershell
cd deployment/frontend
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

> **Requisito:** el backend debe estar corriendo en `http://127.0.0.1:8000` (ver [`deployment/README.md`](../README.md)).

### Scripts disponibles

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm run start` | Sirve el build de producción |
| `npm run lint` | ESLint |

---

## ⚙️ Configuración de la API

La conexión con el backend se resuelve en **dos capas**:

### 1. `services/api.ts` (cliente del navegador)

Selección automática según entorno:

| Entorno | Valor |
|---|---|
| Desarrollo (`npm run dev`) | `NEXT_PUBLIC_LOCALAPI` o `http://127.0.0.1:8000` |
| Producción (HTTP) | `http://andreseduardo.ddns.net/api` |
| Producción (HTTPS) | `https://andreseduardo.ddns.net/api` |

### 2. `next.config.ts` (rewrites del servidor)

Rediribe `/api/:path*` al backend:

- **Dev:** `LOCALAPI` o `http://127.0.0.1:8000`
- **Prod:** `HTTPAPI` o `http://andreseduardo.ddns.net:8000`

### Variables de entorno (opcionales)

Crea un archivo `.env.local` si quieres sobrescribir los defaults:

```env
# Backend en desarrollo
NEXT_PUBLIC_LOCALAPI=http://127.0.0.1:8000
LOCALAPI=http://127.0.0.1:8000

# Backend en producción
HTTPAPI=http://andreseduardo.ddns.net:8000
```

> Los valores de producción están hardcodeados como fallback en `services/api.ts` y `next.config.ts`; si despliegues en otro dominio, ajústalos ahí.

### Versiones de modelo

`services/api.ts` define por defecto las versiones enviadas a `/predict`:

```ts
const versionBinary = 4      // modelo binario (alertable / no alertable)
const versionMultiClass = 6  // modelo multiclase
```

---

## 📁 Estructura

```text
frontend/
├── app/
│   ├── page.tsx                 # Página única (SPA con secciones)
│   ├── layout.tsx               # Layout raíz, metadata, fuentes locales
│   ├── globals.css              # Estilos globales + Tailwind
│   └── fonts/                   # Century Gothic y Forte (.ttf)
├── components/
│   ├── sidebar/Sidebar.tsx      # Navegación lateral
│   ├── HomeContent/             # Contenedor de secciones
│   ├── Dashboard/               # Estadísticas generales
│   ├── Predict/                 # Subida y resultado de predicción
│   ├── EdaSelector/             # Selector de gráficos EDA
│   ├── EDAChart.tsx             # Gráficos de barras interactivos
│   ├── ModelMetrics.tsx         # Métricas (gráfico de radar)
│   ├── TrainingHistoryCharts/   # Curvas de entrenamiento
│   ├── AudioTable.tsx           # Historial de predicciones
│   ├── GitSection/              # Visor de commits
│   ├── MobileView.tsx           # Simulación de vista móvil
│   ├── WikiSection.tsx          # Wiki del proyecto
│   ├── Wallpaper/               # Fondo/identidad visual
│   └── ...                      # DashboardCard, DistributionChart, etc.
├── hooks/
│   ├── useDashboardData.ts      # Carga /dashboard/stats + /dashboard/eda
│   ├── useAudioPrediction.ts    # Subida y predicción de audios
│   └── useMobileVisibility.ts   # Visibilidad del panel móvil
├── services/
│   ├── api.ts                   # Cliente API (endpoints + tipos)
│   ├── colors.ts                # Paleta de colores
│   ├── wallpaper.service.ts     # Lógica de fondo
│   └── movil_window_service.ts  # Servicio de ventana móvil
├── types/index.ts               # Tipos compartidos (PredictionResponse, EDAData, ...)
├── styles/globals.css           # Estilos adicionales
├── public/
│   ├── assets/wallpaper.png     # Fondo
│   └── assets/icons/SVG/        # Iconos de secciones (mivialogo, dashboard, ...)
├── next.config.ts               # Rewrites /api → backend
├── tailwind/postcss config
└── package.json
```

---

## 🧭 Secciones del dashboard

El sidebar (`components/sidebar/Sidebar.tsx`) navega entre:

| ID | Sección | Contenido |
|---|---|---|
| `dashboard` | Dashboard | Totales, accuracy, distribución alertable/no alertable |
| `predict` | Predicción | Subida de audio (drag & drop), resultado top-K + historial |
| `eda` | Dataset | Gráficos EDA: clases, fuentes, formatos, duración, sample rate |
| `metrics` | Métricas | Accuracy/F1, reporte por clase, curvas de entrenamiento |
| `wiki` | Wiki | Subsecciones: |
| ├ `wiki` | · Acerca de | Descripción del proyecto |
| ├ `edas` | · EDAs | Exploración por fuente de datos |
| ├ `preprocesado-y-modelado` | · Evaluación de modelos | Pipeline y resultados |
| └ `agradecimientos_referecias` | · Agradecimientos y referencias | Créditos y papers |
| `showMovil` | Mostrar Móvil | Alterna la simulación de vista móvil |

**Tipos de gráfico** (`ActiveChart`): `alertable`, `no_alertable`, `source`, `format`, `duration`, `sample_rate`, `class_metrics`.

---

## 🔌 Endpoints consumidos

Definidos en `services/api.ts`:

| Función | Endpoint | Descripción |
|---|---|---|
| `predictAudio()` | `POST /predict?version_bin=&version_specific=` | Sube audio, devuelve predicción híbrida |
| `getStats()` | `GET /dashboard/stats` | Estadísticas del dataset |
| `getEDA()` | `GET /dashboard/eda` | Distribuciones del EDA |
| `getTrainingHistory()` | `GET /training/history?target_type=&version=` | Curvas de entrenamiento |
| `getGithubCommits()` | `GET /github/commits?limit=` | Commits para el visor git |

### Respuesta de predicción (`PredictionResponse`)

```ts
{
  filename: string;
  is_alertable: boolean;
  binary_label: "alertable" | "no_alertable";
  binary_confidence: number;
  binary_top_k: { label: string; confidence: number }[];
  prediction: string;      // clase final (10 alertables / 11 no alertables)
  confidence: number;
  top_k: { label: string; confidence: number }[];
}
```

---

## 🎨 Estilos

- **Dark mode activo** por defecto (`<body className="... dark">` en `layout.tsx`).
- Tailwind CSS 4 vía `@tailwindcss/postcss`.
- CSS Modules por componente (`*.module.css`) para estilos específicos.
- Paleta centralizada en `services/colors.ts`.
- Assets en `public/assets/` (wallpaper, iconos SVG por sección).

---

## 📱 Responsive

- `useMobileVisibility` detecta el viewport y alterna entre `GitCommitViewer` (escritorio) y `MobileView` (móvil), que simula la app en un teléfono.
- El sidebar colapsa en pantallas pequeñas.

---

## 🔗 Relación con el backend

```text
Browser ──► services/api.ts ──► http://127.0.0.1:8000 (dev)
        └─► next.config rewrite /api ──► backend (prod: andreseduardo.ddns.net:8000)
                                            │
                                            ▼
                                   FastAPI + modelos HybridCNN
```

Para desarrollar en local siempre arranca **primero el backend** y luego el frontend.
