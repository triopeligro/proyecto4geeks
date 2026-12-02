# 🛰️ Arquitectura — MIVIA (Monitoreo Inteligente de Vigilancia con Inteligencia Artificial)

## 1. Descripción general

MIVIA es un sistema de detección de sonidos con Machine Learning. Procesa audios de entrada y los clasifica en dos etapas:

1. **Etapa binaria:** determina si el audio es **Alertable** o **No Alertable**.
2. **Etapa multiclase:** según el resultado, clasifica en 10 clases alertables (disparos, sirenas, peleas, accidentes, etc.) o 11 clases no alertables (ruido cotidiano/ambiental).

El sistema sigue una arquitectura modular con separación clara entre:

- Procesamiento de datos
- Ingeniería de features (espectrogramas)
- Entrenamiento e inferencia de modelos
- Despliegue (web app aislada del ML core)

---

## 2. Arquitectura de alto nivel

```text
┌─────────────────────────────────────────────────────────────┐
│                     FUENTES DE DATOS                         │
│  (AudioSet, ESC-50, FSD50K, UrbanSound8K, YouTube, etc.)    │
└──────────────────────────┬──────────────────────────────────┘
                           │  src/data/download.py
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                    CAPA DE INGESTA                           │
│              (descarga + segmentación + cortes)              │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                  CAPA DE PREPROCESAMIENTO                    │
│   (remuestreo 16 kHz, normalización pico 0.99, 3 s,         │
│    monaural, augmentation) — src/data/preprocess.py         │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│               INGENIERÍA DE FEATURES (Mel/MFCC)              │
│        (espectrograma Mel 128 · MFCC 13 · waveform)         │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                    MODELOS HYBRIDCNN                         │
│   (v1–v6 · fusión mel_only / mfcc_only / mel_mfcc /         │
│    mel_waveform · binario y multiclase)                      │
└──────────────────────────┬──────────────────────────────────┘
                           │
              ┌────────────┴────────────┐
              ▼                         ▼
┌──────────────────────┐   ┌──────────────────────────────┐
│   ENTRENAMIENTO      │   │   INFERENCIA HÍBRIDA         │
│  (trainV1 … trainV6) │   │  Etapa 1 → Etapa 2 (2 vías)  │
│  checkpoints/history │   │  prediction_service.py       │
└──────────┬───────────┘   └──────────────┬───────────────┘
           │                              │
           ▼                              ▼
┌──────────────────────┐   ┌──────────────────────────────┐
│   EVALUACIÓN         │   │   API FastAPI                │
│ (evaluate_model.py,  │   │   /predict, /dashboard/*,    │
│  notebooks 04.x)     │   │   /training/history          │
└──────────────────────┘   └──────────────┬───────────────┘
                                          │
                                          ▼
                           ┌──────────────────────────────┐
                           │   FRONTEND NEXT.JS           │
                           │   (dashboard, upload, EDA,   │
                           │    métricas, wiki)           │
                           └──────────────────────────────┘
```

---

## 3. Capa de datos

### Fuentes

- AudioSet, ESC-50, FSD50K, UrbanSound8K, RAVDESS, VOICe
- Recolectados por YouTube (explosions, fire, car crash, gunshot, crying)
- Datasets complementarios (emergency sound, accident/crime detection, edge-collected gunshot)

### Estrategia de almacenamiento

- `data/raw/` → datos fuente inmutable (CSVs de metadatos, dataset final)
- `data/interim/` → datos parcialmente procesados (features, mapeos de clases `.pkl`)
- `data/processed/` → listo para el modelo

### Decisiones clave

- **Los datos raw nunca se modifican** (solo se leen).
- Todas las transformaciones son reproducibles vía scripts en `src/data/`.
- Los paths centralizados viven en `src/utils/config.py`.
- Parámetros de audio: `TARGET_SR = 16000`, `SEGMENT_SECONDS = 5`, canales mono, umbrales de energía por fuente.

---

## 4. Capa de preprocesamiento

Implementada en `src/data/preprocess.py` (clases `Preprocess` y `PreprocessConfig`):

- Remuestreo automático a la frecuencia objetivo
- Normalización de pico (target 0.99)
- Recorte/estandarización de duración
- Extracción de features:
  - **Espectrograma Mel** (128 bins)
  - **MFCC** (13 coeficientes)
  - **Waveform** crudo (para fusión)
- Augmentation opcional (entrenamiento e inferencia)
- Salidas guardadas como `.npy` / metadatos CSV

---

## 5. Capa de modelos — HybridCNN

Ubicación: `src/models/hybrid_cnn*.py` (v1 → v4, con variantes internas hasta v6).

### Modos de fusión (argumento `mode`)

| Modo | Entrada |
|---|---|
| `mel_only` | solo espectrograma mel |
| `mfcc_only` | solo MFCC |
| `mel_mfcc` | mel + MFCC (fusión por suma) |
| `mel_waveform` | mel + waveform crudo (concatenación → 512-d) |

### Dos tareas

- **Binario** (`task="binary"`): salida `[B, 1]`, loss `BCEWithLogitsLoss`.
- **Multiclase** (`task="multiclass"`): salida `[B, C]`, loss `CrossEntropyLoss` (calculada fuera del modelo, con `label_smoothing`).

### Detalles de implementación

- Backbone CNN 2-D compartido (64 → 128 → 256 canales) sin BatchNorm (estabilidad ROCm gfx1102 con AMP fp16).
- Clasificador con `LayerNorm`.
- Clamp de embeddings para evitar NaN/Inf en fp16.
- Optimizado para entrenar en **AMD RX 7600 XT (ROCm)** y también soporta CUDA/CPU.

### Checkpoints

- `models/checkpoints/` → checkpoints por época (no versionados)
- `models/history/` → historial de entrenamiento
- `models/final/` → modelos `.pt` finales + mapeos `.pkl` + `metrics.json` + matrices de confusión

---

## 6. Pipeline de entrenamiento

Scripts: `src/models/trainV1.py` … `src/models/trainV6.py`.

Pasos:

1. Cargar dataset procesado (metadata CSV + features)
2. Aplicar augmentations
3. Entrenar con AMP/ROCm-safe
4. Guardar checkpoints → `models/checkpoints/`
5. Guardar modelo final → `models/final/`
6. Registrar métricas → `models/final/metrics.json`

Evaluación: `src/models/evaluate_model.py` + notebooks `04.x` (accuracy, F1 macro/weighted, matrices de confusión, ROC).

---

## 7. Inferencia híbrida (dos etapas)

Implementada en `deployment/backend/app/services/prediction_service.py`.

```text
Audio subido
   │
   ▼
Preprocesamiento (Mel + MFCC + waveform)
   │
   ▼
Etapa 1 — get_binary_model(version) ──► ¿Alertable? (umbral 0.5)
   │                                            │
   │                              sí ────────────┤──────────── no
   │                              ▼                          ▼
   │        get_alertable_model(version)      get_no_alertable_model(v4)
   │        (10 clases críticas)              (11 clases cotidianas)
   ▼                              ▼                          ▼
Respuesta JSON: is_alertable, prediction, confidence, top_k, versions
```

- El loader (`app/models/model_loader.py`) detecta dinámicamente el modo del modelo (`mel_only`, `mel_mfcc`, `mel_waveform`) inspeccionando las llaves de su `state_dict`.
- Versiones seleccionables por query params: `?version_bin=3&version_specific=6`.

### Modelos activos en producción

| Etapa | Modelo por defecto | Clases |
|---|---|---|
| Binaria | `best_alertable_v3.pt` | 2 (alertable / no alertable) |
| Multiclase alertable | `best_human_label_v6.pt` | 10 |
| Multiclase no alertable | `best_no_alertable_v4.pt` | 11 |

---

## 8. Backend (FastAPI)

Estructura: `deployment/backend/app/`

```text
app/
├── main.py                 # Punto de entrada, CORS, registro de routers
├── routes/                 # Endpoints (HTTP)
│   ├── prediction_routes.py    POST /predict
│   ├── dashboard_routes.py     GET  /dashboard/stats, /dashboard/eda
│   ├── model_routes.py         GET  /training/history
│   ├── github_commits.py       GET  /github/commits, /github/commits/{hash}
│   ├── audio_routes.py
│   └── wiki_routes.py
├── controllers/            # Lógica de orquestación
├── services/               # Lógica de negocio
│   ├── prediction_service.py   # Pipeline híbrido de inferencia
│   ├── training_service.py
│   ├── eda_service.py
│   └── audio_service.py
├── models/                 # Carga de modelos PyTorch
│   ├── model_loader.py         # Loader dinámico (.pt + .pkl)
│   └── cnn_model.py
├── schemas/                # Modelos Pydantic (request/response)
└── utils/                  # Procesamiento de audio
```

- CORS habilitado para `localhost:3000`, `127.0.0.1:3000` y el dominio de despliegue.
- Documentación interactiva en `/docs` (Swagger).

---

## 9. Frontend (Next.js)

Estructura: `deployment/frontend/`

- **Framework:** Next.js 15 (App Router) + React 19
- **Estilos:** Tailwind CSS 4
- **Gráficos:** Recharts
- **Animaciones:** Framer Motion
- **Íconos:** Lucide React
- **Cliente API:** `services/api.ts` (fetch; prioriza `NEXT_PUBLIC_API_URL` si está definida, si no usa `NEXT_PUBLIC_LOCALAPI` en desarrollo)

Componentes principales:

| Componente | Función |
|---|---|
| `Predict/PredictSection` | Subida de audio y resultado de predicción |
| `Dashboard/DashboardSection` | Estadísticas generales del dataset |
| `EDASelector` + `EDAChart` | Visualización del análisis exploratorio |
| `ModelMetrics` | Métricas de evaluación (incluye gráfico de radar) |
| `AudioTable` | Historial de predicciones |
| `TrainingHistoryCharts` | Curvas de entrenamiento |
| `GitCommitViewer` | Commits del repositorio |
| `MobileView` | Simulación de vista móvil |
| `WikiSection` | Documentación/wiki del proyecto |
| `Wallpaper` | Fondo/identidad visual |

Hooks: `useDashboardData`, `useAudioPrediction`, `useMobileVisibility`.

### Despliegue con Docker

`docker compose up --build` levanta ambos servicios desde la raíz del repo:

| Servicio | Archivo | Puerto | Notas |
|---|---|---|---|
| `backend` | `deployment/backend/Dockerfile` | `8000` | Python 3.12 + PyTorch **CPU-only** + ffmpeg; `PYTHONPATH=/app` para los imports `src.*` |
| `frontend` | `deployment/frontend/Dockerfile` | `3000` | Next.js en 3 etapas (`deps` → `builder` → `runner`) |

Puntos clave:

- **Contexto de build = raíz del repo** (las rutas de `model_loader.py` y `src/utils/config.py` se calculan con `parents[…]` relativos al repo, así que la estructura `src/`, `deployment/`, `models/`, `data/` se preserva dentro de `/app`).
- **Red interna:** el frontend buildea con `NEXT_PUBLIC_API_URL=/api` y `HTTPAPI=http://backend:8000`; el navegador llama a su propio origen y el rewrite de `next.config.ts` proxea al backend por el nombre de servicio `backend`.
- **`.dockerignore`:** excluye `.env` (el `GITHUB_TOKEN` se inyecta como variable de entorno desde el `.env` de la raíz, nunca entra en la imagen), `.venv`, `node_modules` y los datos pesados de `data/raw` (solo viaja `dataset_finalV2.csv`, el cache del dashboard y los `.pkl` de mappings).

---

## 10. Notebooks

```text
notebooks/
├── 00.1_building_ds.ipynb          # Construcción del dataset
├── 01.x_EDA_<fuente>.ipynb         # EDA por fuente de datos
├── 02.x_EDA_*.ipynb                # EDA general (dataset final, acústico)
├── 03.1_preprocessing.ipynb        # Preprocesamiento
├── 03.2_modeling.ipynb             # Modelado
├── 04.x_evaluation_*.ipynb         # Evaluación por modelo
└── 05.x_inference_test_*.ipynb     # Tests de inferencia
```

---

## 11. Testing

Ubicación: `tests/`

- `test_data.py` → carga y preprocesamiento de datos
- Audios de prueba en `tests/audios/` (excluidos del `.gitignore` de audio)
- Copias de módulos para pruebas en `tests/archivos_modificados/`

Focus:

- Correctitud del preprocesamiento
- Consistencia de input/output de los modelos
- Rutas de predicción

---

## 12. Principios de diseño

- **Modularidad** → cada capa es independiente
- **Reproducibilidad** → pipelines basados en scripts y config centralizada
- **Escalabilidad** → fácil intercambiar modelos o datasets
- **Separación de responsabilidades** → ML core (`src/`) aislado de deployment (`deployment/`)
- **Trazabilidad** → historial de entrenamiento y métricas versionados

---

## 13. Mejoras futuras

- Servir inferencia con batching y GPU en producción
- Sistema de alertas en tiempo real (micrófono en vivo — ver `realtime_mic_inference.py`)
- Ampliar cobertura de tests automatizados
- Migrar a MLflow/W&B para experiment tracking
- Añadir rate limiting y autenticación a la API
- Optimizar latencia de respuesta del endpoint `/predict`

---

## 14. Resumen

Esta arquitectura está diseñada para:

- Manejar datos de audio provenientes de múltiples fuentes heterogéneas
- Soportar experimentación e iteración rápida de modelos
- Transicionar suavemente de investigación a producción

Equilibra simplicidad (para desarrollo) con extensibilidad (para escalar).
