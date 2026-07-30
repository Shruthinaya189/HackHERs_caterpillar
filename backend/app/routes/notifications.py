from fastapi import APIRouter, Depends, HTTPException, Query, status
from app.models.schemas import NotificationResponse
from app.middleware.auth import get_current_user
from app.config.db import get_db
from datetime import datetime
from typing import List

router = APIRouter(prefix="/api/notifications", tags=["In-App Notifications"])

@router.get("", response_model=List[NotificationResponse])
async def list_notifications(
    read: bool = Query(None, description="Filter by read status"),
    current_user: dict = Depends(get_current_user)
):
    db = get_db()
    query = {}
    
    # Consumers only see alerts directed to them. Dealers see all (since they are fleet owners).
    if current_user.get("role") == "consumer":
        query["user_id"] = current_user.get("id")
    else:
        # Dealers see all alerts + warnings
        query["$or"] = [
            {"user_id": current_user.get("id")},
            {"severity": {"$in": ["warning", "danger"]}}
        ]
        
    if read is not None:
        query["read"] = read
        
    cursor = db.notifications.find(query).sort("created_at", -1)
    results = []
    async for doc in cursor:
        doc["id"] = doc["_id"]
        results.append(doc)
    return results

@router.post("/{notification_id}/read")
async def mark_notification_as_read(
    notification_id: str,
    current_user: dict = Depends(get_current_user)
):
    db = get_db()
    notif = await db.notifications.find_one({"_id": notification_id})
    if not notif:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Notification {notification_id} not found"
        )
        
    await db.notifications.update_one(
        {"_id": notification_id},
        {"$set": {"read": True}}
    )
    return {"message": f"Notification {notification_id} marked as read"}
