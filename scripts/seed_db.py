"""
Database Seed Script - seeds MongoDB Atlas with demo equipment, users and rentals.
Run from project root: python scripts/seed_db.py
Safe to re-run (upserts, not duplicates).
"""
import asyncio
import sys
import os
from datetime import datetime

# Load env from backend
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'backend'))
from app.config.env import settings
from app.middleware.auth import get_password_hash
import motor.motor_asyncio

MONGO_URI = settings.MONGODB_URI
DB_NAME = settings.DATABASE_NAME

EQUIPMENT = [
    {
        "_id": "EQX1001",
        "type": "Excavator",
        "site_id": "S003",
        "check_in_date": "2025-04-01",
        "check_out_date": "2025-04-16",
        "engine_hours_per_day": 1.5,
        "idle_hours_per_day": 10.0,
        "total_engine_hours": 3200.0,
        "fuel_consumed_l_day": 45.0,
        "engine_temp_c": 82.0,
        "hydraulic_pressure_psi": 3500.0,
        "vibration_level_hz": 10.5,
        "health_score": 87.0,
        "capacity_tons": 25.0,
        "rental_days": 15,
        "last_operator_id": "OP101",
        "status": "Available",
        "fuel_level": 68,
        "temperature": 82,
        "lat": 11.02,
        "lng": 77.01,
        "daily_rate": 450,
        "image": "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=500&auto=format&fit=crop&q=60",
        "description": "CAT 320 Medium Hydraulic Excavator. Perfect for bulk earthmoving, heavy trenching, and general construction excavations.",
        "geofence_status": "In-Bounds",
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
        "total_engine_hours": 1200.0,
        "fuel_consumed_l_day": 20.0,
        "engine_temp_c": 20.0,
        "hydraulic_pressure_psi": 0.0,
        "vibration_level_hz": 2.0,
        "health_score": 95.0,
        "capacity_tons": 50.0,
        "rental_days": 20,
        "last_operator_id": "NULL",
        "status": "Available",
        "fuel_level": 100,
        "temperature": 20,
        "lat": 11.04,
        "lng": 77.03,
        "daily_rate": 950,
        "image": "https://images.unsplash.com/photo-1541625602330-2277a4c46182?w=500&auto=format&fit=crop&q=60",
        "description": "CAT TL1255 Telehandler/Crane hybrid. Outstanding lift capacity and reach height for placing heavy structures and materials.",
        "geofence_status": "In-Bounds",
        "created_at": datetime.utcnow()
    },
    {
        "_id": "EQX1003",
        "type": "Bulldozer",
        "site_id": "S002",
        "check_in_date": "2025-02-15",
        "check_out_date": "2025-02-11",
        "engine_hours_per_day": 7.5,
        "idle_hours_per_day": 0.5,
        "total_engine_hours": 5800.0,
        "fuel_consumed_l_day": 78.0,
        "engine_temp_c": 91.0,
        "hydraulic_pressure_psi": 4200.0,
        "vibration_level_hz": 18.0,
        "health_score": 64.0,
        "capacity_tons": 40.0,
        "rental_days": 25,
        "last_operator_id": "OP203",
        "status": "Available",
        "fuel_level": 42,
        "temperature": 91,
        "lat": 11.00,
        "lng": 77.00,
        "daily_rate": 600,
        "image": "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=500&auto=format&fit=crop&q=60",
        "description": "CAT D6 Track-Type Tractor / Dozer. Engineered for heavy-duty earth grading, leveling, and site clearing operations.",
        "geofence_status": "In-Bounds",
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
        "total_engine_hours": 1800.0,
        "fuel_consumed_l_day": 35.0,
        "engine_temp_c": 25.0,
        "hydraulic_pressure_psi": 3200.0,
        "vibration_level_hz": 7.0,
        "health_score": 94.0,
        "capacity_tons": 15.0,
        "rental_days": 10,
        "last_operator_id": "OP106",
        "status": "Available",
        "fuel_level": 95,
        "temperature": 25,
        "lat": 11.06,
        "lng": 77.05,
        "daily_rate": 450,
        "image": "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=500&auto=format&fit=crop&q=60",
        "description": "CAT 313 Small Crawler Excavator. Excellent agility and hydraulic power for residential digs, utilities work, and tight sites.",
        "geofence_status": "In-Bounds",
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
        "total_engine_hours": 6200.0,
        "fuel_consumed_l_day": 90.0,
        "engine_temp_c": 88.0,
        "hydraulic_pressure_psi": 4500.0,
        "vibration_level_hz": 22.0,
        "health_score": 58.0,
        "capacity_tons": 55.0,
        "rental_days": 30,
        "last_operator_id": "OP301",
        "status": "Available",
        "fuel_level": 100,
        "temperature": 22,
        "lat": 10.98,
        "lng": 76.99,
        "daily_rate": 600,
        "image": "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=500&auto=format&fit=crop&q=60",
        "description": "CAT D8 Large Crawler Dozer. High horsepower bulk dozer, ideal for mining operations, heavy highway work, and massive earth grading.",
        "geofence_status": "In-Bounds",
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
        "total_engine_hours": 2600.0,
        "fuel_consumed_l_day": 42.0,
        "engine_temp_c": 85.0,
        "hydraulic_pressure_psi": 3800.0,
        "vibration_level_hz": 12.0,
        "health_score": 75.0,
        "capacity_tons": 18.0,
        "rental_days": 18,
        "last_operator_id": "OP114",
        "status": "Available",
        "fuel_level": 51,
        "temperature": 85,
        "lat": 11.03,
        "lng": 77.02,
        "daily_rate": 520,
        "image": "https://images.unsplash.com/photo-1541625602330-2277a4c46182?w=500&auto=format&fit=crop&q=60",
        "description": "CAT 140 Motor Grader. Delivers high-precision grading, road build-out leveling, ditch cutting, and fine-finish modeling.",
        "geofence_status": "In-Bounds",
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
        "total_engine_hours": 4400.0,
        "fuel_consumed_l_day": 15.0,
        "engine_temp_c": 24.0,
        "hydraulic_pressure_psi": 0.0,
        "vibration_level_hz": 2.5,
        "health_score": 82.0,
        "capacity_tons": 35.0,
        "rental_days": 12,
        "last_operator_id": "NULL",
        "status": "Available",
        "fuel_level": 80,
        "temperature": 24,
        "lat": 11.01,
        "lng": 77.00,
        "daily_rate": 450,
        "image": "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=500&auto=format&fit=crop&q=60",
        "description": "CAT 336 Heavy Crawler Excavator. Delivers maximum productivity and fuel efficiency for mining, mass excavations, and heavy infrastructure projects.",
        "geofence_status": "In-Bounds",
        "created_at": datetime.utcnow()
    }
]

DEMO_USERS = [
    {
        "_id": "USER-DEALER-001",
        "email": "dealer@caterpillar.com",
        "hashed_password": get_password_hash("dealer123"),
        "role": "dealer",
        "name": "CAT West Logistics",
        "company": "Caterpillar Inc.",
        "phone": "+1-213-555-0100",
        "trust_score": None,
        "created_at": datetime.utcnow()
    },
    {
        "_id": "USER-CONS-001",
        "email": "consumer@gmail.com",
        "hashed_password": get_password_hash("consumer123"),
        "role": "consumer",
        "name": "Metro Grading Inc",
        "company": "Metro Grading Inc",
        "phone": "+1-213-555-0200",
        "trust_score": 88,
        "created_at": datetime.utcnow()
    }
]

async def seed():
    client = motor.motor_asyncio.AsyncIOMotorClient(MONGO_URI)
    db = client[DB_NAME]

    print(f"\nConnected to MongoDB: {DB_NAME}")
    print("=" * 50)

    # Seed equipment
    print("\n[1/3] Seeding Equipment...")
    eq_inserted = 0
    for eq in EQUIPMENT:
        existing = await db.equipment.find_one({"_id": eq["_id"]})
        if existing:
            await db.equipment.replace_one({"_id": eq["_id"]}, eq)
            print(f"  Updated: {eq['_id']} ({eq['type']})")
        else:
            await db.equipment.insert_one(eq)
            print(f"  Inserted: {eq['_id']} ({eq['type']})")
            eq_inserted += 1
    print(f"  Done: {len(EQUIPMENT)} equipment records seeded")

    # Seed demo users
    print("\n[2/3] Seeding Demo Users...")
    for user in DEMO_USERS:
        existing = await db.users.find_one({"email": user["email"]})
        if not existing:
            await db.users.insert_one(user)
            print(f"  Inserted: {user['email']} ({user['role']})")
        else:
            print(f"  Already exists: {user['email']}")

    # Create MongoDB indexes
    print("\n[3/3] Creating Indexes...")
    await db.equipment.create_index("status")
    await db.equipment.create_index("type")
    await db.rentals.create_index("consumer_id")
    await db.rentals.create_index("status")
    await db.users.create_index("email", unique=True)
    print("  Indexes created")

    print("\n" + "=" * 50)
    print("DATABASE SEEDED SUCCESSFULLY!")
    print(f"  Atlas DB: {DB_NAME}")
    print("  Demo Logins:")
    print("    Dealer -> dealer@caterpillar.com / dealer123")
    print("    Consumer -> consumer@gmail.com / consumer123")
    print("=" * 50)
    client.close()

if __name__ == "__main__":
    asyncio.run(seed())
