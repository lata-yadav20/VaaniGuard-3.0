# VaaniGuard 3.0

Banking voice-fraud protection platform (Hackathon Project).

> **Simulation Notice:** The NeuroCall Integration Sandbox uses **simulated** detection signals locally. No live telephony or external NeuroCall API connection is configured or claimed.

## Planned Modules

1. **FraudLoss Calculator** — Executive ROI and fraud exposure modeling
2. **AgentShield Simulator** — Employee training with fictional fraud-call scenarios
3. **NeuroCall Integration Sandbox** — Simulated voice-fraud detection signal testing
4. **IntentLock Engine** — Risk-based banking action recommendations
5. **TrustBridge** — Customer verification portal
6. **EvidenceTrail** — Audit history timeline
7. **Command Centre** — Unified operations dashboard

## Project Structure

```text
VaaniGuard 3.0/
├── backend/
│   ├── app/
│   │   ├── config.py        # App settings, SQLite path, simulation mode flag
│   │   ├── database.py      # SQLite connection, initialization, health check
│   │   ├── main.py          # FastAPI entry point (/api/health)
│   │   ├── models/          # Pydantic request/response schemas
│   │   ├── routers/         # FastAPI route handlers per module
│   │   └── services/        # Business logic & simulated signal engines
│   ├── data/                # Local SQLite database storage (gitignored)
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── api/             # Typed API client utilities
│   │   ├── components/      # Shared UI components
│   │   ├── pages/           # Module views
│   │   └── types/           # Shared TypeScript interfaces
│   ├── package.json
│   └── vite.config.ts       # Tailwind CSS + /api proxy to FastAPI
├── .gitignore
└── README.md
```

## Prerequisites

- **Node.js** 20+ and **npm**
- **Python** 3.12+
- **SQLite** 3 (bundled with Python's standard library)

## Setup & Running Locally

### 1. Backend (FastAPI + SQLite)

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Verify the backend is running:
- Health check: `http://localhost:8000/api/health`
- Interactive API docs: `http://localhost:8000/docs`

### 2. Frontend (React + TypeScript + Vite + Tailwind CSS)

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. Vite proxies `/api/*` requests to `http://localhost:8000`.
