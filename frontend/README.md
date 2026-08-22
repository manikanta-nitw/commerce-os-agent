<div align="center">

# ⚡ CommerceOS: Agentic Revenue Intelligence

**An autonomous, multi-agent AI dashboard designed for high-volume payment gateways.**

[![Razorpay Challenge](https://img.shields.io/badge/Razorpay-Track_1_Submission-09090B?style=for-the-badge&logo=razorpay&logoColor=3B82F6)](#)
[![LangGraph](https://img.shields.io/badge/LangGraph-Multi--Agent-18181B?style=for-the-badge&logo=openai&logoColor=white)](#)
[![FastAPI](https://img.shields.io/badge/FastAPI-Backend-005571?style=for-the-badge&logo=fastapi&logoColor=white)](#)
[![React Vite](https://img.shields.io/badge/React_Vite-Tailwind_v4-0B0F19?style=for-the-badge&logo=react&logoColor=61DAFB)](#)

> *Traditional dashboards tell you what broke. CommerceOS tells you why it broke, exactly how much revenue is bleeding, and autonomously deploys the configuration fix to stop it.*

![CommerceOS Dashboard](docs/dashboard-screenshot.png)

</div>

---

## 🎯 The Engineering Challenge
In enterprise payment infrastructure, micro-anomalies (like a specific bank timing out on UPI mobile clients) cost millions per hour. Human intervention requires manual cohort isolation, log analysis, and manual routing updates.

**CommerceOS eliminates this latency by executing a fully autonomous loop:**
- 📡 **Detect:** Real-time statistical anomaly flagging.
- 🧠 **Diagnose:** LLM-powered multi-dimensional cohort isolation.
- ⚡ **Execute:** Hot-deploying Smart-Routing configurations to API gateways.

---

## 🧠 The LangGraph AI Brain
This is not a simple wrapper around an LLM. The backend utilizes a true **StateGraph orchestration** to manage specialized AI agents that pass context to one another.

| Node / Agent | Primary Function | Output / Action |
| :--- | :--- | :--- |
| **`AnomalyDetector_Node`** | Scans system telemetry (PostgreSQL/logs) to identify threshold breaches. | Extracts `$ Value at Risk` and `Error_Code`. |
| **`RootCause_Node`** | Analyzes correlations across dimensions (Device, Gateway, Method). | Outputs a structured diagnostic hypothesis. |
| **`Strategy_Node`** | Evaluates mitigation strategies vs. revenue impact. | Generates a JSON intervention matrix. |

---

## 🛡️ Enterprise-Grade Defensive Engineering
AI systems in Fintech must be resilient and auditable. This project implements strict production standards:

1. **Zero-Downtime Fallback Architecture:** If the LLM provider (OpenAI) experiences an outage or returns a `429 Quota Exceeded` / `500 Server Error`, the FastAPI backend intercepts the failure. It gracefully falls back to a cached enterprise state, ensuring the React UI **never crashes or goes offline**.
2. **Transparent Audit Trails:** "Black box" AI is dangerous. CommerceOS features an interactive **LangGraph Execution Trace Drawer**, allowing engineers to inspect the simulated SQL queries, cohort analyses, and reasoning the AI used to deploy a fix.
3. **Strict Design System:** Built with the newly released **Tailwind CSS v4** native integration for lightning-fast Vite compilation. UI utilizes a strict Zinc/Slate palette designed for high-contrast, data-dense financial terminals.

<div align="center">
  <img src="docs/drawer-screenshot.png" alt="Execution Trace Drawer" width="80%">
  <p><i>The slide-out Audit Drawer exposing the AI's internal reasoning.</i></p>
</div>

---

## 📊 Business Impact Simulation
In the current live scenario demonstrated in this repository:
- **Alert:** `SEV-1 Mobile UPI Failure Spike`
- **Revenue Exposure:** `₹10.61L`
- **Agentic Action:** `Autonomous Smart-Routing to secondary gateway.`
- **Projected Recovery:** `+12% authorization completion (₹1.65L recovered).`

---

## 🚀 Get Started

<details>
<summary><b>🛠️ Click to expand installation instructions</b></summary>
<br>

### 1. Start the FastAPI Backend
Ensure you have python installed, then run:
```bash
cd backend
python -m venv venv
source venv/Scripts/activate  # (Use venv\Scripts\activate on Windows)
pip install -r requirements.txt
uvicorn app.main:app --reload