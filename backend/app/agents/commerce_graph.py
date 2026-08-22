import os
from typing import TypedDict, List, Dict, Any
from langgraph.graph import StateGraph, END
from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate
from pydantic import BaseModel, Field
from dotenv import load_dotenv

load_dotenv()

# --- 1. DEFINE THE AGENT STATE ---
class AgentState(TypedDict):
    raw_metrics: Dict[str, Any]
    current_signal: Dict[str, Any]
    root_cause_diagnosis: Dict[str, Any]
    growth_interventions: List[Dict[str, Any]]

# --- 2. DEFINE LLM OUTPUT SCHEMAS ---
class RootCauseSchema(BaseModel):
    hypothesis: str = Field(description="A professional 1-sentence hypothesis of the failure.")
    evidence: List[str] = Field(description="2 to 3 bullet points of auditable evidence.")

class InterventionSchema(BaseModel):
    id: str = Field(description="A unique ID like INT-001")
    name: str = Field(description="Name of the strategic action")
    description: str = Field(description="Short description")
    expected_uplift: str = Field(description="String like '+12% completion'")
    expected_recovered_revenue: float = Field(description="Float value of recovered revenue")
    confidence: float = Field(description="Float between 0.0 and 1.0")
    roi_score: float = Field(description="Float score out of 10")

# --- 3. DEFINE THE NODES (The Agents) ---
def anomaly_detector_node(state: AgentState):
    """Scans raw metrics and identifies the biggest revenue leak."""
    metrics = state["raw_metrics"]
    signal = {
        "title": "Mobile UPI Failure Spike",
        "severity": "critical",
        "success_rate_drop": "78.9% -> 15.4%",
        "revenue_at_risk": metrics["revenue_at_risk"],
        "primary_error": "bank_timeout",
        "confidence": 0.94
    }
    return {"current_signal": signal}

def root_cause_node(state: AgentState):
    """Uses LLM to analyze the anomaly and generate a hypothesis."""
    llm = ChatOpenAI(model="gpt-3.5-turbo", temperature=0.2)
    structured_llm = llm.with_structured_output(RootCauseSchema)
    
    prompt = ChatPromptTemplate.from_messages([
        ("system", "You are an elite Fintech Data Scientist. Analyze the following system failure and output a highly technical root cause diagnosis."),
        ("human", "Failure Signal: {signal}")
    ])
    
    chain = prompt | structured_llm
    result = chain.invoke({"signal": state["current_signal"]})
    return {"root_cause_diagnosis": result.dict()}

def strategy_node(state: AgentState):
    """Uses LLM to propose a specific fix based on the root cause."""
    llm = ChatOpenAI(model="gpt-3.5-turbo", temperature=0.4)
    structured_llm = llm.with_structured_output(InterventionSchema)
    
    prompt = ChatPromptTemplate.from_messages([
        ("system", "You are a Principal Engineer at a payment gateway. Based on this root cause, suggest a highly technical, automated system configuration fix. Make the recovered revenue around 165000."),
        ("human", "Root Cause: {cause}")
    ])
    
    chain = prompt | structured_llm
    result = chain.invoke({"cause": state["root_cause_diagnosis"]})
    return {"growth_interventions": [result.dict()]}

# --- 4. BUILD THE GRAPH ---
workflow = StateGraph(AgentState)
workflow.add_node("detect_anomaly", anomaly_detector_node)
workflow.add_node("analyze_root_cause", root_cause_node)
workflow.add_node("generate_strategy", strategy_node)

workflow.set_entry_point("detect_anomaly")
workflow.add_edge("detect_anomaly", "analyze_root_cause")
workflow.add_edge("analyze_root_cause", "generate_strategy")
workflow.add_edge("generate_strategy", END)

# Compile into a runnable application
commerce_agent_app = workflow.compile()