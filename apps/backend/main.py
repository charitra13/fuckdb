from fastapi import FastAPI, HTTPException, Depends, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import json
import os
from dotenv import load_dotenv
from auth import router as auth_router
from auth_utils import get_current_user
from supabase import create_client, Client

# Load environment variables
load_dotenv(".env.local")

# Environment configuration
ENVIRONMENT = os.getenv("ENVIRONMENT", "development")
DEBUG = ENVIRONMENT == "development"
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:3000")

# Supabase configuration
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_ANON_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    raise ValueError("Missing required environment variables: SUPABASE_URL and SUPABASE_ANON_KEY")

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

# Error handling helper
def handle_error(error: Exception, context: str = "Server error"):
    """Handle errors with environment-appropriate detail level"""
    if DEBUG:
        error_detail = f"{context}: {str(error)}"
        print(f"🔥 DEBUG - {error_detail}")
    else:
        error_detail = context
    return error_detail

# =============================
# Request/Response Models
# =============================
class CreateProjectRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=100, description="Project name")
    description: str | None = Field(None, max_length=500, description="Project description")

# FastAPI app initialization
app = FastAPI(
    title="FuckDB API",
    description="API for FuckDB application with Supabase integration",
    version="1.0.0",
    debug=DEBUG
)

# =============================
# CORS Configuration
# =============================
allowed_origins = [FRONTEND_URL]
if DEBUG:
    # Additional origins for development
    allowed_origins.extend([
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
    ])

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

# Include auth router
app.include_router(auth_router, prefix="/auth", tags=["Authentication"])

# =============================
# Root endpoint
# =============================
@app.get("/", tags=["Root"])
def home():
    return {
        "message": "✅ FuckDB API is running",
        "environment": ENVIRONMENT,
        "endpoints": {
            "auth": "/auth/login, /auth/signup, /auth/logout",
            "projects": "/projects, /projects/{name}",
            "schema": "/schema, /projects/{name}/schema"
        }
    }

# =============================
# New RESTful Endpoints for Frontend
# =============================

@app.get("/api/auth/me", tags=["Authentication"])
def get_current_user_profile(user=Depends(get_current_user)):
    """Get current user profile information"""
    try:
        return {
            "status": "success",
            "user": {
                "id": user.get("sub"),
                "email": user.get("email"),
                "role": user.get("role"),
                "created_at": user.get("created_at"),
                "user_metadata": user.get("user_metadata", {})
            }
        }
    except Exception as e:
        error_detail = handle_error(e, "Failed to get user profile")
        raise HTTPException(status_code=500, detail=error_detail)

@app.get("/api/user/profile", tags=["User"])
def get_user_profile(request: Request, user=Depends(get_current_user)):
    """Get detailed user profile from Supabase with RLS"""
    try:
        user_id = user.get('sub')
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid user token")
        
        if DEBUG:
            print(f"🔍 Looking up user profile for ID: {user_id}")
        
        # Get JWT token from cookie to authenticate with Supabase
        jwt_token = request.cookies.get("session")
        if not jwt_token:
            raise HTTPException(status_code=401, detail="No session token found")
        
        # Create authenticated Supabase client with user's JWT token
        # Use the JWT token as authorization header to bypass RLS properly
        from supabase import create_client, Client
        from supabase.lib.client_options import ClientOptions
        
        # Create client with custom headers including the user's JWT token
        options = ClientOptions(
            headers={"Authorization": f"Bearer {jwt_token}"}
        )
        supabase_auth: Client = create_client(SUPABASE_URL, SUPABASE_KEY, options)
        
        # Now the RLS policies will allow access since we're authenticated as the user
        response = supabase_auth.table("users").select("id, email, full_name, created_at").eq("id", user_id).execute()
        
        if not response.data or len(response.data) == 0:
            if DEBUG:
                print(f"❌ No user profile found for ID: {user_id}")
            raise HTTPException(status_code=404, detail="User profile not found")
        
        user_data = response.data[0]  # Get first result
        if DEBUG:
            print(f"✅ Found user profile: {user_data.get('email')}")
            
        return {
            "status": "success",
            "profile": {
                "id": user_data["id"],
                "email": user_data["email"],
                "full_name": user_data["full_name"],
                "created_at": user_data["created_at"],
                "role": user.get("role", "authenticated")
            }
        }
    except HTTPException:
        raise  # Re-raise HTTP exceptions as-is
    except Exception as e:
        error_detail = handle_error(e, "Failed to get user profile")
        raise HTTPException(status_code=500, detail=error_detail)

# =============================
# Schema API endpoints
# =============================
@app.get("/schema", tags=["Schema"])
def get_schema():
    """Get global schema.json"""
    schema_file = "schema.json"
    
    if not os.path.exists(schema_file):
        detail = "schema.json not found"
        raise HTTPException(status_code=404, detail=detail)
    
    try:
        with open(schema_file, "r", encoding="utf-8") as f:
            schema = json.load(f)
        return schema
    except json.JSONDecodeError as e:
        error_detail = handle_error(e, "Invalid JSON format in schema.json")
        raise HTTPException(status_code=500, detail=error_detail)
    except Exception as e:
        error_detail = handle_error(e, "Failed to read schema file")
        raise HTTPException(status_code=500, detail=error_detail)

# =============================
# Projects API endpoints
# =============================
@app.get("/projects", tags=["Projects"])
def list_projects(user=Depends(get_current_user)):
    """List all projects for authenticated user from Supabase"""
    try:
        if DEBUG:
            print(f"🔑 Authenticated user: {user.get('email')}")
        
        user_id = user.get('sub')
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid user token")
        
        # Fetch projects from Supabase for current user
        response = supabase.table("projects").select("*").eq("owner_id", user_id).order("created_at", desc=True).execute()
        
        if response.data is None:
            projects = []
        else:
            projects = [{
                "id": project["id"],
                "name": project["name"],
                "description": project["description"],
                "created_at": project["created_at"]
            } for project in response.data]

        return {"status": "success", "projects": projects}
    
    except HTTPException:
        raise  # Re-raise HTTP exceptions as-is
    except Exception as e:
        error_detail = handle_error(e, "Failed to list projects")
        raise HTTPException(status_code=500, detail=error_detail)

@app.post("/projects", tags=["Projects"])
def create_project(project_data: CreateProjectRequest, user=Depends(get_current_user)):
    """Create a new project for authenticated user in Supabase"""
    try:
        if DEBUG:
            print(f"Creating project for user: {user.get('email')}")
        
        user_id = user.get('sub')
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid user token")
        
        # Validate input
        if not project_data.name or not project_data.name.strip():
            raise HTTPException(status_code=400, detail="Project name is required")
        
        if len(project_data.name) > 100:
            raise HTTPException(status_code=400, detail="Project name must not exceed 100 characters")
        
        if project_data.description and len(project_data.description) > 500:
            raise HTTPException(status_code=400, detail="Project description must not exceed 500 characters")
        
        # Insert project into Supabase
        new_project = {
            "owner_id": user_id,
            "name": project_data.name.strip(),
            "description": project_data.description.strip() if project_data.description else None
        }
        
        response = supabase.table("projects").insert(new_project).execute()
        
        if not response.data or len(response.data) == 0:
            raise HTTPException(status_code=500, detail="Failed to create project")
        
        created_project = response.data[0]
        
        if DEBUG:
            print(f"Project created successfully: {created_project['id']}")
        
        return {
            "status": "success",
            "project": {
                "id": created_project["id"],
                "name": created_project["name"],
                "description": created_project["description"],
                "created_at": created_project["created_at"],
                "owner_id": created_project["owner_id"]
            }
        }
    
    except HTTPException:
        raise  # Re-raise HTTP exceptions as-is
    except Exception as e:
        error_detail = handle_error(e, "Failed to create project")
        raise HTTPException(status_code=500, detail=error_detail)

@app.get("/projects/{project_id}", tags=["Projects"])
def get_project_details(project_id: str, user=Depends(get_current_user)):
    """Get details for a specific project by ID from Supabase"""
    try:
        user_id = user.get('sub')
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid user token")
        
        # Fetch specific project from Supabase (ensure user owns it)
        response = supabase.table("projects").select("*").eq("id", project_id).eq("owner_id", user_id).single().execute()
        
        if not response.data:
            raise HTTPException(status_code=404, detail=f"Project '{project_id}' not found")
        
        project = response.data
        project_data = {
            "id": project["id"],
            "name": project["name"],
            "description": project["description"],
            "created_at": project["created_at"],
            "owner_id": project["owner_id"]
        }

        return {"status": "success", "project": project_data}
    
    except HTTPException:
        raise  # Re-raise HTTP exceptions as-is
    except Exception as e:
        error_detail = handle_error(e, f"Failed to get project '{project_id}'")
        raise HTTPException(status_code=500, detail=error_detail)

@app.get("/projects/{project_id}/versions", tags=["Projects"])
def get_project_versions(project_id: str, user=Depends(get_current_user)):
    """Get dictionary versions for a specific project from Supabase"""
    try:
        user_id = user.get('sub')
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid user token")
        
        # First verify user owns the project
        project_response = supabase.table("projects").select("id").eq("id", project_id).eq("owner_id", user_id).single().execute()
        if not project_response.data:
            raise HTTPException(status_code=404, detail=f"Project '{project_id}' not found")
        
        # Fetch dictionary versions for the project
        versions_response = supabase.table("dictionary_versions").select("*").eq("project_id", project_id).order("created_at", desc=True).execute()
        
        versions = versions_response.data if versions_response.data else []
        
        return {"status": "success", "versions": versions}
    
    except HTTPException:
        raise  # Re-raise HTTP exceptions as-is
    except Exception as e:
        error_detail = handle_error(e, f"Failed to get versions for project '{project_id}'")
        raise HTTPException(status_code=500, detail=error_detail)