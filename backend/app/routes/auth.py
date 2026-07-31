from fastapi import APIRouter, Depends, HTTPException, status
from app.models.schemas import UserCreate, UserLogin, UserResponse
from app.middleware.auth import get_password_hash, verify_password, create_access_token, get_current_user
from app.config.db import get_db
from datetime import datetime, timedelta
import uuid

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

@router.post("/register", response_model=UserResponse)
async def register(user_data: UserCreate):
    db = get_db()
    
    # Check if user already exists
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A user with this email address already exists"
        )
        
    hashed_password = get_password_hash(user_data.password)
    user_id = f"USER-{str(uuid.uuid4())[:8].upper()}"
    
    new_user = {
        "_id": user_id,
        "email": user_data.email,
        "hashed_password": hashed_password,
        "role": user_data.role.value,
        "name": user_data.name,
        "company": user_data.company,
        "phone": user_data.phone,
        "trust_score": 100 if user_data.role.value == "consumer" else None,
        "created_at": datetime.utcnow()
    }
    
    await db.users.insert_one(new_user)
    new_user["id"] = user_id
    return new_user

@router.post("/login")
async def login(credentials: UserLogin):
    db = get_db()
    user = await db.users.find_one({"email": credentials.email})
    if not user or not verify_password(credentials.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email credentials or password"
        )
        
    # Create JWT access token
    access_token = create_access_token(
        data={"sub": user["email"], "role": user["role"], "id": str(user["_id"])}
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": str(user["_id"]),
            "email": user["email"],
            "name": user["name"],
            "role": user["role"],
            "company": user.get("company"),
            "trust_score": user.get("trust_score")
        }
    }

@router.get("/me", response_model=UserResponse)
async def get_me(current_user: dict = Depends(get_current_user)):
    return current_user
