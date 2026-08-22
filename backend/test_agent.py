import json
from app.core.database import SessionLocal
from app.agents.graph import build_commerce_agent_graph

def run_agent_test():
    print("🤖 Initializing CommerceOS Multi-Agent Pipeline...\n")
    app = build_commerce_agent_graph()
    db = SessionLocal()

    initial_state = {
        "db": db,
        "overview_metrics": {},
        "detected_anomalies": [],
        "current_signal": None,
        "customer_cohort_insight": None,
        "root_cause_diagnosis": None,
        "growth_interventions": [],
        "selected_experiment": None,
        "execution_status": "Starting..."
    }

    result = app.invoke(initial_state)

    print("📊 OVERVIEW METRICS:")
    print(json.dumps(result["overview_metrics"], indent=2))
    print("\n🚨 DETECTED SIGNAL:")
    print(json.dumps(result["current_signal"], indent=2))
    print("\n🔍 ROOT CAUSE INVESTIGATION:")
    print(json.dumps(result["root_cause_diagnosis"], indent=2))
    print("\n💡 RECOMMENDED INTERVENTIONS:")
    print(json.dumps(result["growth_interventions"], indent=2))
    print("\n🧪 SELECTED EXPERIMENT:")
    print(json.dumps(result["selected_experiment"], indent=2))
    
    db.close()

if __name__ == "__main__":
    run_agent_test()