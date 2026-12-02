# 🤝 Guía de contribución — MIVIA

Gracias por contribuir a MIVIA. Este documento recoge las convenciones del proyecto para que el trabajo conjunto sea ordenado y reproducible.

---

## 📋 Antes de empezar

1. Lee el [`README.md`](README.md) y la [`ARQUITECTURE.md`](ARQUITECTURE.md).
2. Revisa [`AGENTS.md`](AGENTS.md) para las reglas persistentes del entorno.
3. Abre un *issue* antes de cambios grandes para alinear la dirección.

---

## 🌳 Flujo de trabajo (Git)

1. Crea una rama desde `main`:
   ```bash
   git checkout -b feat/nombre-corto-descriptivo
   ```
2. Commitea con mensajes claros en español o inglés, prefijados:
   - `feat:` nueva funcionalidad
   - `fix:` corrección de bug
   - `docs:` solo documentación
   - `refactor:` reestructuración sin cambiar comportamiento
   - `test:` tests
   - `chore:` mantenimiento (deps, config)
3. Haz *pull request* describiendo el cambio y cómo probarlo.

---

## 📏 Reglas del proyecto

- **No mover ni borrar archivos existentes**; solo añadir (salvo corrección explícita acordada).
- **Los datos raw nunca se modifican** (`data/raw/` es de solo lectura).
- **Todas las transformaciones deben ser reproducibles** vía scripts en `src/`.
- Mantener la separación entre **ML core** (`src/`) y **deployment** (`deployment/`).
- Responder y documentar en **español**.
- Avisar antes de ejecutar comandos que modifiquen el sistema.

---

## 🖥️ Entorno de desarrollo

### Python

```powershell
python -m venv .venv
.\.venv\Scripts\activate
pip install -e .
pip install -r requirements.txt
```

- Python 3.11+
- Jupyter: `pip install ipykernel` + `python -m ipykernel install --user --name proyecto4geeks`

### Backend

```powershell
$env:PYTHONPATH="."
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload --app-dir deployment/backend
```

### Frontend

```powershell
cd deployment/frontend
npm install
npm run dev
```

Requiere `.env.local` con `NEXT_PUBLIC_API_URL=http://127.0.0.1:8000`.

---

## ✅ Tests

```powershell
# Desde la raíz del repo
python -m pytest tests/
```

- Añade tests para toda funcionalidad nueva en `tests/`.
- Usa los audios de prueba de `tests/audios/` (son los únicos audio permitidos por el `.gitignore`).
- Verifica que el pipeline de predicción sigue funcionando antes del PR:
  ```powershell
  curl -X POST "http://127.0.0.1:8000/predict" -F "file=@tests/audios/ejemplo.wav"
  ```

---

## 🐍 Estilo de código

### Python

- Seguir PEP 8; preferir `ruff`/`black` si se configuran.
- Type hints en funciones nuevas.
- Docstrings breves en módulos y funciones públicas.
- Centralizar paths en `src/utils/config.py` (no hardcodear rutas).

### TypeScript / React

- Componentes funcionales con hooks.
- TypeScript estricto: evitar `any` sin justificación.
- Estilos con Tailwind CSS (sin CSS modules nuevos).
- Tipos compartidos en `types/index.ts`.

### Notebooks

- Un notebook por objetivo, con numeración `NN.x_tema`.
- Limpiar outputs innecesarios antes de commitear.
- Ejecutar en orden antes de guardar.

---

## 📚 Documentación

- Todo cambio de funcionalidad actualiza el `README.md` o la `ARQUITECTURE.md` correspondiente.
- Registra hitos en [`CHANGELOG.md`](CHANGELOG.md) usando el formato [Keep a Changelog](https://keepachangelog.com/).
- Codificación: **UTF-8 sin BOM** en todos los archivos de texto.
- Terminal: PowerShell 7 (Windows).

---

## 🚫 Qué evitar

- Commitear: `.env`, tokens, `venv/`, `data/raw/`, `*.pt` grandes, audios (salvo fixtures de test).
- Modificar los mapeos de clases (`.pkl`) sin justificación.
- Cambiar la API de `/predict` sin actualizar frontend y documentación.
- Mezclar cambios de ML y de deployment en el mismo PR sin necesidad.

---

## 📄 Licencia

Al contribuir, aceptas que tus aportes se licencien bajo la [MIT License](LICENSE) del proyecto.
