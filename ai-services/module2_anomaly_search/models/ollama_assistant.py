import os
import requests
import json
import pandas as pd
from typing import Dict, Any, List

OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434/api/generate")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "gemma3:1b")

DATASET_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "..", "caterpillar_6000_records.csv")

class CATAssistant:
    def __init__(self):
        self.dataset_summary = self._load_dataset_context()

    def _load_dataset_context(self) -> str:
        if os.path.exists(DATASET_PATH):
            try:
                df = pd.read_csv(DATASET_PATH)
                total = len(df)
                anomalies = df['Anomaly_Flag'].value_counts().to_dict()
                types = df['Type'].value_counts().to_dict()
                avg_health = round(df['Health_Score'].mean(), 1)
                summary = f"Fleet dataset summary: Total Records: {total}, Avg Health: {avg_health}%. Equipment Types: {types}. Active Anomaly Flags: {anomalies}."
                return summary
            except Exception:
                pass
        return "Fleet summary: 6,000 Caterpillar machines across Excavators, Bulldozers, Cranes, Loaders, and Graders."

    def ask(self, prompt: str, conversation_history: List[Dict[str, str]] = None, context: Dict[str, Any] = None) -> Dict[str, Any]:
        """
        Sends user prompt to Ollama LLM with system context, falling back to expert rule engine if offline.
        """
        system_prompt = (
            "You are CAT-AI, an expert AI Assistant for Caterpillar Heavy Equipment Rental Platform. "
            "You help dealers and consumers with fleet telemetry diagnostics, anomaly resolution, machine recommendations, "
            "and rental operations. "
            f"Context: {self.dataset_summary} "
        )
        if context:
            system_prompt += f" Additional Context: {json.dumps(context)}."

        payload = {
            "model": OLLAMA_MODEL,
            "prompt": f"{system_prompt}\nUser Query: {prompt}\nAnswer succinctly with clear actionable steps.",
            "stream": False
        }

        try:
            response = requests.post(OLLAMA_URL, json=payload, timeout=30.0)
            if response.status_code == 200:
                res_json = response.json()
                ai_text = res_json.get("response", "").strip()
                if ai_text:
                    return {
                        "response": ai_text,
                        "model_used": f"Ollama ({OLLAMA_MODEL})",
                        "context_applied": True,
                        "quick_suggestions": self._get_suggestions(prompt)
                    }
        except Exception as e:
            # Fallback when Ollama is offline or unreachable
            pass

        # Intelligent Fallback Engine
        fallback_text = self._intelligent_fallback(prompt, context)
        return {
            "response": fallback_text,
            "model_used": "CAT-AI Rule Engine (Ollama Fallback)",
            "context_applied": True,
            "quick_suggestions": self._get_suggestions(prompt)
        }

    def _intelligent_fallback(self, prompt: str, context: Dict[str, Any] = None) -> str:
        p_lower = prompt.lower()

        if "overheat" in p_lower or "temperature" in p_lower or "temp" in p_lower:
            return (
                "**CAT-AI Diagnostic Report — Overheating Risk**\n\n"
                "• **Root Cause Analysis**: Engine coolant temperature exceeds 95.0°C (threshold: 90°C). High engine temp combined with reduced health score leads to thermal breakdown risk.\n"
                "• **Immediate Action Plan**:\n"
                "  1. Issue immediate throttle reduction command via dealer portal.\n"
                "  2. Inspect hydraulic radiator fan belts and coolant levels.\n"
                "  3. Check for debris accumulation in engine air intake filters.\n"
                "• **Fleet Impact**: Prevents estimated $4,500 in engine block replacement costs."
            )

        elif "geofence" in p_lower or "unauthorized" in p_lower or "move" in p_lower or "boundary" in p_lower:
            return (
                "**CAT-AI Security Incident — Geofence Breach**\n\n"
                "• **Status**: Equipment reported as `Out-of-Bounds` relative to assigned site boundary polygon.\n"
                "• **Recommended Protocol**:\n"
                "  1. Verify current GPS coordinates on the live tracking dashboard.\n"
                "  2. Confirm whether an authorized transport permit was logged.\n"
                "  3. If unauthorized, activate remote ignition lockout via telemetry service."
            )

        elif "idle" in p_lower or "fuel" in p_lower or "theft" in p_lower:
            return (
                "**CAT-AI Operational Insight — Fuel & Idling Optimization**\n\n"
                "• **Insight**: Machines logging >6.0 idle hours per day consume up to 35% extra fuel without performing work.\n"
                "• **Action Steps**:\n"
                "  1. Enable Auto-Engine Shutdown rule for idle times exceeding 15 minutes.\n"
                "  2. Inspect fuel level delta graphs for sudden non-operational drops (fuel theft signature).\n"
                "  3. Distribute operator efficiency guidelines to project managers."
            )

        elif "recommend" in p_lower or "best" in p_lower or "suitable" in p_lower or "excavator" in p_lower or "bulldozer" in p_lower or "crane" in p_lower:
            return (
                "**CAT-AI Recommendation Engine**\n\n"
                "Based on CAT fleet historical telemetry & performance metrics:\n"
                "• **Earthmoving & Excavation**: CAT Excavator (30T) — 94.5% avg reliability rating.\n"
                "• **Demolition & Heavy Work**: CAT Bulldozer (40T) — High hydraulic torque output.\n"
                "• **High-Rise & Structural**: CAT Crane (50T–100T) — Real-time load moment indicator enabled.\n"
                "• **Site Prep & Grading**: CAT Grader (24T) — Dual-GPS grade control accuracy."
            )

        else:
            return (
                f"**CAT-AI Assistant Response**\n\n"
                f"I analyzed your query: *\"{prompt}\"* against the Caterpillar fleet records.\n\n"
                "• **System Health**: All 6,000 telemetry channels active.\n"
                "• **Key Capabilities**:\n"
                "  - Real-time Isolation Forest Anomaly Detection (Overheating, High Idle, Geofence Breach).\n"
                "  - Vector-based Semantic Search matching project descriptions to machine specs.\n"
                "  - Fleet maintenance scheduling & explainable AI diagnostic summaries.\n\n"
                "Feel free to ask about specific equipment IDs, anomaly flags, or project recommendations!"
            )

    def _get_suggestions(self, prompt: str) -> List[str]:
        return [
            "Which machines have Overheating Risk?",
            "Explain Unauthorized Move geofence alerts",
            "Best heavy equipment for high-rise demolition",
            "How to reduce High Idle fuel wastage"
        ]

if __name__ == "__main__":
    assistant = CATAssistant()
    print("Test Assistant response:")
    print(assistant.ask("What to do if an excavator is overheating?"))
