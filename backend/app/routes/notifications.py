from fastapi import APIRouter, Depends, HTTPException, Query, status
from app.models.schemas import NotificationResponse
from app.middleware.auth import get_current_user
from app.config.db import get_db
from datetime import datetime
from typing import List

router = APIRouter(prefix="/api/notifications", tags=["In-App Notifications"])

async def _fetch_list(cursor):
    if hasattr(cursor, "to_list"):
        return await cursor.to_list(1000)
    return list(cursor)

@router.get("", response_model=List[NotificationResponse])
async def list_notifications(
    read: bool = Query(None, description="Filter by read status"),
    current_user: dict = Depends(get_current_user)
):
    db = get_db()
    query = {}

    if current_user.get("role") == "consumer":
        query["user_id"] = current_user.get("id")
    else:
        query["$or"] = [
            {"user_id": current_user.get("id")},
            {"severity": {"$in": ["warning", "danger"]}}
        ]

    if read is not None:
        query["read"] = read

    cursor = db.notifications.find(query)
    raw_docs = await _fetch_list(cursor)
    results = []
    for doc in raw_docs:
        d = dict(doc)
        d["id"] = d.get("_id", d.get("id"))
        results.append(d)
    return results

@router.post("/{notification_id}/read")
async def mark_notification_as_read(
    notification_id: str,
    current_user: dict = Depends(get_current_user)
):
    db = get_db()
    notif = await db.notifications.find_one({"_id": notification_id}) or await db.notifications.find_one({"id": notification_id})
    if notif:
        await db.notifications.update_one(
            {"_id": notification_id},
            {"$set": {"read": True}}
        )
    return {"message": f"Notification {notification_id} marked as read"}
