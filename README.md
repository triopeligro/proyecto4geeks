# 🎙️ MIVIA — Monitoreo Inteligente de Vigilancia con Inteligencia Artificial

**MIVIA** es un sistema de detección y clasificación de sonidos con Machine Learning. Recibe un archivo de audio, determina si es **alertable** o **no alertable** y, según el resultado, lo clasifica en una de las clases específicas (10 clases alertables: disparos, sirenas, peleas, accidentes, etc. / 11 clases no alertables: ruido cotidiano y ambiental).

- **Repositorio:** https://github.com/triopeligro/proyecto4geeks
- **Autores:** Alessandra, Natalia, Andrés
- **Stack:** Python 3.11 · PyTorch · Torchaudio · FastAPI · Next.js 15 · Tailwind CSS 4

---

## ✨ Características

- **Pipeline de inferencia híbrida de dos etapas:**
  1. Modelo binario (`best_alertable_v3.pt`) → Alertable / No Alertable.
  2. Modelo multiclase → 10 clases alertables (`best_human_label_v6.pt`) o 11 clases no alertables (`best_no_alertable_v4.pt`).
- **Arquitectura HybridCNN** con fusión de features: `mel_only`, `mfcc_only`, `mel_mfcc` y `mel_waveform` (espectrogramas Mel + waveform crudo).
- **Preprocesamiento reproducible:** remuestreo a 16 kHz, normalización de pico a 0.99, extracción de Mel y MFCC (`src/data/preprocess.py`).
- **Dashboard interactivo:** estadísticas del dataset, EDA, métricas de entrenamiento, historial de predicciones y visualización de commits.
- **Entrenamiento versionado:** scripts `trainV1` … `trainV6` con checkpoints y métricas guardados.

---

## 📁 Estructura del proyecto

```
proyecto4geeks/
├── src/                    # Código ML (data, models, utils)
│   ├── data/               # Descarga y preprocesamiento de audio
│   ├── models/             # HybridCNN + scripts de entrenamiento/evaluación
│   └── utils/              # Configuración, logger, utilidades
├── deployment/             # Despliegue aislado del ML core
│   ├── backend/            # API FastAPI
│   └── frontend/           # Dashboard Next.js
├── data/                   # Dataset (raw → interim → processed) — no versionado
├── models/                 # Modelos entrenados (final/ con checkpoints .pt)
├── notebooks/              # EDA, preprocessing, entrenamiento, evaluación, inferencia
├── tests/                  # Tests y audios de prueba
├── documents/              # Documentación del proyecto (planteamiento, clases, links)
└── .agents/                # Skills y comandos del agente
```

---

## 🚀 Inicio rápido

### Requisitos

- Python 3.11+
- Node.js LTS
- (Opcional) GPU AMD/ROCm o NVIDIA para entrenamiento

### 1. Backend (FastAPI)

```powershell
# Crear e instalar entorno virtual
python -m venv .venv
.\.venv\Scripts\activate
pip install -e .
pip install -r requirements.txt

# Instalar kernels de Jupyter (opcional, para notebooks)
pip install ipykernel
python -m ipykernel install --user --name proyecto4geeks --display-name "Python (proyecto4geeks)"

# Arrancar la API (PowerShell, desde la raíz del repo)
$env:PYTHONPATH="."
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload `
  --app-dir deployment/backend
```

La API queda en `http://127.0.0.1:8000` (docs en `/docs`).

### 2. Frontend (Next.js)

```powershell
cd deployment/frontend
npm install
# Crear .env.local con:
#   NEXT_PUBLIC_LOCALAPI=http://127.0.0.1:8000
npm run dev
```

Abre `http://localhost:3000`.

> Detalle completo en [`deployment/README.md`](deployment/README.md).

### 3. Docker (recomendado para despliegue)

Levanta backend + frontend aislados, sin instalar Python ni Node en el host:

```powershell
# Requisito: Docker Desktop con el daemon corriendo
# El .env de la raíz (con GITHUB_TOKEN) se lee automáticamente
docker compose up --build

# Frontend → http://localhost:3000
# Backend  → http://localhost:8000  (docs en /docs)
```

- **Backend** (`deployment/backend/Dockerfile`): Python 3.12 + PyTorch/torchaudio CPU-only + ffmpeg.
- **Frontend** (`deployment/frontend/Dockerfile`): build de producción de Next.js en 3 etapas; el navegador llama a `/api` y el rewrite proxea al backend por la red interna de Docker (`http://backend:8000`).
- **`.dockerignore`**: excluye datos pesados (`data/raw` salvo el CSV del dashboard), `.venv`, `node_modules` y `.env` — el token nunca entra en la imagen.

```powershell
# Útiles
docker compose ps          # estado
docker compose logs -f     # logs
docker compose down        # parar
```

---

## 📡 Endpoints de la API

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/` | Estado del backend |
| `POST` | `/predict` | Predicción híbrida de audio (multipart/form-data) |
| `GET` | `/dashboard/stats` | Estadísticas del dataset |
| `GET` | `/dashboard/eda` | Distribución de clases |
| `GET` | `/training/history` | Historial de entrenamiento por modelo |
| `GET` | `/github/commits` | Commits del repositorio para el dashboard |
| `GET` | `/github/commits/{hash}` | Detalle de un commit |

---

## 🧠 Pipeline de ML

```
Audio (WAV/MP3)
   │
   ▼
Preprocesamiento (16 kHz, peak 0.99, Mel 128 + MFCC 13)
   │
   ▼
Etapa 1 — Modelo binario ──► ¿Alertable?
   │                              │
   │                    sí ▼              ▼ no
   │        Etapa 2a: 10 clases    Etapa 2b: 11 clases
   │        (best_human_label)     (best_no_alertable)
   ▼
Respuesta: clase + confianza + top-K
```

- **Notebooks:** `00.x` construcción del dataset → `01.x` EDA por fuente → `02.x` EDA general → `03.x` preprocessing/modeling → `04.x` evaluación → `05.x` tests de inferencia.
- **Métricas actuales** (`models/final/metrics.json`): accuracy ≈ 81.5%, F1-macro ≈ 81.6%.

---

## 📚 Documentación

| Documento | Contenido |
|---|---|
| [`ARQUITECTURE.md`](ARQUITECTURE.md) | Arquitectura completa del sistema |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | Guía de contribución |
| [`CHANGELOG.md`](CHANGELOG.md) | Historial de cambios |
| [`deployment/README.md`](deployment/README.md) | Guía de despliegue (backend + frontend) |
| [`AGENTS.md`](AGENTS.md) | Instrucciones del agente de código |

---

## 📄 Licencia

Este proyecto se distribuye bajo la licencia MIT. Ver [LICENSE](LICENSE).
