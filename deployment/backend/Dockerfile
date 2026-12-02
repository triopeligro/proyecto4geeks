# ============================================================
# MIVIA — Backend (FastAPI + PyTorch CPU)
# Build desde la RAÍZ del repo:
#   docker build -f deployment/backend/Dockerfile -t mivia-backend .
# ============================================================
FROM python:3.12-slim

# ffmpeg: decodificación de mp3/otros formatos (audioread/librosa de respaldo)
RUN apt-get update \
    && apt-get install -y --no-install-recommends ffmpeg \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# ── Dependencias (capa cacheada) ─────────────────────────────
COPY deployment/backend/requirements.txt ./deployment/backend/requirements.txt
# torch/torchaudio CPU-only: evita ~2.5 GB de wheels CUDA (solo inferencia).
# Mismas versiones que el venv local (torch 2.15.0+cpu, torchaudio 2.11.1+cpu).
RUN pip install --no-cache-dir torch==2.15.0 torchaudio==2.11.1 \
        --index-url https://download.pytorch.org/whl/cpu \
    && pip install --no-cache-dir -r deployment/backend/requirements.txt

# ── Código y artefactos necesarios para inferencia ───────────
# Estructura preservada porque las rutas se calculan relativas al repo:
#   model_loader.py  → parents[4] = /app
#   src/utils/config → parents[2] = /app
COPY src/ ./src/
COPY deployment/backend/ ./deployment/backend/
COPY models/final/ ./models/final/
COPY data/raw/dataset_finalV2.csv ./data/raw/dataset_finalV2.csv
COPY data/interim/dashboard_cache.json ./data/interim/dashboard_cache.json
COPY data/interim/processed_dataset/label_mapping_*.pkl ./data/interim/processed_dataset/

ENV PYTHONPATH=/app \
    PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1

EXPOSE 8000

# --app-dir añade deployment/backend a sys.path (imports `app.*`)
# PYTHONPATH=/app permite los imports `src.*`
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--app-dir", "deployment/backend"]
