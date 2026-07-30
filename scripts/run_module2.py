import subprocess
import sys
import time
import os

def main():
    print("==========================================================")
    print(" Launching Module 2: Anomaly, Search & AI Assistant")
    print("==========================================================")

    root_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    ai_dir = os.path.join(root_dir, "ai-services", "module2_anomaly_search")
    frontend_dir = os.path.join(root_dir, "frontend")

    print(f"[1/2] Starting Module 2 FastAPI Backend on port 8002...")
    fastapi_cmd = [sys.executable, "-m", "uvicorn", "api:app", "--host", "0.0.0.0", "--port", "8002", "--reload"]
    fastapi_proc = subprocess.Popen(fastapi_cmd, cwd=ai_dir)

    print(f"[2/2] Starting React Frontend on port 3000...")
    npm_cmd = "npm.cmd" if os.name == "nt" else "npm"
    frontend_proc = subprocess.Popen([npm_cmd, "run", "dev"], cwd=frontend_dir)

    print("\n[SUCCESS] Module 2 Services Running!")
    print("  • FastAPI Swagger Docs: http://localhost:8002/docs")
    print("  • React Anomaly Dashboard: http://localhost:3000")
    print("  • Health Check: http://localhost:8002/health\n")

    try:
        fastapi_proc.wait()
        frontend_proc.wait()
    except KeyboardInterrupt:
        print("\nShutting down Module 2 services...")
        fastapi_proc.terminate()
        frontend_proc.terminate()

if __name__ == "__main__":
    main()
