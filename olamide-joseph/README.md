# OLAMIDE JOSEPH

An experimental, monochrome portfolio combining a personal project archive with an AI-assisted intelligence layer.

## Current build

### Frontend
- React 18 + Vite 6
- Tailwind CSS 3
- Motion for React
- Responsive navigation with a sticky header and mobile menu
- Light/dark theme with saved preference
- Keyboard command palette (`Ctrl/Cmd + K`, or `/`)
- Interactive portfolio terminal
- Selected project cards with live-demo or source-code links
- Cinematic THE UNSEEN splash screen
- Portfolio Intelligence chat with Markdown rendering

### Backend
- FastAPI service proxied through Vite at `/api`
- Gemini 3.8 Flash-powered general responses
- Direct answers grounded in verified portfolio data
- Explicit Tavily web research toggle, source links, and research-memory saving
- SQLite conversation history and saved research memory
- Health endpoint at `/api/health`
- Contact endpoint at `/api/contact`, with SMTP delivery, visitor acknowledgement, field validation, a honeypot and basic per-IP throttling

### Modules and current scope
- **Portfolio Intelligence:** connected to the FastAPI `/api/chat` endpoint.
- **The AI Lab:** interface preview; interactive experiments are not implemented yet.
- **The AI Builder:** interface preview; prototype generation is not implemented yet.

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- Python 3.10+

## Run locally

Open the `olamide-joseph` project folder in VS Code.

### 1. Frontend

```bash
npm install
npm run dev
```

Vite normally serves the frontend at `http://localhost:5173`.

### 2. Backend

In a second terminal:

**PowerShell**
```powershell
py -m venv backend/.venv
backend/.venv/Scripts/Activate.ps1
pip install -r backend/requirements.txt
Copy-Item backend/.env.example backend/.env
uvicorn main:app --app-dir backend --host 127.0.0.1 --port 8000
```

**macOS / Linux**
```bash
python3 -m venv backend/.venv
source backend/.venv/bin/activate
pip install -r backend/requirements.txt
cp backend/.env.example backend/.env
uvicorn main:app --app-dir backend --host 127.0.0.1 --port 8000
```

Add your own provider credentials to `backend/.env`. Never commit that file or expose provider keys in frontend code.

The backend health check is available at `http://127.0.0.1:8000/api/health`. It reports whether Gemini and Tavily keys are configured and which Gemini model is selected. The Vite development server proxies frontend `/api` requests to this backend. For a production frontend hosted on a different origin, set `CORS_ORIGINS` to the exact site origin(s) in the backend environment.

## Production build

```bash
npm run build
npm run preview
```

The production-ready frontend files are generated in `dist`.

## Security notes

- Keep Gemini and Tavily keys in the backend environment only.
- Do not place secrets in `VITE_` variables.
- Do not execute arbitrary generated code on the FastAPI host.
- Treat prompts, retrieved web pages, and generated code as untrusted input.
- The AI Lab and AI Builder remain previews until their execution and sandboxing controls are implemented.


## Hosting note

GitHub Pages can host the static React frontend, but it cannot run this FastAPI backend. The AI chat, Gemini generation, Tavily search, and SQLite memory require the backend to run on a separate Python-capable hosting service. Keep provider keys in that backend host's environment settings; never commit real keys to GitHub.


## Publish without Vercel

The GitHub Pages deployment workflow rebuilds the frontend whenever files in this project change on the `main` branch.

The repository includes a GitHub Pages workflow for the React frontend and a Render Blueprint for the FastAPI backend.

1. In GitHub, open **Settings → Pages** and select **GitHub Actions** as the build and deployment source if it is not already selected.
2. In Render, create a new Blueprint from this repository and select `olamide-joseph/render.yaml`.
3. In the Render service environment, add the real `GEMINI_API_KEY` and `TAVILY_API_KEY` values. These must be entered privately in Render; never commit them.
4. Copy the Render API service URL, then add a GitHub Actions repository variable named `VITE_API_BASE_URL` with that URL (for example, `https://your-api-service.onrender.com`).
5. Re-run the **Deploy OLAMIDE JOSEPH to GitHub Pages** workflow.

The frontend URL will be `https://olamidejoseph.github.io/olamide-joseph/`. The Pages build also generates and publishes `/cv.pdf` from the maintained CV source script. The AI features become available only after the separate backend service is deployed and its provider keys are configured.

GitHub Pages serves static files only; it does not run Python/FastAPI. The default Render Blueprint does not transfer keys from your computer's ignored `backend/.env` file. Add them manually to the Render environment settings.


## Contact email setup

The contact form requires SMTP settings on the FastAPI host. Add the values from `backend/.env.example` to the host's private environment settings. For Gmail, use an app password rather than your normal account password. The form cannot send messages until these settings are configured; the direct mail link remains available as a fallback. The API sends the enquiry to the configured destination and a short acknowledgement to the visitor. It does not store message contents in the portfolio database.

## Downloadable CV

The GitHub Pages workflow runs `scripts/generate_cv.py` with ReportLab before the Vite build. The generated PDF is copied into the published site as `cv.pdf`, and the CV section links directly to that file.
