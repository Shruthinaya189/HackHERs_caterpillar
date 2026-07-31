import asyncio
import logging
from datetime import datetime
from passlib.context import CryptContext
from motor.motor_asyncio import AsyncIOMotorClient
from app.config.env import settings

# Setup simple logger
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("seed")

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Hashing helper
def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

# Pre-seeded CAT Equipment Data directly from the problem statement
EQUIPMENT_SEED = [
    {
        "_id": "EQX1001",
        "type": "Excavator",
        "site_id": "S003",
        "check_in_date": "2025-04-01",
        "check_out_date": "2025-04-16",
        "engine_hours_per_day": 1.5,
        "idle_hours_per_day": 10.0,
        "rental_days": 15,
        "last_operator_id": "OP101",
        "status": "In-Use",
        "fuel_level": 68,
        "temperature": 82.0,
        "lat": 34.0522,
        "lng": -118.2437,
        "daily_rate": 450.0,
        "image": "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=500&auto=format&fit=crop&q=60",
        "description": "CAT 320 Medium Hydraulic Excavator. Perfect for bulk earthmoving, heavy trenching, and general construction excavations.",
        "created_at": datetime.utcnow()
    },
    {
        "_id": "EQX1002",
        "type": "Crane",
        "site_id": "NULL",
        "check_in_date": "2025-03-10",
        "check_out_date": "2025-03-30",
        "engine_hours_per_day": 0.0,
        "idle_hours_per_day": 11.0,
        "rental_days": 20,
        "last_operator_id": "NULL",
        "status": "Available",
        "fuel_level": 100,
        "temperature": 20.0,
        "lat": 34.0722,
        "lng": -118.2637,
        "daily_rate": 950.0,
        "image": "https://images.unsplash.com/photo-1541625602330-2277a4c46182?w=500&auto=format&fit=crop&q=60",
        "description": "CAT TL1255 Telehandler/Crane hybrid. Outstanding lift capacity and reach height for placing heavy structures and materials.",
        "created_at": datetime.utcnow()
    },
    {
        "_id": "EQX1003",
        "type": "Bulldozer",
        "site_id": "S002",
        "check_in_date": "2025-02-15",
        "check_out_date": "2025-02-11", # Overdue Return Date
        "engine_hours_per_day": 7.5,
        "idle_hours_per_day": 0.5,
        "rental_days": 25,
        "last_operator_id": "OP203",
        "status": "In-Use",
        "fuel_level": 42,
        "temperature": 91.0,
        "lat": 34.0322,
        "lng": -118.2237,
        "daily_rate": 600.0,
        "image": "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=500&auto=format&fit=crop&q=60",
        "description": "CAT D6 Track-Type Tractor / Dozer. Engineered for heavy-duty earth grading, leveling, and site clearing operations.",
        "created_at": datetime.utcnow()
    },
    {
        "_id": "EQX1004",
        "type": "Excavator",
        "site_id": "S004",
        "check_in_date": "2025-05-05",
        "check_out_date": "2025-05-15",
        "engine_hours_per_day": 2.0,
        "idle_hours_per_day": 9.0,
        "rental_days": 10,
        "last_operator_id": "OP106",
        "status": "Available",
        "fuel_level": 95,
        "temperature": 25.0,
        "lat": 34.0922,
        "lng": -118.2937,
        "daily_rate": 450.0,
        "image": "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=500&auto=format&fit=crop&q=60",
        "description": "CAT 313 Small Crawler Excavator. Excellent agility and hydraulic power for residential digs, utilities work, and tight sites.",
        "created_at": datetime.utcnow()
    },
    {
        "_id": "EQX1005",
        "type": "Bulldozer",
        "site_id": "S006",
        "check_in_date": "2025-01-01",
        "check_out_date": "2025-01-31",
        "engine_hours_per_day": 8.0,
        "idle_hours_per_day": 0.0,
        "rental_days": 30,
        "last_operator_id": "OP301",
        "status": "Available",
        "fuel_level": 100,
        "temperature": 22.0,
        "lat": 34.0122,
        "lng": -118.2037,
        "daily_rate": 600.0,
        "image": "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=500&auto=format&fit=crop&q=60",
        "description": "CAT D8 Large Crawler Dozer. High horse-power bulk dozer, ideal for mining operations, heavy highway work, and massive earth grading.",
        "created_at": datetime.utcnow()
    },
    {
        "_id": "EQX1006",
        "type": "Grader",
        "site_id": "S001",
        "check_in_date": "2025-04-05",
        "check_out_date": "2025-04-23",
        "engine_hours_per_day": 3.0,
        "idle_hours_per_day": 6.0,
        "rental_days": 18,
        "last_operator_id": "OP114",
        "status": "In-Use",
        "fuel_level": 51,
        "temperature": 85.0,
        "lat": 34.0822,
        "lng": -118.2837,
        "daily_rate": 520.0,
        "image": "https://images.unsplash.com/photo-1541625602330-2277a4c46182?w=500&auto=format&fit=crop&q=60",
        "description": "CAT 140 Motor Grader. Delivers high-precision grading, road build-out leveling, ditch cutting, and fine-finish modeling.",
        "created_at": datetime.utcnow()
    },
    {
        "_id": "EQX1007",
        "type": "Excavator",
        "site_id": "NULL",
        "check_in_date": "2025-03-20",
        "check_out_date": "2025-04-01",
        "engine_hours_per_day": 0.0,
        "idle_hours_per_day": 12.0,
        "rental_days": 12,
        "last_operator_id": "NULL",
        "status": "Available",
        "fuel_level": 80,
        "temperature": 24.0,
        "lat": 34.0422,
        "lng": -118.2337,
        "daily_rate": 450.0,
        "image": "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=500&auto=format&fit=crop&q=60",
        "description": "CAT 336 Heavy Crawler Excavator. Delivers maximum productivity and fuel efficiency for mining, mass excavations, and heavy infrastructure projects.",
        "created_at": datetime.utcnow()
    }
]

async def seed_database():
    logger.info("Connecting to MongoDB for seeding...")
    client = AsyncIOMotorClient(settings.MONGODB_URI)
    db = client[settings.DATABASE_NAME]

    logger.info("Dropping existing collections for clean seed...")
    await db.users.drop()
    await db.equipment.drop()
    await db.rentals.drop()
    await db.notifications.drop()
    await db.telemetry.drop()
    await db.maintenance.drop()

    # Create Geospatial index for nearby allocation queries
    logger.info("Creating geospatial index on equipment...")
    await db.equipment.create_index([("lat", "2d"), ("lng", "2d")]) # Simple 2d index or 2dsphere
    await db.equipment.create_index([("location", "2dsphere")], sparse=True)

    # 1. Seed Users (Dealers & Consumers)
    logger.info("Seeding Users...")
    hashed_pass = get_password_hash("cat123")
    
    users_to_insert = [
        {
            "_id": "USER-D101",
            "email": "dealer@caterpillar.com",
            "hashed_password": hashed_pass,
            "role": "dealer",
            "name": "CAT Authorized Dealer #402",
            "company": "Caterpillar West Logistics",
            "phone": "+1-800-555-0199",
            "trust_score": None,
            "created_at": datetime.utcnow()
        },
        {
            "_id": "USER-C201",
            "email": "contractor@gmail.com",
            "hashed_password": hash_pass,
            "role": "consumer",
            "name": "Metro Grading Inc (Operator OP203)",
            "company": "Metro Grading & Excavation",
            "phone": "+1-213-555-0142",
            "trust_score": 88,
            "created_at": datetime.utcnow()
        }
    ]
    await db.users.insert_many(users_to_insert)

    # 2. Seed Equipment
    logger.info("Seeding Equipment...")
    await db.equipment.insert_many(EQUIPMENT_SEED)

    # 3. Seed Rentals
    logger.info("Seeding Rentals...")
    rentals_to_insert = [
        {
            "_id": "RNT-9901",
            "equipment_id": "EQX1001",
            "consumer_id": "USER-C201",
            "consumer_name": "Metro Grading Inc",
            "site_id": "S003",
            "start_date": "2025-04-01",
            "end_date": "2025-04-16",
            "actual_end_date": None,
            "status": "In-Use",
            "daily_rate": 450.0,
            "total_cost": 6750.0,
            "penalty_paid": 0.0,
            "trust_score_impact": 0,
            "created_at": datetime.utcnow()
        },
        {
            "_id": "RNT-9903",
            "equipment_id": "EQX1003",
            "consumer_id": "USER-C201",
            "consumer_name": "Metro Grading Inc",
            "site_id": "S002",
            "start_date": "2025-02-15",
            "end_date": "2025-02-11", # Overdue Return
            "actual_end_date": None,
            "status": "In-Use",
            "daily_rate": 600.0,
            "total_cost": 15000.0,
            "penalty_paid": 0.0,
            "trust_score_impact": -5,
            "created_at": datetime.utcnow()
        },
        {
            "_id": "RNT-9906",
            "equipment_id": "EQX1006",
            "consumer_id": "USER-C201",
            "consumer_name": "Metro Grading Inc",
            "site_id": "S001",
            "start_date": "2025-04-05",
            "end_date": "2025-04-23",
            "actual_end_date": None,
            "status": "In-Use",
            "daily_rate": 520.0,
            "total_cost": 9360.0,
            "penalty_paid": 0.0,
            "trust_score_impact": 0,
            "created_at": datetime.utcnow()
        }
    ]
    await db.rentals.insert_many(rentals_to_insert)

    # 4. Seed Alerts/Notifications
    logger.info("Seeding Notifications...")
    notifications_to_insert = [
        {
            "_id": "ALT-001",
            "user_id": "USER-D101",
            "equipment_id": "EQX1003",
            "type": "Overdue Alert",
            "message": "Equipment EQX1003 (Bulldozer) is overdue. Expected return date was 2025-02-11.",
            "severity": "danger",
            "read": False,
            "created_at": datetime.utcnow()
        },
        {
            "_id": "ALT-002",
            "user_id": "USER-D101",
            "equipment_id": "EQX1001",
            "type": "Excessive Idle Alert",
            "message": "Equipment EQX1001 (Excavator) is recording 10 idle hours per day, exceeding typical limits.",
            "severity": "warning",
            "read": False,
            "created_at": datetime.utcnow()
        }
    ]
    await db.notifications.insert_many(notifications_to_insert)

    logger.info("Database seeding successfully completed!")
    client.close()

if __name__ == "__main__":
    asyncio.run(seed_database())
