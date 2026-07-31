from fastapi import APIRouter, Depends, HTTPException, Query, status
from app.models.schemas import EquipmentCreate, EquipmentResponse, EquipmentUpdate
from app.middleware.auth import RoleChecker, get_current_user
from app.config.db import get_db
from datetime import datetime
from typing import List, Optional

router = APIRouter(prefix="/api/equipment", tags=["Equipment Catalog"])

# Role guard dependencies
dealer_only = RoleChecker(["dealer", "admin"])

async def _fetch_list(cursor):
    if hasattr(cursor, "to_list"):
        return await cursor.to_list(1000)
    return list(cursor)

@router.get("", response_model=List[EquipmentResponse])
async def get_all_equipment(
    type: Optional[str] = None,
    status: Optional[str] = None,
    search: Optional[str] = None
):
    db = get_db()
    query = {}

    if type and type != "All":
        query["type"] = type
    if status:
        query["status"] = status
    if search:
        query["$or"] = [
            {"type": {"$regex": search, "$options": "i"}},
            {"_id": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}},
        ]

    cursor = db.equipment.find(query)
    raw_results = await _fetch_list(cursor)
    results = []
    for doc in raw_results:
        d = dict(doc)
        d["id"] = d.get("_id", d.get("id"))
        results.append(d)
    return results

@router.get("/nearby", response_model=List[EquipmentResponse])
async def get_nearby_equipment(
    lat: float = Query(..., description="Latitude of client project site"),
    lng: float = Query(..., description="Longitude of client project site"),
    max_distance_miles: float = Query(50.0, description="Search radius in miles"),
    type: Optional[str] = None
):
    db = get_db()
    query = {
        "status": "Available",
        "lat": {"$exists": True},
        "lng": {"$exists": True}
    }
    if type:
        query["type"] = type

    cursor = db.equipment.find(query)
    raw_results = await _fetch_list(cursor)
    results = []

    import math
    for doc in raw_results:
        d = dict(doc)
        d["id"] = d.get("_id", d.get("id"))
        eq_lat, eq_lng = d.get("lat", 0), d.get("lng", 0)
        rad_lat1, rad_lng1 = math.radians(lat), math.radians(lng)
        rad_lat2, rad_lng2 = math.radians(eq_lat), math.radians(eq_lng)
        d_lat = rad_lat2 - rad_lat1
        d_lng = rad_lng2 - rad_lng1

        a = math.sin(d_lat / 2)**2 + math.cos(rad_lat1) * math.cos(rad_lat2) * math.sin(d_lng / 2)**2
        c = 2 * math.asin(math.sqrt(a))
        distance_miles = c * 3958.8

        if distance_miles <= max_distance_miles:
            d["distance_miles"] = round(distance_miles, 2)
            results.append(d)

    results.sort(key=lambda x: x.get("distance_miles", 9999))
    return results

@router.get("/{equipment_id}", response_model=EquipmentResponse)
async def get_equipment_detail(equipment_id: str):
    db = get_db()
    doc = await db.equipment.find_one({"_id": equipment_id}) or await db.equipment.find_one({"id": equipment_id})
    if not doc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Equipment with ID {equipment_id} not found in catalog"
        )
    d = dict(doc)
    d["id"] = d.get("_id", d.get("id"))
    return d

@router.post("", response_model=EquipmentResponse, status_code=status.HTTP_201_CREATED)
async def add_new_equipment(
    eq_data: EquipmentCreate,
    current_user: dict = Depends(get_current_user)
):
    db = get_db()
    existing = await db.equipment.find_one({"_id": eq_data.id}) or await db.equipment.find_one({"id": eq_data.id})
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Equipment with ID {eq_data.id} already exists"
        )

    doc = eq_data.model_dump()
    doc["_id"] = doc.pop("id")
    doc["id"] = doc["_id"]
    doc["created_at"] = datetime.utcnow()

    await db.equipment.insert_one(doc)
    return doc

@router.put("/{equipment_id}", response_model=EquipmentResponse)
async def update_equipment(
    equipment_id: str,
    eq_update: EquipmentUpdate,
    current_user: dict = Depends(get_current_user)
):
    db = get_db()
    existing = await db.equipment.find_one({"_id": equipment_id}) or await db.equipment.find_one({"id": equipment_id})
    if not existing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Equipment with ID {equipment_id} not found"
        )

    update_data = {k: v for k, v in eq_update.model_dump(exclude_unset=True).items() if v is not None}

    if update_data:
        await db.equipment.update_one({"_id": equipment_id}, {"$set": update_data})

    updated_doc = await db.equipment.find_one({"_id": equipment_id}) or existing
    d = dict(updated_doc)
    d["id"] = d.get("_id", d.get("id"))
    return d

@router.delete("/{equipment_id}")
async def delete_equipment(
    equipment_id: str,
    current_user: dict = Depends(get_current_user)
):
    db = get_db()
    existing = await db.equipment.find_one({"_id": equipment_id}) or await db.equipment.find_one({"id": equipment_id})
    if not existing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Equipment with ID {equipment_id} not found"
        )

    await db.equipment.delete_one({"_id": equipment_id})
    return {"message": f"Equipment {equipment_id} successfully removed from catalog"}
