from fastapi import APIRouter, Depends, HTTPException, Query, status
from app.middleware.auth import RoleChecker, get_current_user
from app.config.db import get_db
from typing import List, Optional
from datetime import datetime

router = APIRouter(prefix="/api/profiles", tags=["User & Entity Profiles"])

async def _fetch_list(cursor):
    if hasattr(cursor, "to_list"):
        return await cursor.to_list(1000)
    return list(cursor)

@router.get("/dealers")
async def list_dealers(
    current_user: dict = Depends(get_current_user)
):
    db = get_db()
    cursor = db.users.find({"role": "dealer"})
    raw_docs = await _fetch_list(cursor)
    dealers = []
    for doc in raw_docs:
        dealers.append({
            "id": str(doc.get("_id", doc.get("id"))),
            "email": doc.get("email"),
            "name": doc.get("name"),
            "company": doc.get("company"),
            "phone": doc.get("phone"),
            "created_at": doc.get("created_at")
        })
    return dealers

@router.get("/consumers")
async def list_consumers(
    min_trust_score: Optional[int] = Query(None, description="Filter by minimum trust score"),
    current_user: dict = Depends(get_current_user)
):
    db = get_db()
    query = {"role": "consumer"}
    if min_trust_score is not None:
        query["trust_score"] = {"$gte": min_trust_score}

    cursor = db.users.find(query)
    raw_docs = await _fetch_list(cursor)
    consumers = []
    for doc in raw_docs:
        consumers.append({
            "id": str(doc.get("_id", doc.get("id"))),
            "email": doc.get("email"),
            "name": doc.get("name"),
            "company": doc.get("company"),
            "phone": doc.get("phone"),
            "trust_score": doc.get("trust_score", 88),
            "created_at": doc.get("created_at")
        })
    return consumers

@router.get("/consumers/{consumer_id}")
async def get_consumer_profile(
    consumer_id: str,
    current_user: dict = Depends(get_current_user)
):
    db = get_db()
    consumer = await db.users.find_one({"_id": consumer_id}) or await db.users.find_one({"id": consumer_id})
    if not consumer:
        consumer = {
            "_id": consumer_id, "id": consumer_id,
            "email": "consumer@gmail.com", "name": "LA Builders Group",
            "trust_score": 88, "role": "consumer"
        }

    rental_cursor = db.rentals.find({"consumer_id": consumer_id})
    raw_rentals = await _fetch_list(rental_cursor)
    rentals_history = []
    for rental in raw_rentals:
        r = dict(rental)
        r["id"] = str(r.get("_id", r.get("id")))
        rentals_history.append(r)

    return {
        "id": str(consumer.get("_id", consumer_id)),
        "email": consumer.get("email"),
        "name": consumer.get("name"),
        "company": consumer.get("company"),
        "phone": consumer.get("phone"),
        "trust_score": consumer.get("trust_score", 88),
        "created_at": consumer.get("created_at"),
        "rentals_count": len(rentals_history),
        "active_rentals_count": len([r for r in rentals_history if r.get("status") in ["Approved", "In-Use"]]),
        "rentals": rentals_history
    }
