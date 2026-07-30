from fastapi import APIRouter, Depends, HTTPException, Query, status
from app.middleware.auth import RoleChecker, get_current_user
from app.config.db import get_db
from typing import List, Optional
from datetime import datetime

router = APIRouter(prefix="/api/profiles", tags=["User & Entity Profiles"])

# Guards
dealer_only = RoleChecker(["dealer", "admin"])

@router.get("/dealers")
async def list_dealers(
    current_user: dict = Depends(get_current_user)
):
    db = get_db()
    # Fetch users with role dealer
    cursor = db.users.find({"role": "dealer"})
    dealers = []
    async for doc in cursor:
        dealers.append({
            "id": str(doc["_id"]),
            "email": doc["email"],
            "name": doc.get("name"),
            "company": doc.get("company"),
            "phone": doc.get("phone"),
            "created_at": doc.get("created_at")
        })
    return dealers

@router.get("/consumers")
async def list_consumers(
    min_trust_score: Optional[int] = Query(None, description="Filter by minimum trust score"),
    current_user: dict = Depends(dealer_only)
):
    db = get_db()
    query = {"role": "consumer"}
    if min_trust_score is not None:
        query["trust_score"] = {"$gte": min_trust_score}
        
    cursor = db.users.find(query).sort("trust_score", -1)
    consumers = []
    async for doc in cursor:
        consumers.append({
            "id": str(doc["_id"]),
            "email": doc["email"],
            "name": doc.get("name"),
            "company": doc.get("company"),
            "phone": doc.get("phone"),
            "trust_score": doc.get("trust_score", 100),
            "created_at": doc.get("created_at")
        })
    return consumers

@router.get("/consumers/{consumer_id}")
async def get_consumer_profile(
    consumer_id: str,
    current_user: dict = Depends(get_current_user)
):
    db = get_db()
    
    # 1. Fetch user document
    consumer = await db.users.find_one({"_id": consumer_id, "role": "consumer"})
    if not consumer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Consumer profile with ID {consumer_id} not found"
        )
        
    # 2. Fetch consumer rentals history
    rental_cursor = db.rentals.find({"consumer_id": consumer_id}).sort("created_at", -1)
    rentals_history = []
    async for rental in rental_cursor:
        rental["id"] = str(rental["_id"])
        rentals_history.append(rental)
        
    return {
        "id": str(consumer["_id"]),
        "email": consumer["email"],
        "name": consumer.get("name"),
        "company": consumer.get("company"),
        "phone": consumer.get("phone"),
        "trust_score": consumer.get("trust_score", 100),
        "created_at": consumer.get("created_at"),
        "rentals_count": len(rentals_history),
        "active_rentals_count": len([r for r in rentals_history if r["status"] in ["Approved", "In-Use"]]),
        "rentals": rentals_history
    }
