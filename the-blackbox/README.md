# THE BLACKBOX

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
- Gemini-powered general responses
- Direct answers grounded in verified portfolio data
- Tavily web research when configured
- SQLite conversation history and saved research memory
- Health endpoint at `/api/health`

### Modules and current scope
- **Portfolio Intelligence:** connected to the FastAPI `/api/chat` endpoint.
- **The AI Lab:** interface preview; interactive experiments are not implemented yet.
- **The AI Builder:** interface preview; prototype generation is not implemented yet.

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- Python 3.10+

## Run locally

Open the `the-blackbox` project folder in VS Code.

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

The backend health check is available at `http://127.0.0.1:8000/api/health`. The Vite development server proxies frontend `/api` requests to this backend.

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
