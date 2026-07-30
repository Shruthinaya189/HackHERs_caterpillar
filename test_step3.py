"""
Step 3 RETEST: Ollama AI Assistant - LIVE with gemma3:1b
"""
import sys
sys.path.insert(0, r"e:\HackHERs_caterpillar\ai-services")

# Verify Ollama is online first
import requests
try:
    r = requests.get("http://localhost:11434/api/tags", timeout=3)
    models = [m['name'] for m in r.json().get('models', [])]
    print(f"[OLLAMA] ONLINE - Models: {models}")
except Exception as e:
    print(f"[OLLAMA] OFFLINE - {e}")
    print("Please run 'ollama serve' first!")
    sys.exit(1)

from module2_anomaly_search.models.ollama_assistant import CATAssistant

print("=" * 65)
print("  STEP 3 RETEST: Ollama LIVE (gemma3:1b)")
print("=" * 65)

assistant = CATAssistant()

# Test 2 prompts with live Ollama
prompts = [
    "What should I do if an excavator is overheating on site?",
    "Recommend best equipment for a mining project",
]

for i, prompt in enumerate(prompts, 1):
    print(f"\n{'-' * 60}")
    print(f"  Prompt {i}: \"{prompt}\"")
    print(f"{'-' * 60}")

    result = assistant.ask(prompt)

    print(f"  Model Used: {result['model_used']}")
    print(f"  Response:")
    for line in result['response'].split('\n')[:10]:
        print(f"    {line}")
    if len(result['response'].split('\n')) > 10:
        print(f"    ... ({len(result['response'].split(chr(10)))} lines total)")

print(f"\n{'=' * 65}")
print("  STEP 3 RETEST COMPLETE - OLLAMA LIVE!")
print(f"{'=' * 65}")
