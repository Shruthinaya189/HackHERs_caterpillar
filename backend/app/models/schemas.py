from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum

class UserRole(str, Enum):
    ADMIN = "admin"
    DEALER = "dealer"
    CONSUMER = "consumer"

# USER SCHEMAS
class UserBase(BaseModel):
    email: EmailStr
    role: UserRole

class UserCreate(UserBase):
    password: str
    name: str
    company: Optional[str] = None
    phone: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(UserBase):
    id: str
    name: str
    company: Optional[str] = None
    phone: Optional[str] = None
    trust_score: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True

# EQUIPMENT SCHEMAS
class EquipmentStatus(str, Enum):
    AVAILABLE = "Available"
    IN_USE = "In-Use"
    IN_MAINTENANCE = "In-Maintenance"
    RESERVED = "Reserved"

class EquipmentBase(BaseModel):
    id: str = Field(..., description="Unique code like EQX1001")
    type: str = Field(..., description="e.g. Excavator, Crane, Bulldozer, Grader")
    site_id: str = "NULL"
    check_in_date: Optional[str] = "NULL"
    check_out_date: Optional[str] = "NULL"
    engine_hours_per_day: float = 0.0
    idle_hours_per_day: float = 0.0
    rental_days: int = 0
    last_operator_id: str = "NULL"
    status: EquipmentStatus = EquipmentStatus.AVAILABLE
    fuel_level: int = 100
    temperature: float = 20.0
    lat: float = 34.0522
    lng: float = -118.2437
    daily_rate: float
    image: str = ""
    description: str = ""

class EquipmentCreate(EquipmentBase):
    pass

class EquipmentUpdate(BaseModel):
    type: Optional[str] = None
    site_id: Optional[str] = None
    check_in_date: Optional[str] = None
    check_out_date: Optional[str] = None
    engine_hours_per_day: Optional[float] = None
    idle_hours_per_day: Optional[float] = None
    rental_days: Optional[int] = None
    last_operator_id: Optional[str] = None
    status: Optional[EquipmentStatus] = None
    fuel_level: Optional[int] = None
    temperature: Optional[float] = None
    lat: Optional[float] = None
    lng: Optional[float] = None
    daily_rate: Optional[float] = None
    image: Optional[str] = None
    description: Optional[str] = None

class EquipmentResponse(EquipmentBase):
    created_at: datetime

    class Config:
        from_attributes = True

# RENTAL SCHEMAS
class RentalStatus(str, Enum):
    PENDING = "Pending"
    APPROVED = "Approved"
    IN_USE = "In-Use"
    RETURNED = "Returned"
    CANCELLED = "Cancelled"

class RentalBase(BaseModel):
    equipment_id: str
    consumer_id: str
    consumer_name: str
    site_id: str
    start_date: str
    end_date: str
    actual_end_date: Optional[str] = None
    status: RentalStatus = RentalStatus.PENDING
    daily_rate: float
    total_cost: float
    penalty_paid: float = 0.0
    trust_score_impact: int = 0

class RentalCreate(BaseModel):
    equipment_id: str
    site_id: str
    start_date: str
    end_date: str
    daily_rate: float
    total_days: int

class RentalResponse(RentalBase):
    id: str
    created_at: datetime

    class Config:
        from_attributes = True

# TELEMETRY SCHEMAS
class TelemetryBase(BaseModel):
    equipment_id: str
    lat: float
    lng: float
    engine_hours: float
    fuel_level: int
    temperature: float
    load_percentage: float = 0.0
    idle_hours: float = 0.0

class TelemetryCreate(TelemetryBase):
    pass

class TelemetryResponse(TelemetryBase):
    id: str
    timestamp: datetime

    class Config:
        from_attributes = True

# MAINTENANCE SCHEMAS
class MaintenanceStatus(str, Enum):
    SCHEDULED = "Scheduled"
    IN_PROGRESS = "In-Progress"
    COMPLETED = "Completed"

class MaintenanceBase(BaseModel):
    equipment_id: str
    type: str
    description: str
    cost: float = 0.0
    status: MaintenanceStatus = MaintenanceStatus.SCHEDULED
    predicted_failure_date: Optional[str] = None
    completed_at: Optional[str] = None

class MaintenanceCreate(MaintenanceBase):
    pass

class MaintenanceResponse(MaintenanceBase):
    id: str
    created_at: datetime

    class Config:
        from_attributes = True

# NOTIFICATION SCHEMAS
class NotificationSeverity(str, Enum):
    INFO = "info"
    WARNING = "warning"
    DANGER = "danger"

class NotificationBase(BaseModel):
    user_id: str
    equipment_id: Optional[str] = None
    type: str  # Anomaly, System, Booking
    message: str
    severity: NotificationSeverity = NotificationSeverity.INFO
    read: bool = False

class NotificationCreate(NotificationBase):
    pass

class NotificationResponse(NotificationBase):
    id: str
    created_at: datetime

    class Config:
        from_attributes = True
