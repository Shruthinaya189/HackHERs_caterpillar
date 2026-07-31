import subprocess
import sys
import time
import os

def main():
    print("==========================================================================")
    print(" 🚀 Launching Caterpillar Rental Platform — Integrated All Modules (1, 2, 3)")
    print("==========================================================================")

    root_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    backend_dir = os.path.join(root_dir, "backend")
    module1_dir = os.path.join(root_dir, "ai-services", "module1_prediction")
    module2_dir = os.path.join(root_dir, "ai-services", "module2_anomaly_search")
    frontend_dir = os.path.join(root_dir, "frontend")

    procs = []

    # 1. Core Backend (Module 3 Platform API - Port 8000)
    print("[1/4] Starting Core Backend (Module 3 API) on port 8000...")
    backend_cmd = [sys.executable, "-m", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]
    p1 = subprocess.Popen(backend_cmd, cwd=backend_dir)
    procs.append(("Core Backend (Module 3)", p1))

    time.sleep(1.5)

    # 2. AI Module 1 (Prediction & Forecasting API - Port 8001)
    print("[2/4] Starting AI Module 1 (XGBoost/CatBoost) on port 8001...")
    m1_cmd = [sys.executable, "-m", "uvicorn", "api:app", "--host", "0.0.0.0", "--port", "8001", "--reload"]
    p2 = subprocess.Popen(m1_cmd, cwd=module1_dir)
    procs.append(("AI Module 1 (Prediction)", p2))

    time.sleep(1.5)

    # 3. AI Module 2 (Anomaly & Vector Search API - Port 8002)
    print("[3/4] Starting AI Module 2 (Anomaly & Search) on port 8002...")
    m2_cmd = [sys.executable, "-m", "uvicorn", "api:app", "--host", "0.0.0.0", "--port", "8002", "--reload"]
    p3 = subprocess.Popen(m2_cmd, cwd=module2_dir)
    procs.append(("AI Module 2 (Anomaly & Search)", p3))

    time.sleep(1.5)

    # 4. Next.js Frontend (Port 3000)
    print("[4/4] Starting Next.js Frontend Dashboard on port 3000...")
    npm_cmd = "npm.cmd" if os.name == "nt" else "npm"
    p4 = subprocess.Popen([npm_cmd, "run", "dev"], cwd=frontend_dir)
    procs.append(("React Frontend", p4))

    print("\n==========================================================================")
    print(" 🎉 ALL MODULES (1, 2, 3) & FRONTEND ARE LIVE!")
    print("==========================================================================")
    print("  • React Frontend Dashboard:        http://localhost:3000")
    print("  • Core Backend API (Module 3):     http://localhost:8000/docs")
    print("  • AI Module 1 (Prediction API):   http://localhost:8001/docs")
    print("  • AI Module 2 (Anomaly/Search):   http://localhost:8002/docs")
    print("==========================================================================\n")

    try:
        for name, proc in procs:
            proc.wait()
    except KeyboardInterrupt:
        print("\nShutting down all services gracefully...")
        for name, proc in procs:
            print(f"Stopping {name}...")
            proc.terminate()

if __name__ == "__main__":
    main()
