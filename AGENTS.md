<!-- description: Instrucciones persistentes del entorno para el proyecto MIVIA (proyecto4geeks). -->
<!-- context: Leer antes de crear o sobrescribir archivos desde herramientas. -->

# Instrucciones persistentes de MIVIA (proyecto4geeks)

## Proyecto

- **Nombre:** MIVIA — Monitoreo Inteligente de Vigilancia con Inteligencia Artificial
- **Objetivo:** Sistema de detección de sonidos/audios con ML (clasificación binaria + multiclase)
- **Autores:** Alessandra, Natalia, Andrés
- **Repo:** https://github.com/triopeligro/proyecto4geeks

## Arquitectura

- **Backend:** Python 3.11+ con FastAPI (`deployment/backend/`)
- **Frontend:** Next.js + Tailwind CSS (`deployment/frontend/`)
- **ML:** PyTorch + Torchaudio (modelos `.pt` + mapeos `.pkl`)
- **Pipeline:** Inferencia híbrida de dos etapas (Alertable → 10 clases / No Alertable → 11 clases)
- **Datos:** `data/` (raw → interim → processed), `models/` (checkpoints + final)

## Estructura de carpetas

```
proyecto4geeks/
├── src/                    # Código ML (data, models, utils)
├── deployment/             # Despliegue aislado
│   ├── backend/            # FastAPI
│   └── frontend/           # Next.js
├── data/                   # Dataset (raw/interim/processed)
├── models/                 # Modelos entrenados
├── notebooks/              # Jupyter notebooks
├── tests/                  # Unit tests
├── documents/              # Documentación
└── .agents/                # Skills y comandos del agente
```

## Reglas del proyecto

- **No mover ni borrar archivos existentes**; solo añadir.
- Responder en español, en pasos pequeños, esperando confirmación.
- Avisar antes de ejecutar comandos que modifiquen el sistema.
- Mantener la separación entre ML core y deployment.
- Los datos raw nunca se modifican (solo se leen).
- Todas las transformaciones deben ser reproducibles via scripts en `src/`.

## Entorno de desarrollo

- **Python:** 3.11+ (usar `venv`)
- **Node.js:** LTS (usar `npm install` en `deployment/frontend/`)
- **Backend local:** `PYTHONPATH=../../ uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload`
- **Frontend local:** `npm run dev` (puerto 3000)
- **Variable de entorno frontend:** `NEXT_PUBLIC_LOCALAPI=http://127.0.0.1:8000` (usada por `deployment/frontend/services/api.ts`; `LOCALAPI` para los rewrites de `next.config.ts`)

## Endpoints API

- `GET /` — Estado del backend
- `POST /predict` — Predicción híbrida de audio (multipart/form-data)
- `GET /dashboard/stats` — Estadísticas del dataset
- `GET /dashboard/eda` — Distribución de clases

## Herramientas de diseño UI disponibles

- **Skill `impeccable`**: revisión, auditoría, pulido y mejora de interfaces (UX, accesibilidad, responsive, tipografía, color, motion). Usarla antes de entregar cambios de frontend.
- **Skills legales (`rgpd`, `terms-of-service`)**: disponibles en `.agents/skills/`. Usarlas para cualquier tarea legal/compliance del proyecto. No sustituyen asesoría jurídica; marcar los textos como borrador para revisión legal.

## Terminal y codificación

- **Terminal:** PowerShell 7.6.6 (Windows)
- **Codificación:** UTF-8 sin BOM en todos los archivos de texto
- Verificar con `$PSVersionTable.PSVersion` antes de apoyarse en comportamientos específicos de versión.
