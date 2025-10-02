# Guide: Refactoring FuckDB Backend API Structure

This guide explains how to restructure the **FastAPI backend** (`apps/backend/`) for FuckDB to support upcoming features like Schema Explorer, granular table/column APIs, and ERD editing. The goal is to avoid technical debt, improve scalability, and align with industry best practices.

---

## 1. Problems with Current Structure
- Flat directory (`main.py`, `auth.py`, `auth_utils.py`) → all logic in one place.
- Hard to add new APIs (tables, columns, ERD, import/export).
- Mixing concerns: routes, database calls, and business logic in single files.
- No versioning of APIs (e.g., `/v1/`, `/v2/`).
- No clear separation between **routers**, **services**, and **repositories**.

---

## 2. New Optimized Directory Structure

```
apps/backend/
├── main.py                  # FastAPI entrypoint (app creation)
├── core/                    # Core configs
│   ├── config.py            # Load env variables (.env.local)
│   ├── db.py                # Supabase + Mongo connections
│   ├── security.py          # Auth helpers, JWT handling
│   └── logger.py            # Logging setup
│
├── api/                     # Routers grouped by domain
│   ├── v1/                  # Version 1 of APIs
│   │   ├── __init__.py
│   │   ├── auth.py          # Login, profile
│   │   ├── projects.py      # Project CRUD
│   │   ├── versions.py      # Dictionary versions
│   │   ├── tables.py        # Table-level APIs
│   │   ├── columns.py       # Column-level APIs
│   │   ├── erd.py           # ERD save/update APIs
│   │   └── import_export.py # Import CSV/Excel + Export SQL
│   └── __init__.py
│
├── models/                  # Pydantic + schema models
│   ├── __init__.py
│   ├── project.py
│   ├── version.py
│   ├── table.py
│   ├── column.py
│   ├── erd.py
│   └── user.py
│
├── services/                # Business logic layer
│   ├── __init__.py
│   ├── project_service.py
│   ├── dictionary_service.py
│   ├── erd_service.py
│   ├── import_service.py
│   └── export_service.py
│
├── repositories/            # Data access layer
│   ├── __init__.py
│   ├── postgres_repo.py     # Postgres CRUD (Supabase)
│   ├── mongo_repo.py        # Mongo Atlas CRUD
│   └── cache_repo.py        # Optional (Redis)
│
├── utils/                   # Common utilities
│   ├── __init__.py
│   ├── validators.py
│   ├── response.py
│   └── errors.py
│
├── tests/                   # Unit tests per module
│   ├── __init__.py
│   ├── test_projects.py
│   ├── test_versions.py
│   ├── test_tables.py
│   └── test_auth.py
│
├── requirements.txt
└── env.example
```

---

## 3. Migration Steps

### Step 1: Core Setup
- Create `core/config.py` → loads `.env.local` variables.
- Create `core/db.py` → initializes Supabase + Mongo clients.
- Create `core/security.py` → JWT verification, auth utils.
- Update `main.py` to import routers from `api/v1/`.

### Step 2: Move Existing Code
- Move `auth.py` → `api/v1/auth.py`.
- Move `auth_utils.py` → `core/security.py`.
- Keep only app initialization + router registration in `main.py`.

### Step 3: Add Domain Routers
- Create new router files:
  - `projects.py` → CRUD for projects.
  - `versions.py` → create, fetch, update dictionary versions.
  - `tables.py`, `columns.py` → granular APIs for schema editing.
  - `erd.py` → endpoints for saving ERD node/edge layout.
  - `import_export.py` → import (CSV/Excel) + export (SQL dialects).

### Step 4: Add Services Layer
- Business logic should move into `services/`.
- Example:
  - `project_service.py` → create_project, get_projects.
  - `dictionary_service.py` → create_version, update_schema.
  - `erd_service.py` → save_erd_layout.
- Routers call service functions; services call repositories.

### Step 5: Add Repositories
- `postgres_repo.py` → wrapper around Supabase/Postgres queries.
- `mongo_repo.py` → wrapper around Mongo Atlas.
- Keeps DB logic separate from API.

### Step 6: Add Models
- Define **Pydantic models** in `models/` for request/response.
- Example: `ProjectCreate`, `ProjectResponse`, `TableSchema`, `ERDNode`, etc.

### Step 7: Add Utilities
- `validators.py` → reusable Pydantic validators.
- `response.py` → standardize API responses.
- `errors.py` → custom exceptions + error handling middleware.

### Step 8: Testing Setup
- Create `tests/` directory.
- Write unit tests for each API (auth, projects, versions).
- Use FastAPI `TestClient` for integration testing.

---

## 4. Example Flow (After Refactor)
1. **User creates new project**
   - Request → `api/v1/projects.py`
   - Calls → `project_service.py`
   - Calls → `postgres_repo.py` (insert project row)
   - Response → Pydantic model

2. **User edits schema table**
   - Request → `api/v1/tables.py`
   - Calls → `dictionary_service.py`
   - Calls → `mongo_repo.py` (update Mongo document)
   - Response → Updated JSON

---

## 5. Benefits
- Scalable: easy to add new endpoints.
- Maintainable: business logic isolated from routes.
- Testable: unit tests can mock repositories.
- Versioned: `api/v1/` keeps room for future `v2`.
- Developer-friendly: clear boundaries between layers.

---

## 6. Next Steps
- Implement **router skeletons** in `api/v1/`.
- Move existing auth & project APIs.
- Add dictionary/ERD services.
- Write first tests in `tests/`.
- Update `Version.md` with refactor changes.

---

✅ After this restructure, you’ll have a **clean backend foundation**. Then you can safely proceed to implement the **Schema Explorer frontend + backend APIs** without fear of messy rewrites.

