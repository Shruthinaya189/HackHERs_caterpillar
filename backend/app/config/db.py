import logging
from motor.motor_asyncio import AsyncIOMotorClient
from app.config.env import settings
from datetime import datetime

logger = logging.getLogger(__name__)

# ─── IN-MEMORY FALLBACK DB (Used if MongoDB Atlas is unreachable) ──────────────
class AsyncInMemoryCollection:
    def __init__(self, name, initial_data=None):
        self.name = name
        self._data = list(initial_data) if initial_data else []

    async def find_one(self, query=None, projection=None):
        query = query or {}
        for doc in self._data:
            match = True
            for k, v in query.items():
                if doc.get(k) != v:
                    match = False
                    break
            if match:
                return dict(doc)
        return None

    def find(self, query=None, projection=None):
        query = query or {}
        matched = []
        for doc in self._data:
            match = True
            for k, v in query.items():
                if k == "$or" and isinstance(v, list):
                    or_match = any(all(doc.get(sub_k) == sub_v for sub_k, sub_v in cond.items()) for cond in v)
                    if not or_match:
                        match = False
                        break
                elif doc.get(k) != v:
                    match = False
                    break
            if match:
                matched.append(dict(doc))

        class AsyncCursor:
            def __init__(self, items):
                self.items = items
            def sort(self, key, direction=1):
                return self
            async def to_list(self, length=1000):
                return self.items[:length]

        return AsyncCursor(matched)

    async def insert_one(self, document):
        doc = dict(document)
        if "_id" not in doc:
            doc["_id"] = doc.get("id") or f"doc_{len(self._data)+1}"
        self._data.append(doc)
        class InsertResult:
            inserted_id = doc["_id"]
        return InsertResult()

    async def update_one(self, filter_query, update_doc):
        target = await self.find_one(filter_query)
        if target:
            idx = next(i for i, d in enumerate(self._data) if d.get("_id") == target.get("_id") or d.get("id") == target.get("id"))
            if "$set" in update_doc:
                self._data[idx].update(update_doc["$set"])
            class UpdateResult:
                modified_count = 1
            return UpdateResult()
        class UpdateResult:
            modified_count = 0
        return UpdateResult()

    async def delete_one(self, filter_query):
        target = await self.find_one(filter_query)
        if target:
            self._data = [d for d in self._data if d.get("_id") != target.get("_id") and d.get("id") != target.get("id")]
            class DeleteResult:
                deleted_count = 1
            return DeleteResult()
        class DeleteResult:
            deleted_count = 0
        return DeleteResult()

    async def count_documents(self, query=None):
        res = await self.find(query).to_list(10000)
        return len(res)

    async def create_index(self, keys, **kwargs):
        pass

class AsyncInMemoryDB:
    def __init__(self):
        self.name = "smart_rental_tracking (InMemory Fallback)"
        self.equipment = AsyncInMemoryCollection("equipment", SEED_EQUIPMENT)
        self.users = AsyncInMemoryCollection("users", SEED_USERS)
        self.rentals = AsyncInMemoryCollection("rentals", [])
        self.tracking_logs = AsyncInMemoryCollection("tracking_logs", [])
        self.notifications = AsyncInMemoryCollection("notifications", [])
        self.consumer_profiles = AsyncInMemoryCollection("consumer_profiles", [])
        self.dealer_profiles = AsyncInMemoryCollection("dealer_profiles", [])

    def __getitem__(self, item):
        if not hasattr(self, item):
            setattr(self, item, AsyncInMemoryCollection(item))
        return getattr(self, item)

# ─── SEED DATA FOR FALLBACK ───────────────────────────────────────────────────
SEED_EQUIPMENT = [
    { "_id": "EQX1001", "id": "EQX1001", "type": "Excavator", "capacity_tons": 25.0, "daily_rate": 450.0, "status": "Available", "fuel_level": 68, "engine_temp_c": 82, "health_score": 87.0, "lat": 11.02, "lng": 77.01, "engine_hours_per_day": 1.5, "idle_hours_per_day": 10.0, "total_engine_hours": 3200.0, "fuel_consumed_l_day": 45.0, "hydraulic_pressure_psi": 3500.0, "vibration_level_hz": 10.5, "description": "CAT 320 Medium Hydraulic Excavator.", "image": "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=500&auto=format&fit=crop&q=60" },
    { "_id": "EQX1002", "id": "EQX1002", "type": "Crane", "capacity_tons": 50.0, "daily_rate": 950.0, "status": "Available", "fuel_level": 100, "engine_temp_c": 20, "health_score": 95.0, "lat": 11.04, "lng": 77.03, "engine_hours_per_day": 0.0, "idle_hours_per_day": 11.0, "total_engine_hours": 1200.0, "fuel_consumed_l_day": 20.0, "hydraulic_pressure_psi": 0.0, "vibration_level_hz": 2.0, "description": "CAT TL1255 Telehandler/Crane hybrid.", "image": "https://images.unsplash.com/photo-1541625602330-2277a4c46182?w=500&auto=format&fit=crop&q=60" },
    { "_id": "EQX1003", "id": "EQX1003", "type": "Bulldozer", "capacity_tons": 40.0, "daily_rate": 600.0, "status": "Available", "fuel_level": 42, "engine_temp_c": 91, "health_score": 64.0, "lat": 11.00, "lng": 77.00, "engine_hours_per_day": 7.5, "idle_hours_per_day": 0.5, "total_engine_hours": 5800.0, "fuel_consumed_l_day": 78.0, "hydraulic_pressure_psi": 4200.0, "vibration_level_hz": 18.0, "description": "CAT D6 Track-Type Tractor / Dozer.", "image": "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=500&auto=format&fit=crop&q=60" },
    { "_id": "EQX1004", "id": "EQX1004", "type": "Excavator", "capacity_tons": 15.0, "daily_rate": 450.0, "status": "Available", "fuel_level": 95, "engine_temp_c": 25, "health_score": 94.0, "lat": 11.06, "lng": 77.05, "engine_hours_per_day": 2.0, "idle_hours_per_day": 9.0, "total_engine_hours": 1800.0, "fuel_consumed_l_day": 35.0, "hydraulic_pressure_psi": 3200.0, "vibration_level_hz": 7.0, "description": "CAT 313 Small Crawler Excavator.", "image": "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=500&auto=format&fit=crop&q=60" },
    { "_id": "EQX1005", "id": "EQX1005", "type": "Bulldozer", "capacity_tons": 55.0, "daily_rate": 600.0, "status": "Available", "fuel_level": 100, "engine_temp_c": 22, "health_score": 58.0, "lat": 10.98, "lng": 76.99, "engine_hours_per_day": 8.0, "idle_hours_per_day": 0.0, "total_engine_hours": 6200.0, "fuel_consumed_l_day": 90.0, "hydraulic_pressure_psi": 4500.0, "vibration_level_hz": 22.0, "description": "CAT D8 Large Crawler Dozer.", "image": "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=500&auto=format&fit=crop&q=60" },
    { "_id": "EQX1006", "id": "EQX1006", "type": "Grader", "capacity_tons": 18.0, "daily_rate": 520.0, "status": "Available", "fuel_level": 51, "engine_temp_c": 85, "health_score": 75.0, "lat": 11.03, "lng": 77.02, "engine_hours_per_day": 3.0, "idle_hours_per_day": 6.0, "total_engine_hours": 2600.0, "fuel_consumed_l_day": 42.0, "hydraulic_pressure_psi": 3800.0, "vibration_level_hz": 12.0, "description": "CAT 140 Motor Grader.", "image": "https://images.unsplash.com/photo-1541625602330-2277a4c46182?w=500&auto=format&fit=crop&q=60" },
    { "_id": "EQX1007", "id": "EQX1007", "type": "Excavator", "capacity_tons": 35.0, "daily_rate": 450.0, "status": "Available", "fuel_level": 80, "engine_temp_c": 24, "health_score": 82.0, "lat": 11.01, "lng": 77.00, "engine_hours_per_day": 0.0, "idle_hours_per_day": 12.0, "total_engine_hours": 4400.0, "fuel_consumed_l_day": 15.0, "hydraulic_pressure_psi": 0.0, "vibration_level_hz": 2.5, "description": "CAT 336 Heavy Crawler Excavator.", "image": "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=500&auto=format&fit=crop&q=60" }
]

SEED_USERS = [
    { "_id": "USR-DEALER-001", "email": "dealer@caterpillar.com", "name": "Caterpillar West Dealer", "role": "dealer", "hashed_password": "dealer123_hash" },
    { "_id": "USR-CONS-001", "email": "consumer@gmail.com", "name": "LA Builders Group", "role": "consumer", "hashed_password": "consumer123_hash", "trust_score": 88 }
]

# ─── MONGO DB MANAGER ─────────────────────────────────────────────────────────
class MongoDB:
    client: AsyncIOMotorClient = None
    db = None

    @classmethod
    async def connect_to_database(cls):
        safe_uri = settings.MONGODB_URI
        if "@" in safe_uri:
            safe_uri = safe_uri.split("@")[-1]
        logger.info(f"Connecting to MongoDB Cluster: {safe_uri}...")

        try:
            # Use 5 second timeout so app doesn't hang if network/IP is blocked
            cls.client = AsyncIOMotorClient(settings.MONGODB_URI, serverSelectionTimeoutMS=5000)
            await cls.client.admin.command('ping')
            cls.db = cls.client[settings.DATABASE_NAME]
            logger.info(f"✅ Connected to MongoDB Atlas database: {cls.db.name}")
        except Exception as e:
            logger.warning(f"⚠️ MongoDB Atlas connection unavailable ({e}). Initializing In-Memory DB Fallback.")
            cls.db = AsyncInMemoryDB()
            logger.info("✅ In-Memory Database Fallback Active (Pre-populated with 7 Equipment & Demo Users).")

    @classmethod
    async def close_database_connection(cls):
        if cls.client:
            cls.client.close()
            logger.info("MongoDB connection closed.")

from fastapi import HTTPException, status

def get_db():
    if MongoDB.db is None:
        # Fallback safeguard
        MongoDB.db = AsyncInMemoryDB()
    return MongoDB.db
