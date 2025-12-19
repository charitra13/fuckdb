"""
Columns API endpoints for FuckDB Backend.

DEPRECATED: Column operations should be performed via the Tables API.
- Use PATCH /api/v1/tables/projects/{project_id}/versions/{version}/tables/{table_name}
  to update columns (send the full columns array)
- Use DELETE /api/v1/tables/projects/{project_id}/versions/{version}/tables/{table_name}/columns/{column_name}
  to delete a specific column

This module is kept for backward compatibility and API documentation purposes.
"""

from fastapi import APIRouter, HTTPException, Depends, Request
from pydantic import BaseModel
from typing import Optional, Dict, Any
from core.security import get_current_user

router = APIRouter()


# =============================
# Request/Response Models
# =============================
class ColumnSchema(BaseModel):
    """Column schema for documentation purposes."""
    name: str
    data_type: str
    nullable: bool = True
    primary_key: bool = False
    foreign_key: Optional[Dict[str, str]] = None
    default: Optional[Any] = None
    description: Optional[str] = None


# =============================
# Deprecation Response Helper
# =============================
def deprecation_response(operation: str, alternative: str) -> Dict[str, Any]:
    """Return a deprecation notice with alternative endpoint info."""
    return {
        "status": "deprecated",
        "message": f"This endpoint is deprecated. {operation}",
        "alternative": alternative,
        "documentation": "/docs"
    }


# =============================
# Column Endpoints (Deprecated)
# =============================
@router.get("/{project_id}/{version_id}/{table_name}")
def list_columns(
    project_id: str, 
    version_id: str, 
    table_name: str, 
    request: Request, 
    user=Depends(get_current_user)
):
    """
    List all columns in a table.
    
    DEPRECATED: Use GET /api/v1/tables/projects/{project_id}/versions/{version}/tables/{table_name}
    to get table details including columns.
    """
    raise HTTPException(
        status_code=410,
        detail=deprecation_response(
            "Use the Tables API to get table details including columns.",
            f"GET /api/v1/tables/projects/{project_id}/versions/{version_id}/tables/{table_name}"
        )
    )


@router.post("/{project_id}/{version_id}/{table_name}")
def add_column(
    project_id: str, 
    version_id: str, 
    table_name: str, 
    column: ColumnSchema, 
    request: Request, 
    user=Depends(get_current_user)
):
    """
    Add a new column to table.
    
    DEPRECATED: Use PATCH /api/v1/tables/projects/{project_id}/versions/{version}/tables/{table_name}
    with the full columns array including the new column.
    """
    raise HTTPException(
        status_code=410,
        detail=deprecation_response(
            "Use the Tables API PATCH endpoint to update table columns.",
            f"PATCH /api/v1/tables/projects/{project_id}/versions/{version_id}/tables/{table_name}"
        )
    )


@router.put("/{project_id}/{version_id}/{table_name}/{column_name}")
def update_column(
    project_id: str, 
    version_id: str, 
    table_name: str, 
    column_name: str, 
    column: ColumnSchema, 
    request: Request, 
    user=Depends(get_current_user)
):
    """
    Update existing column.
    
    DEPRECATED: Use PATCH /api/v1/tables/projects/{project_id}/versions/{version}/tables/{table_name}
    with the full columns array including the updated column.
    """
    raise HTTPException(
        status_code=410,
        detail=deprecation_response(
            "Use the Tables API PATCH endpoint to update table columns.",
            f"PATCH /api/v1/tables/projects/{project_id}/versions/{version_id}/tables/{table_name}"
        )
    )


@router.delete("/{project_id}/{version_id}/{table_name}/{column_name}")
def delete_column(
    project_id: str, 
    version_id: str, 
    table_name: str, 
    column_name: str, 
    request: Request, 
    user=Depends(get_current_user)
):
    """
    Delete a column from table.
    
    DEPRECATED: Use DELETE /api/v1/tables/projects/{project_id}/versions/{version}/tables/{table_name}/columns/{column_name}
    """
    raise HTTPException(
        status_code=410,
        detail=deprecation_response(
            "Use the Tables API DELETE column endpoint.",
            f"DELETE /api/v1/tables/projects/{project_id}/versions/{version_id}/tables/{table_name}/columns/{column_name}"
        )
    )
