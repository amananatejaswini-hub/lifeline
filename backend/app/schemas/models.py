from typing import Annotated, List, Literal, Optional
from pydantic import BaseModel, Field

EmailStr = Annotated[str, Field(pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$", max_length=160)]


# ---------- Auth ----------
class RegisterRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    phone: str = Field(..., min_length=7, max_length=20)
    password: str = Field(..., min_length=8, max_length=128)
    role: Literal["general_user", "volunteer", "organisation"] = "general_user"
    city: str = ""
    district: str = ""
    state: str = ""
    preferred_lang: Literal["en", "te", "hi"] = "en"
    skills: str = ""
    organisation_name: str = ""


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class ProfileUpdateRequest(BaseModel):
    full_name: Optional[str] = Field(default=None, min_length=2, max_length=120)
    phone: Optional[str] = None
    city: Optional[str] = None
    district: Optional[str] = None
    state: Optional[str] = None
    preferred_lang: Optional[Literal["en", "te", "hi"]] = None
    privacy_mask_address: Optional[bool] = None
    notify_alerts: Optional[bool] = None
    notify_requests: Optional[bool] = None
    notify_email: Optional[bool] = None


# ---------- Resources ----------
class ResourceCreate(BaseModel):
    category: Literal["food", "water", "blood", "medical", "shelter", "clothing", "rescue_equipment"]
    name: str = Field(..., min_length=3, max_length=160)
    area: str = Field(..., min_length=2, max_length=120)
    status: Literal["available", "limited", "unavailable"] = "available"
    quantity: float = Field(ge=0)
    unit: str = Field(..., min_length=1, max_length=40)
    contact: str = ""
    lat: float = 17.7245
    lng: float = 83.3068


class ResourceStockUpdate(BaseModel):
    quantity: float = Field(ge=0)
    status: Literal["available", "limited", "unavailable"]


class ResourceRequestCreate(BaseModel):
    category: Literal["food", "water", "blood", "medical", "shelter", "clothing", "rescue_equipment"]
    quantity: float = Field(gt=0)
    unit: str
    urgency: Literal["critical", "high", "medium", "low"] = "medium"
    general_area: str = Field(..., min_length=2)
    private_address: str = ""
    notes: str = ""


# ---------- Community ----------
class VolunteerRegisterRequest(BaseModel):
    name: str = Field(..., min_length=2)
    phone: str = Field(..., min_length=7)
    email: EmailStr
    location: str = Field(..., min_length=2)
    categories: List[str] = Field(..., min_length=1)
    skills: str = Field(..., min_length=2)
    availability: str = "Flexible"


class OrganisationRegisterRequest(BaseModel):
    name: str = Field(..., min_length=3)
    org_type: str = "NGO"
    contact_phone: str = ""
    service_areas: List[str] = Field(default_factory=list)
    capabilities: List[str] = Field(default_factory=list)


class AssistanceRequestCreate(BaseModel):
    kind: Literal["need_help", "offer_donation"] = "need_help"
    category: Literal["medical", "food", "rescue", "transport", "shelter", "blood", "general"] = "general"
    description: str = Field(..., min_length=8)
    general_area: str = Field(..., min_length=2)
    private_address: str = ""
    private_phone: str = ""
    urgency: Literal["critical", "high", "normal"] = "high"
    routed_org_id: Optional[str] = None


class AssignmentCreate(BaseModel):
    assistance_request_id: str
    volunteer_id: str


class AssignmentStatusUpdate(BaseModel):
    status: Literal["accepted", "in_progress", "completed", "declined"]
    note: str = ""


# ---------- Recovery ----------
class RecoveryRequestCreate(BaseModel):
    support_type: Literal["rehabilitation", "medical_recovery", "mental_health", "temporary_housing", "govt_scheme", "insurance_guidance"]
    scheme_name: str = "SDRF House Repair Assistance"
    linked_report_id: Optional[str] = None
    submitted_documents: List[str] = Field(default_factory=list)
    pending_requirements: List[str] = Field(default_factory=list)


# ---------- Admin ----------
class VerificationDecision(BaseModel):
    status: Literal["verified", "rejected"]
    note: str = ""


class AlertCreate(BaseModel):
    title: str = Field(..., min_length=4)
    description: str = Field(..., min_length=8)
    severity: Literal["info", "warning", "high", "critical"] = "high"
    alert_type: Literal["hazard_warning", "road_closure", "affected_area", "all_clear"] = "hazard_warning"
    affected_area_label: str
    avoid_instructions: str = ""
    source_name: str
    source_url: str = ""
