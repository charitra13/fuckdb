"""
Projects API endpoints for FuckDB Backend.
Handles CRUD operations for projects.
"""

from fastapi import APIRouter, HTTPException, Depends, Request
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime
from uuid import UUID
from core.config import settings
from core.db import supabase
from core.security import get_current_user, get_user_id
from core.logger import get_logger

logger = get_logger(__name__)

router = APIRouter()


# =============================
# Request/Response Models
# =============================
class CreateProjectRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=100, description="Project name")
    description: Optional[str] = Field(None, max_length=500, description="Project description")


class UpdateProjectRequest(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=100, description="Project name")
    description: Optional[str] = Field(None, max_length=500, description="Project description")


class ProjectResponse(BaseModel):
    id: str
    owner_id: str
    name: str
    description: Optional[str]
    created_at: datetime
    updated_at: Optional[datetime]


class ProjectListResponse(BaseModel):
    status: str
    projects: List[ProjectResponse]
    total: int


class ProjectDetailResponse(BaseModel):
    status: str
    project: ProjectResponse


# =============================
# Helper Functions
# =============================
def handle_project_error(error: Exception, context: str = "Project operation failed") -> str:
    """Handle project errors with appropriate detail level."""
    if settings.DEBUG:
        error_detail = f"{context}: {str(error)}"
        logger.error(error_detail)
    else:
        error_detail = context
    return error_detail


# =============================
# Project Endpoints
# =============================
@router.get("", response_model=ProjectListResponse)
@router.get("/", response_model=ProjectListResponse)
def list_projects(
    request: Request,
    user=Depends(get_current_user),
    limit: int = 100,
    offset: int = 0
):
    """
    List all projects for the authenticated user.
    Supports pagination with limit and offset.
    """
    try:
        user_id = get_user_id(user)
        
        # Fetch projects from Supabase
        query = supabase.table("projects").select("*").eq("owner_id", user_id)
        
        # Apply pagination
        if offset > 0:
            query = query.range(offset, offset + limit - 1)
        else:
            query = query.limit(limit)
        
        # Order by creation date (newest first)
        query = query.order("created_at", desc=True)
        
        response = query.execute()
        
        projects = []
        if response.data:
            projects = [
                ProjectResponse(
                    id=project["id"],
                    owner_id=project["owner_id"],
                    name=project["name"],
                    description=project.get("description"),
                    created_at=project["created_at"],
                    updated_at=project.get("updated_at")
                )
                for project in response.data
            ]
        
        logger.info(f"Listed {len(projects)} projects for user {user_id}")
        
        return ProjectListResponse(
            status="success",
            projects=projects,
            total=len(projects)
        )
        
    except HTTPException:
        raise
    except Exception as e:
        error_detail = handle_project_error(e, "Failed to list projects")
        raise HTTPException(status_code=500, detail=error_detail)


@router.post("", response_model=ProjectDetailResponse)
@router.post("/", response_model=ProjectDetailResponse)
def create_project(
    project_data: CreateProjectRequest,
    request: Request,
    user=Depends(get_current_user)
):
    """
    Create a new project for the authenticated user.
    """
    try:
        user_id = get_user_id(user)
        
        # Prepare project data
        new_project = {
            "owner_id": user_id,
            "name": project_data.name.strip(),
            "description": project_data.description.strip() if project_data.description else None
        }
        
        # Insert into Supabase
        response = supabase.table("projects").insert(new_project).execute()
        
        if not response.data or len(response.data) == 0:
            raise HTTPException(status_code=500, detail="Failed to create project")
        
        created_project = response.data[0]
        
        logger.info(f"Project created: {created_project['id']} by user {user_id}")
        
        return ProjectDetailResponse(
            status="success",
            project=ProjectResponse(
                id=created_project["id"],
                owner_id=created_project["owner_id"],
                name=created_project["name"],
                description=created_project.get("description"),
                created_at=created_project["created_at"],
                updated_at=created_project.get("updated_at")
            )
        )
        
    except HTTPException:
        raise
    except Exception as e:
        error_detail = handle_project_error(e, "Failed to create project")
        raise HTTPException(status_code=500, detail=error_detail)


@router.get("/{project_id}", response_model=ProjectDetailResponse)
def get_project(
    project_id: str,
    request: Request,
    user=Depends(get_current_user)
):
    """
    Get details for a specific project.
    User must own the project to access it.
    """
    try:
        user_id = get_user_id(user)
        
        # Fetch project with ownership check
        response = supabase.table("projects").select("*").eq("id", project_id).eq("owner_id", user_id).single().execute()
        
        if not response.data:
            raise HTTPException(status_code=404, detail=f"Project not found")
        
        project = response.data
        
        return ProjectDetailResponse(
            status="success",
            project=ProjectResponse(
                id=project["id"],
                owner_id=project["owner_id"],
                name=project["name"],
                description=project.get("description"),
                created_at=project["created_at"],
                updated_at=project.get("updated_at")
            )
        )
        
    except HTTPException:
        raise
    except Exception as e:
        error_detail = handle_project_error(e, f"Failed to get project")
        raise HTTPException(status_code=500, detail=error_detail)


@router.put("/{project_id}", response_model=ProjectDetailResponse)
def update_project(
    project_id: str,
    project_data: UpdateProjectRequest,
    request: Request,
    user=Depends(get_current_user)
):
    """
    Update an existing project.
    User must own the project to update it.
    """
    try:
        user_id = get_user_id(user)
        
        # Check project ownership
        existing = supabase.table("projects").select("id").eq("id", project_id).eq("owner_id", user_id).single().execute()
        
        if not existing.data:
            raise HTTPException(status_code=404, detail="Project not found")
        
        # Prepare update data
        update_data = {}
        if project_data.name is not None:
            update_data["name"] = project_data.name.strip()
        if project_data.description is not None:
            update_data["description"] = project_data.description.strip() if project_data.description else None
        
        if not update_data:
            raise HTTPException(status_code=400, detail="No fields to update")
        
        update_data["updated_at"] = datetime.utcnow().isoformat()
        
        # Update project
        response = supabase.table("projects").update(update_data).eq("id", project_id).execute()
        
        if not response.data or len(response.data) == 0:
            raise HTTPException(status_code=500, detail="Failed to update project")
        
        updated_project = response.data[0]
        
        logger.info(f"Project updated: {project_id} by user {user_id}")
        
        return ProjectDetailResponse(
            status="success",
            project=ProjectResponse(
                id=updated_project["id"],
                owner_id=updated_project["owner_id"],
                name=updated_project["name"],
                description=updated_project.get("description"),
                created_at=updated_project["created_at"],
                updated_at=updated_project.get("updated_at")
            )
        )
        
    except HTTPException:
        raise
    except Exception as e:
        error_detail = handle_project_error(e, "Failed to update project")
        raise HTTPException(status_code=500, detail=error_detail)


@router.delete("/{project_id}")
def delete_project(
    project_id: str,
    request: Request,
    user=Depends(get_current_user)
):
    """
    Delete a project and all associated data.
    User must own the project to delete it.
    """
    try:
        user_id = get_user_id(user)
        
        # Check project ownership
        existing = supabase.table("projects").select("id").eq("id", project_id).eq("owner_id", user_id).single().execute()
        
        if not existing.data:
            raise HTTPException(status_code=404, detail="Project not found")
        
        # Delete project (cascade will handle related data if configured)
        supabase.table("projects").delete().eq("id", project_id).execute()
        
        logger.info(f"Project deleted: {project_id} by user {user_id}")
        
        return {
            "status": "success",
            "message": "Project deleted successfully"
        }
        
    except HTTPException:
        raise
    except Exception as e:
        error_detail = handle_project_error(e, "Failed to delete project")
        raise HTTPException(status_code=500, detail=error_detail)