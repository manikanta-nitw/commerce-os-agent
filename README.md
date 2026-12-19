![CommerceOS · LangGraph · Routing · Simulation](./docs/portfolio-cover.svg)

# CommerceOS · Payment routing simulation

**How does a payment anomaly become a routing decision?**

Follow a simulated incident through detection, diagnosis and a proposed route change. The dashboard figures describe the simulation.

[Manikanta Mommileti](https://github.com/manikanta-nitw)  ·  [Project directory](https://github.com/manikanta-nitw#project-directory)

---

## The Core Problem & Solution
Payment gateways process millions of transactions. When a specific banking node fails (e.g., Mobile UPI timeouts), it takes human engineers hours to isolate the cohort, analyze the logs, and push a routing fix. 

**Workflow in the simulation:**
1. **Detects** the statistical anomaly in real-time.
2. **Diagnoses** the specific failing cohort (Device + Payment Method + Gateway).
3. **Executes** a hot-fix (Smart-Routing) to recover revenue instantly.

---

## Agentic Architecture (LangGraph)
The backend does not rely on simple LLM wrappers. It utilizes a **LangGraph StateGraph** to orchestrate a specialized 3-node agentic workflow:

1. **`AnomalyDetector_Node`**: Scans PostgreSQL/telemetry data to flag $ value at risk.
2. **`RootCause_Node`**: Evaluates multi-dimensional cohorts to isolate the exact failure signature (e.g., *Bank A API latency exceeding 5000ms*).
3. **`Strategy_Node`**: Formulates a structured JSON intervention matrix and calculates expected recovered yield.

---

## Enterprise Engineering Standards
This project was built with strict adherence to production-grade engineering practices:

* **Defensive Programming & Fallbacks:** Built-in resilience against LLM provider outages. If the OpenAI API returns a `429 Quota Exceeded` or `500 Server Error`, the FastAPI backend elegantly intercepts the crash and serves a cached enterprise state, ensuring the React UI **never goes offline**.
* **Auditability & Trust:** AI "Black boxes" are dangerous in fintech. The UI features a real-time **System Audit Trail** and an expandable **LangGraph Execution Trace Drawer** so engineers can inspect the exact SQL queries and reasoning the AI used.
* **Modern Tooling:** Zero-config **Tailwind CSS v4** native integration via Vite, bypassing legacy PostCSS dependency bugs for lightning-fast HMR. Strict Enterprise Zinc/Slate color palette (no "AI glows" or gimmicks).

---

## Simulated Results & Impact
In the current deployment scenario:
* **Incident:** 84.6% drop in Mobile UPI success rates.
* **Revenue at Risk:** ₹10.61L
* **Agentic Intervention:** Autonomous Smart-Routing to secondary gateway.
* **Projected Recovery:** +12% checkout completion (₹1.65L recovered).

![Execution Trace Drawer](docs/drawer-screenshot.png.png) *(Note: Add your trace drawer screenshot here!)*

---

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
