from fastapi import APIRouter, HTTPException, Response, Depends
from pydantic import BaseModel
from supabase import create_client, Client
import os, requests
from dotenv import load_dotenv

# Load environment variables
load_dotenv(".env.local")

# Environment configuration
ENVIRONMENT = os.getenv("ENVIRONMENT", "development")
DEBUG = ENVIRONMENT == "development"

# Supabase configuration from environment
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_ANON_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    raise ValueError("Missing required environment variables: SUPABASE_URL and SUPABASE_ANON_KEY")

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

# Error handling helper
def handle_error(error: Exception, context: str = "Authentication error"):
    """Handle errors with environment-appropriate detail level"""
    if DEBUG:
        # Detailed error for development
        error_detail = f"{context}: {str(error)}"
        print(f"🔥 DEBUG - {error_detail}")
    else:
        # Generic error for production
        error_detail = context
    
    return error_detail

router = APIRouter()

class UserLogin(BaseModel):
    email: str
    password: str

class UserSignup(BaseModel):
    email: str
    password: str


@router.post("/signup")
def signup(user: UserSignup):
    try:
        result = supabase.auth.sign_up({"email": user.email, "password": user.password})
        return {"status": "success", "data": result}
    except Exception as e:
        error_detail = handle_error(e, "User signup failed")
        raise HTTPException(status_code=400, detail=error_detail)


@router.post("/login")
def login(user: UserLogin, response: Response):
    try:
        result = supabase.auth.sign_in_with_password({"email": user.email, "password": user.password})
        if not result.user:
            error_detail = "Invalid credentials" if DEBUG else "Authentication failed"
            raise HTTPException(status_code=401, detail=error_detail)

        access_token = result.session.access_token

        # Store JWT in secure HttpOnly cookie
        is_production = ENVIRONMENT == "production"
        response.set_cookie(
            key="session",
            value=access_token,
            httponly=True,
            secure=is_production,  # HTTPS in production only
            samesite="Lax",
        )

        return {"status": "success", "email": user.email}
    except HTTPException:
        raise  # Re-raise HTTP exceptions as-is
    except Exception as e:
        error_detail = handle_error(e, "Login failed")
        raise HTTPException(status_code=401, detail=error_detail)


@router.post("/logout")
def logout(response: Response):
    # Clear cookie
    response.delete_cookie("session")
    return {"status": "success", "message": "Logged out"}
