from fastapi import APIRouter, Depends, HTTPException, Query, status
from app.models.schemas import TelemetryCreate, TelemetryResponse
from app.middleware.auth import RoleChecker, get_current_user
from app.config.db import get_db
from datetime import datetime
import uuid

router = APIRouter(prefix="/api/tracking", tags=["Tracking & Telemetry"])

# Guards
dealer_only = RoleChecker(["dealer", "admin"])

@router.post("/checkout")
async def qr_checkout_simulation(
    equipment_id: str = Query(..., description="Scan QR of equipment to check out"),
    operator_id: str = Query(..., description="ID of Operator driving the machine"),
    site_id: str = Query(..., description="Target Jobsite ID"),
    current_user: dict = Depends(get_current_user)
):
    db = get_db()
    
    # Verify equipment exists
    eq = await db.equipment.find_one({"_id": equipment_id})
    if not eq:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Equipment {equipment_id} not found"
        )
        
    # Check current status
    if eq.get("status") not in ["Available", "Reserved"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Equipment {equipment_id} is in status {eq.get('status')} and cannot be checked out"
        )
        
    # Flip status
    await db.equipment.update_one(
        {"_id": equipment_id},
        {"$set": {
            "status": "In-Use",
            "last_operator_id": operator_id,
            "site_id": site_id,
            "check_out_date": datetime.utcnow().strftime("%Y-%m-%d")
        }}
    )
    
    # Find corresponding active rental if any and update
    await db.rentals.update_one(
        {"equipment_id": equipment_id, "status": "Approved"},
        {"$set": {"status": "In-Use", "site_id": site_id}}
    )
    
    return {
        "message": f"Equipment {equipment_id} successfully dispatched (QR Checked Out)",
        "equipment_id": equipment_id,
        "operator_id": operator_id,
        "site_id": site_id,
        "timestamp": datetime.utcnow()
    }

@router.post("/checkin")
async def qr_checkin_simulation(
    equipment_id: str = Query(..., description="Scan QR of equipment to return"),
    damage_severity: str = Query("none", description="none, minor, major"),
    current_user: dict = Depends(get_current_user)
):
    db = get_db()
    
    # Find active rental for this equipment
    rental = await db.rentals.find_one({
        "equipment_id": equipment_id,
        "status": "In-Use"
    })
    
    if not rental:
        # If no active rental record, just reset equipment status to Available
        eq = await db.equipment.find_one({"_id": equipment_id})
        if not eq:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Equipment {equipment_id} not found"
            )
            
        await db.equipment.update_one(
            {"_id": equipment_id},
            {"$set": {"status": "Available", "site_id": "NULL", "last_operator_id": "NULL"}}
        )
        return {"message": f"Equipment {equipment_id} forced back to Available (No active rental associated)"}
        
    # Process return via existing rentals return engine logic
    from app.routes.rentals import return_rental_equipment
    return await return_rental_equipment(
        rental_id=str(rental["_id"]),
        damage_severity=damage_severity,
        current_user=current_user
    )

@router.post("/telemetry", response_model=TelemetryResponse)
async def ingest_telemetry(
    data: TelemetryCreate
):
    db = get_db()
    
    # 1. Fetch equipment
    eq = await db.equipment.find_one({"_id": data.equipment_id})
    if not eq:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Equipment {data.equipment_id} not found"
        )
        
    # 2. Check for telemetry anomalies (Fuel drop, Temp spike, Geofence breach)
    # Geofence breach detection (Site bounds check: site S003 should be near 34.052, -118.24)
    anomalies_detected = []
    
    # Fuel theft detection (drop of >15% compared to database state)
    if eq.get("fuel_level", 100) - data.fuel_level >= 15:
        anomalies_detected.append({
            "type": "Fuel Theft Warning",
            "message": f"Sudden fuel drop detected on {data.equipment_id} from {eq.get('fuel_level')}% to {data.fuel_level}% (Potential Theft).",
            "severity": "danger"
        })
        
    # Temperature spike
    if data.temperature >= 100:
        anomalies_detected.append({
            "type": "Overheating Critical Alert",
            "message": f"Engine coolant temperature spiked to {data.temperature}°C on {data.equipment_id}.",
            "severity": "danger"
        })
        
    # Geofence violation (e.g. moved too far from Los Angeles coordinate system)
    if abs(data.lat - 34.05) > 0.1 or abs(data.lng + 118.24) > 0.1:
        anomalies_detected.append({
            "type": "Geofence Breach Warning",
            "message": f"Equipment {data.equipment_id} crossed permitted site boundaries Zone {eq.get('site_id')}.",
            "severity": "warning"
        })
        
    # Save alerts to database if any
    for anomaly in anomalies_detected:
        alert_id = f"ALT-{str(uuid.uuid4())[:8].upper()}"
        await db.notifications.insert_one({
            "_id": alert_id,
            "user_id": "USER-D101", # Pushed to dealer dashboard
            "equipment_id": data.equipment_id,
            "type": anomaly["type"],
            "message": anomaly["message"],
            "severity": anomaly["severity"],
            "read": False,
            "created_at": datetime.utcnow()
        })
        
    # 3. Update current equipment status in database
    await db.equipment.update_one(
        {"_id": data.equipment_id},
        {"$set": {
            "lat": data.lat,
            "lng": data.lng,
            "engine_hours_per_day": data.engine_hours,
            "idle_hours_per_day": data.idle_hours,
            "fuel_level": data.fuel_level,
            "temperature": data.temperature
        }}
    )
    
    # 4. Insert telemetry log
    telemetry_id = f"TEL-{str(uuid.uuid4())[:8].upper()}"
    log_doc = data.model_dump()
    log_doc["_id"] = telemetry_id
    log_doc["timestamp"] = datetime.utcnow()
    
    await db.telemetry.insert_one(log_doc)
    log_doc["id"] = telemetry_id
    
    return log_doc
