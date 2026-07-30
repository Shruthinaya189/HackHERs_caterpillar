from fastapi import APIRouter, Depends, HTTPException, Query, status
from app.models.schemas import RentalCreate, RentalResponse, RentalStatus
from app.middleware.auth import RoleChecker, get_current_user
from app.config.db import get_db
from datetime import datetime
from typing import List, Optional
import uuid

router = APIRouter(prefix="/api/rentals", tags=["Rental Operations"])

# Access controls
dealer_only = RoleChecker(["dealer", "admin"])
consumer_only = RoleChecker(["consumer"])

@router.get("", response_model=List[RentalResponse])
async def list_rentals(current_user: dict = Depends(get_current_user)):
    db = get_db()
    query = {}
    
    # Consumers can only see their own rentals
    if current_user.get("role") == "consumer":
        query["consumer_id"] = current_user.get("id")
        
    cursor = db.rentals.find(query)
    results = []
    async for doc in cursor:
        doc["id"] = doc["_id"]
        results.append(doc)
    return results

@router.post("", response_model=RentalResponse, status_code=status.HTTP_201_CREATED)
async def create_booking_request(
    booking: RentalCreate,
    current_user: dict = Depends(consumer_only)
):
    db = get_db()
    
    # 1. Check if equipment is available
    eq = await db.equipment.find_one({"_id": booking.equipment_id})
    if not eq:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Equipment {booking.equipment_id} not found"
        )
    if eq.get("status") != "Available":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Equipment {booking.equipment_id} is currently {eq.get('status')} and not available for booking"
        )
        
    # 2. Save rental record
    rental_id = f"RNT-{str(uuid.uuid4())[:8].upper()}"
    total_cost = booking.total_days * booking.daily_rate
    
    new_rental = {
        "_id": rental_id,
        "equipment_id": booking.equipment_id,
        "consumer_id": current_user.get("id"),
        "consumer_name": current_user.get("name"),
        "site_id": booking.site_id,
        "start_date": booking.start_date,
        "end_date": booking.end_date,
        "actual_end_date": None,
        "status": RentalStatus.PENDING.value,
        "daily_rate": booking.daily_rate,
        "total_cost": total_cost,
        "penalty_paid": 0.0,
        "trust_score_impact": 0,
        "created_at": datetime.utcnow()
    }
    
    await db.rentals.insert_one(new_rental)
    
    # 3. Mark equipment as Reserved
    await db.equipment.update_one(
        {"_id": booking.equipment_id},
        {"$set": {"status": "Reserved", "site_id": booking.site_id}}
    )
    
    new_rental["id"] = rental_id
    return new_rental

@router.post("/{rental_id}/approve", response_model=RentalResponse)
async def approve_booking(
    rental_id: str,
    current_user: dict = Depends(dealer_only)
):
    db = get_db()
    rental = await db.rentals.find_one({"_id": rental_id})
    if not rental:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Rental request {rental_id} not found"
        )
        
    if rental.get("status") != RentalStatus.PENDING.value:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Rental request is not pending (current status: {rental.get('status')})"
        )
        
    # Approve
    await db.rentals.update_one(
        {"_id": rental_id},
        {"$set": {"status": RentalStatus.APPROVED.value}}
    )
    
    # Set equipment status to In-Use
    await db.equipment.update_one(
        {"_id": rental.get("equipment_id")},
        {"$set": {
            "status": "In-Use",
            "check_out_date": datetime.utcnow().strftime("%Y-%m-%d")
        }}
    )
    
    updated = await db.rentals.find_one({"_id": rental_id})
    updated["id"] = rental_id
    return updated

@router.post("/{rental_id}/decline")
async def decline_booking(
    rental_id: str,
    current_user: dict = Depends(dealer_only)
):
    db = get_db()
    rental = await db.rentals.find_one({"_id": rental_id})
    if not rental:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Rental request {rental_id} not found"
        )
        
    # Set equipment back to Available
    await db.equipment.update_one(
        {"_id": rental.get("equipment_id")},
        {"$set": {"status": "Available", "site_id": "NULL"}}
    )
    
    # Remove booking request
    await db.rentals.delete_one({"_id": rental_id})
    return {"message": f"Rental request {rental_id} declined and equipment released"}

@router.post("/{rental_id}/return", response_model=RentalResponse)
async def return_rental_equipment(
    rental_id: str,
    damage_severity: str = Query("none", description="none, minor, or major"),
    current_user: dict = Depends(dealer_only)
):
    db = get_db()
    rental = await db.rentals.find_one({"_id": rental_id})
    if not rental:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Rental transaction {rental_id} not found"
        )
        
    if rental.get("status") not in [RentalStatus.APPROVED.value, RentalStatus.IN_USE.value]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot return equipment. Transaction status is {rental.get('status')}"
        )
        
    # Calculate penalty fees
    penalty = 0.0
    trust_impact = 0
    today = datetime.utcnow()
    
    try:
        expected_end = datetime.strptime(rental.get("end_date"), "%Y-%m-%d")
    except ValueError:
        expected_end = today
        
    # Late return penalty logic (1.5x daily rate per late day)
    if today > expected_end:
        late_days = (today - expected_end).days
        if late_days > 0:
            penalty += late_days * (rental.get("daily_rate") * 1.5)
            trust_impact -= late_days * 2
            
    # Damage severity logic
    if damage_severity == "minor":
        penalty += 1500.0
        trust_impact -= 10
    elif damage_severity == "major":
        penalty += 5000.0
        trust_impact -= 25
        
    # Update rental
    await db.rentals.update_one(
        {"_id": rental_id},
        {
            "$set": {
                "status": RentalStatus.RETURNED.value,
                "actual_end_date": today.strftime("%Y-%m-%d"),
                "penalty_paid": penalty,
                "trust_score_impact": trust_impact
            }
        }
    )
    
    # Restore equipment to catalog
    await db.equipment.update_one(
        {"_id": rental.get("equipment_id")},
        {
            "$set": {
                "status": "Available",
                "site_id": "NULL",
                "last_operator_id": "NULL",
                "check_in_date": today.strftime("%Y-%m-%d")
            }
        }
    )
    
    # Penalize/reward consumer trust score
    consumer = await db.users.find_one({"_id": rental.get("consumer_id")})
    if consumer:
        current_score = consumer.get("trust_score", 100) or 100
        new_score = max(min(current_score + (2 if trust_impact == 0 else trust_impact), 100), 20)
        await db.users.update_one(
            {"_id": rental.get("consumer_id")},
            {"$set": {"trust_score": new_score}}
        )
        
    # Create notification for penalties if any
    if penalty > 0:
        await db.notifications.insert_one({
            "_id": f"ALT-{str(uuid.uuid4())[:8].upper()}",
            "user_id": rental.get("consumer_id"),
            "equipment_id": rental.get("equipment_id"),
            "type": "Penalty Alert",
            "message": f"Rental {rental_id} returned with ${penalty} in penalties (Late/Damage). Trust score adjusted.",
            "severity": "warning",
            "read": False,
            "created_at": datetime.utcnow()
        })
        
    updated = await db.rentals.find_one({"_id": rental_id})
    updated["id"] = rental_id
    return updated
