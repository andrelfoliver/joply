from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import httpx
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ============= MODELS =============

class UserProfile(BaseModel):
    age: Optional[int] = None
    country: Optional[str] = None
    experience_years: Optional[int] = None
    area: Optional[str] = None
    english_level: Optional[str] = None
    immigration_status: Optional[str] = None
    availability: Optional[str] = None
    resume_base64: Optional[str] = None

class User(BaseModel):
    user_id: str
    email: str
    name: str
    picture: Optional[str] = None
    profile: Optional[UserProfile] = None
    profile_completed: bool = False
    created_at: datetime
    updated_at: Optional[datetime] = None

class UserProfileUpdate(BaseModel):
    age: Optional[int] = None
    country: Optional[str] = None
    experience_years: Optional[int] = None
    area: Optional[str] = None
    english_level: Optional[str] = None
    immigration_status: Optional[str] = None
    availability: Optional[str] = None
    resume_base64: Optional[str] = None

class Company(BaseModel):
    company_id: str
    name: str
    email: str
    description: Optional[str] = None
    verified: bool = False
    created_at: datetime

class CompanyCreate(BaseModel):
    name: str
    email: EmailStr
    description: Optional[str] = None

class Job(BaseModel):
    job_id: str
    company_id: str
    company_name: str
    title: str
    location: str
    province: str
    salary: str
    description: str
    sponsorship: bool
    noc_code: Optional[str] = None
    clb_required: Optional[str] = None
    stream_type: Optional[str] = None
    requirements: List[str] = []
    area: str
    status: str = "active"
    created_at: datetime

class JobCreate(BaseModel):
    company_id: str
    title: str
    location: str
    province: str
    salary: str
    description: str
    sponsorship: bool
    noc_code: Optional[str] = None
    clb_required: Optional[str] = None
    stream_type: Optional[str] = None
    requirements: List[str] = []
    area: str

class Match(BaseModel):
    match_id: str
    user_id: str
    job_id: str
    compatibility_score: int
    status: str  # interested, passed, matched
    created_at: datetime

class MatchCreate(BaseModel):
    job_id: str
    status: str  # interested or passed

# ============= AUTH HELPERS =============

async def get_current_user(request: Request) -> dict:
    """Get current user from session token in cookie or Authorization header"""
    # REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    session_token = request.cookies.get("session_token")
    
    if not session_token:
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            session_token = auth_header.replace("Bearer ", "")
    
    if not session_token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    # Validate session
    session_doc = await db.user_sessions.find_one(
        {"session_token": session_token},
        {"_id": 0}
    )
    
    if not session_doc:
        raise HTTPException(status_code=401, detail="Invalid session")
    
    # Check expiry
    expires_at = session_doc["expires_at"]
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=401, detail="Session expired")
    
    # Get user
    user_doc = await db.users.find_one(
        {"user_id": session_doc["user_id"]},
        {"_id": 0}
    )
    
    if not user_doc:
        raise HTTPException(status_code=404, detail="User not found")
    
    return user_doc

# ============= AUTH ROUTES =============

@api_router.post("/auth/session")
async def create_session(request: Request, response: Response):
    """Exchange session_id for session_token"""
    body = await request.json()
    session_id = body.get("session_id")
    
    if not session_id:
        raise HTTPException(status_code=400, detail="session_id required")
    
    # Call Emergent Auth API
    async with httpx.AsyncClient() as client:
        auth_response = await client.get(
            "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
            headers={"X-Session-ID": session_id}
        )
        
        if auth_response.status_code != 200:
            raise HTTPException(status_code=401, detail="Invalid session_id")
        
        auth_data = auth_response.json()
    
    # Check if user exists
    user_doc = await db.users.find_one(
        {"email": auth_data["email"]},
        {"_id": 0}
    )
    
    if not user_doc:
        # Create new user
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        user_data = {
            "user_id": user_id,
            "email": auth_data["email"],
            "name": auth_data["name"],
            "picture": auth_data.get("picture"),
            "profile": None,
            "profile_completed": False,
            "created_at": datetime.now(timezone.utc)
        }
        await db.users.insert_one(user_data)
        user_doc = user_data
    else:
        user_id = user_doc["user_id"]
    
    # Create session
    session_token = auth_data["session_token"]
    expires_at = datetime.now(timezone.utc) + timedelta(days=7)
    
    await db.user_sessions.insert_one({
        "user_id": user_id,
        "session_token": session_token,
        "expires_at": expires_at,
        "created_at": datetime.now(timezone.utc)
    })
    
    # Set cookie
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
        max_age=7*24*60*60
    )
    
    return {"user": user_doc, "session_token": session_token}

@api_router.get("/auth/me")
async def get_me(user: dict = Depends(get_current_user)):
    """Get current user data"""
    return user

@api_router.post("/auth/logout")
async def logout(request: Request, response: Response):
    """Logout user"""
    session_token = request.cookies.get("session_token")
    
    if session_token:
        await db.user_sessions.delete_one({"session_token": session_token})
    
    response.delete_cookie(
        key="session_token",
        path="/",
        secure=True,
        samesite="none"
    )
    
    return {"message": "Logged out"}

# ============= USER ROUTES =============

@api_router.put("/users/profile")
async def update_profile(
    profile_update: UserProfileUpdate,
    user: dict = Depends(get_current_user)
):
    """Update user profile"""
    update_data = profile_update.model_dump(exclude_unset=True)
    
    # Check if profile is complete
    required_fields = ["age", "country", "experience_years", "area", "english_level", "immigration_status", "availability"]
    profile_completed = all(update_data.get(field) for field in required_fields)
    
    await db.users.update_one(
        {"user_id": user["user_id"]},
        {
            "$set": {
                "profile": update_data,
                "profile_completed": profile_completed,
                "updated_at": datetime.now(timezone.utc)
            }
        }
    )
    
    updated_user = await db.users.find_one(
        {"user_id": user["user_id"]},
        {"_id": 0}
    )
    
    return updated_user

# ============= COMPANY ROUTES =============

@api_router.post("/companies", response_model=Company)
async def create_company(company: CompanyCreate):
    """Create a company"""
    company_id = f"comp_{uuid.uuid4().hex[:12]}"
    company_data = {
        "company_id": company_id,
        **company.model_dump(),
        "verified": False,
        "created_at": datetime.now(timezone.utc)
    }
    
    await db.companies.insert_one(company_data)
    
    return Company(**company_data)

@api_router.get("/companies", response_model=List[Company])
async def get_companies():
    """Get all companies"""
    companies = await db.companies.find({}, {"_id": 0}).to_list(1000)
    return [Company(**comp) for comp in companies]

# ============= JOB ROUTES =============

@api_router.post("/jobs", response_model=Job)
async def create_job(job: JobCreate):
    """Create a job"""
    # Get company info
    company = await db.companies.find_one(
        {"company_id": job.company_id},
        {"_id": 0}
    )
    
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    
    job_id = f"job_{uuid.uuid4().hex[:12]}"
    job_data = {
        "job_id": job_id,
        "company_name": company["name"],
        **job.model_dump(),
        "status": "active",
        "created_at": datetime.now(timezone.utc)
    }
    
    await db.jobs.insert_one(job_data)
    
    return Job(**job_data)

@api_router.get("/jobs", response_model=List[Job])
async def get_jobs(
    area: Optional[str] = None,
    province: Optional[str] = None,
    sponsorship: Optional[bool] = None
):
    """Get jobs with optional filters"""
    query = {"status": "active"}
    
    if area:
        query["area"] = area
    if province:
        query["province"] = province
    if sponsorship is not None:
        query["sponsorship"] = sponsorship
    
    jobs = await db.jobs.find(query, {"_id": 0}).to_list(1000)
    return [Job(**job) for job in jobs]

@api_router.get("/jobs/{job_id}", response_model=Job)
async def get_job(job_id: str):
    """Get a job by ID"""
    job = await db.jobs.find_one({"job_id": job_id}, {"_id": 0})
    
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    return Job(**job)

# ============= MATCH ROUTES =============

def calculate_compatibility(user_profile: dict, job: dict) -> int:
    """Calculate compatibility score between user and job (0-100)"""
    if not user_profile:
        return 0
    
    score = 0
    
    # Area match (30 points)
    if user_profile.get("area") == job.get("area"):
        score += 30
    
    # English level (25 points)
    english_levels = {"CLB 4": 1, "CLB 5": 2, "CLB 6": 3, "CLB 7": 4, "CLB 8": 5, "CLB 9": 6}
    user_level = english_levels.get(user_profile.get("english_level", ""), 0)
    required_level = english_levels.get(job.get("clb_required", "CLB 5"), 2)
    
    if user_level >= required_level:
        score += 25
    elif user_level > 0:
        score += int(25 * (user_level / required_level))
    
    # Experience (20 points)
    user_exp = user_profile.get("experience_years", 0)
    if user_exp >= 3:
        score += 20
    elif user_exp > 0:
        score += int(20 * (user_exp / 3))
    
    # Availability (15 points)
    if user_profile.get("availability") in ["Imediato", "1-3 meses"]:
        score += 15
    elif user_profile.get("availability"):
        score += 7
    
    # Immigration status (10 points)
    if user_profile.get("immigration_status") in ["Work Permit", "Study Permit"]:
        score += 10
    elif user_profile.get("immigration_status"):
        score += 5
    
    return min(score, 100)

@api_router.post("/matches")
async def create_match(
    match_create: MatchCreate,
    user: dict = Depends(get_current_user)
):
    """Create a match (interested or passed)"""
    # Get job
    job = await db.jobs.find_one({"job_id": match_create.job_id}, {"_id": 0})
    
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    # Calculate compatibility
    compatibility_score = calculate_compatibility(user.get("profile"), job)
    
    # Check if match already exists
    existing_match = await db.matches.find_one({
        "user_id": user["user_id"],
        "job_id": match_create.job_id
    })
    
    if existing_match:
        # Update existing match
        await db.matches.update_one(
            {"user_id": user["user_id"], "job_id": match_create.job_id},
            {"$set": {"status": match_create.status, "updated_at": datetime.now(timezone.utc)}}
        )
    else:
        # Create new match
        match_id = f"match_{uuid.uuid4().hex[:12]}"
        match_data = {
            "match_id": match_id,
            "user_id": user["user_id"],
            "job_id": match_create.job_id,
            "compatibility_score": compatibility_score,
            "status": match_create.status,
            "created_at": datetime.now(timezone.utc)
        }
        
        await db.matches.insert_one(match_data)
    
    return {"message": "Match created", "compatibility_score": compatibility_score}

@api_router.get("/matches")
async def get_user_matches(user: dict = Depends(get_current_user)):
    """Get user's matches (interested jobs)"""
    matches = await db.matches.find({
        "user_id": user["user_id"],
        "status": "interested"
    }, {"_id": 0}).to_list(1000)
    
    # Get job details for each match
    result = []
    for match in matches:
        job = await db.jobs.find_one({"job_id": match["job_id"]}, {"_id": 0})
        if job:
            result.append({
                "match": match,
                "job": job
            })
    
    return result

@api_router.get("/jobs/feed/next")
async def get_next_job_for_feed(
    user: dict = Depends(get_current_user),
    area: Optional[str] = None,
    province: Optional[str] = None,
    sponsorship: Optional[bool] = None
):
    """Get next job for swipe feed (excluding already swiped)"""
    # Get user's already swiped job IDs
    matches = await db.matches.find(
        {"user_id": user["user_id"]},
        {"job_id": 1, "_id": 0}
    ).to_list(1000)
    
    swiped_job_ids = [m["job_id"] for m in matches]
    
    # Build query
    query = {
        "status": "active",
        "job_id": {"$nin": swiped_job_ids}
    }
    
    if area:
        query["area"] = area
    if province:
        query["province"] = province
    if sponsorship is not None:
        query["sponsorship"] = sponsorship
    
    # Get jobs and calculate compatibility
    jobs = await db.jobs.find(query, {"_id": 0}).to_list(50)
    
    if not jobs:
        return None
    
    # Calculate compatibility for each job
    jobs_with_score = []
    for job in jobs:
        score = calculate_compatibility(user.get("profile"), job)
        jobs_with_score.append({
            "job": job,
            "compatibility_score": score
        })
    
    # Sort by compatibility (highest first)
    jobs_with_score.sort(key=lambda x: x["compatibility_score"], reverse=True)
    
    # Return top 10 jobs
    return jobs_with_score[:10]

@api_router.get("/")
async def root():
    return {"message": "Joply API", "version": "1.0.0"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
