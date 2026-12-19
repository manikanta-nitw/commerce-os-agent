# CommerceOS · Mobile UPI incident review

> **Simulation** · All figures below describe a modelled payment incident. Recovery is a projection.

| Observed in the scenario | Estimated exposure | Proposed response |
|---|---|---|
| 84.6% drop in mobile UPI success | ₹10.61 lakh at risk | Route the affected traffic to a secondary gateway |

## Follow the LangGraph run

```mermaid
flowchart TD
 A[Payment telemetry] --> B[Detect anomaly]
 B --> C[Compare device, method and gateway]
 C --> D[Propose a routing change]
 D --> E[Estimate recovery]
 C --> F[Review the execution trace]
 D --> F
```

The example projects a 12% increase in checkout completion and ₹1.65 lakh in recovered value. The execution trace connects the affected cohort to the proposed route. If the model provider is unavailable, the UI can display cached state, which may be stale.

## Tech Stack
**Frontend:**
* React 18 + Vite
* Tailwind CSS v4 (Native Integration)
* Framer Motion (Micro-interactions & Drawer states)
* Recharts (Data visualization)

**Backend:**
* Python + FastAPI (Async REST architecture)
* LangChain & LangGraph (Multi-agent state orchestration)
* OpenAI GPT-3.5-Turbo / GPT-4o (Reasoning engine)
* Uvicorn (ASGI Server)

---

## Quick Start Guide

### 1. Backend Setup
Navigate to the backend directory, install dependencies, and start the API:
```bash
cd backend
python -m venv venv
source venv/bin/activate  # PowerShell users can run .\venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```

In a second terminal from the repository root, start the Vite client.

```bash
cd frontend
npm install
npm run dev
```

---

[Manikanta Mommileti](https://github.com/manikanta-nitw) · [Project directory](https://github.com/manikanta-nitw#project-directory)
