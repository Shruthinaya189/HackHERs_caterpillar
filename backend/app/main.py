import uvicorn
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config.db import MongoDB
from app.config.env import settings

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup actions
    await MongoDB.connect_to_database()
    yield
    # Shutdown actions
    await MongoDB.close_database_connection()

app = FastAPI(
    title="Cat Rental Platform Core API",
    description="Backend services for tracking, bookings, rentals, alerts, and AI proxies.",
    version="1.0.0",
    lifespan=lifespan
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this to the frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from app.routes.auth import router as auth_router
from app.routes.equipment import router as equipment_router
from app.routes.rentals import router as rentals_router
from app.routes.tracking import router as tracking_router
from app.routes.ai_proxy import router as ai_proxy_router
from app.routes.notifications import router as notifications_router
from app.routes.profiles import router as profiles_router

app.include_router(auth_router)
app.include_router(equipment_router)
app.include_router(rentals_router)
app.include_router(tracking_router)
app.include_router(ai_proxy_router)
app.include_router(notifications_router)
app.include_router(profiles_router)

@app.get("/")
async def root():
    return {
        "message": "Welcome to the Cat Rental Platform Core API",
        "status": "online",
        "database": "connected" if MongoDB.db is not None else "disconnected"
    }

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=settings.PORT, reload=True)
