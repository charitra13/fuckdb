# FuckDB - Database Schema Visualizer

A full-stack application for visualizing and managing database schemas, built with Next.js frontend and FastAPI backend in a clean monorepo structure.

## 🏗️ Architecture

```
fuckdb/
├── apps/
│   ├── web/           # Next.js frontend (React, TypeScript, Tailwind)
│   └── backend/       # FastAPI backend (Python, Supabase)
├── packages/
│   ├── ui/            # Shared UI components (@fuckdb/ui)
│   ├── diagram/       # React-flow & ERD utilities (@fuckdb/diagram)
│   └── types/         # TypeScript shared types (@fuckdb/types)
└── infra/             # Infrastructure configs
```

## 🚀 Quick Start

### Prerequisites

- Node.js (v18 or higher)
- pnpm (v9 or higher)
- Python 3.10+ 

### One-Command Setup

```bash
# Clone the repository
git clone <repo-url>
cd fuckdb

# Run the automated setup script
pnpm run setup
```

This will:
- Install all Node.js dependencies
- Create Python virtual environment
- Install Python dependencies
- Set up environment files

### Manual Setup

If you prefer manual setup:

```bash
# Install Node.js dependencies
pnpm install

# Setup Python backend
cd apps/backend
python3 -m venv venv
./venv/bin/pip install -r requirements.txt
cd ../..
```

## 🔧 Environment Configuration

1. **Backend Environment**: Update `apps/backend/.env.local` with your Supabase credentials:
   ```bash
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_JWT_SECRET=your-jwt-secret
   SUPABASE_SERVICE_ROLE_KEY=your-service-role (optional)
   ENVIRONMENT=development
   DEBUG=true
   ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
   ```

2. **Frontend Environment** (optional): By default, the frontend proxies `/api/*` to the backend via Next.js rewrites, enabling cookie-based auth. If you prefer direct calls, set:
   ```bash
   NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000
   ```

## 🎯 Development

```bash
# Run both frontend and backend
pnpm dev

# Run frontend only (http://localhost:3000)
pnpm dev:web

# Run backend only (http://localhost:8000)
pnpm dev:backend

# Build frontend
pnpm build:web
```

## 🚀 Deployment

### Backend Deployment (Fly.io)

The backend is configured for deployment on Fly.io using Docker. See the detailed deployment guide:

- **[Backend Deployment Guide](apps/backend/DEPLOYMENT.md)** - Complete instructions for deploying to Fly.io

**Quick Start:**
```bash
cd apps/backend
fly launch
fly secrets set SUPABASE_URL=... SUPABASE_ANON_KEY=... # etc.
fly deploy
```

**Key Files:**
- `apps/backend/Dockerfile` - Docker container configuration
- `apps/backend/fly.toml` - Fly.io app configuration
- `apps/backend/.dockerignore` - Files excluded from Docker build

## 📦 Package Structure

- **@fuckdb/ui**: Shared UI components (Button, Card, Form, etc.)
- **@fuckdb/types**: TypeScript interfaces and Zod schemas
- **@fuckdb/diagram**: React-flow wrappers and ERD utilities

## 🛠️ Tech Stack

**Frontend:**
- Next.js 15 with App Router
- React 19
- TypeScript
- Tailwind CSS
- Radix UI components
- React Hook Form + Zod validation

**Backend:**
- FastAPI
- Python 3.10+
- Supabase (Auth & Database)
- Uvicorn server

**Development:**
- pnpm workspaces
- ESLint
- Prettier (if configured)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## 📝 License

[Add your license here]

---

## 📋 Changelog

### Version 1.2 - Multi-Schema Support (December 19, 2025)

**New Features:**
- **Schema Creation from Sidebar**: Users can now create new schemas directly from the explorer sidebar using the new "Create Schema" button (keyboard shortcut: ⇧⌘N / Ctrl+Shift+N)
- **Schema Creation Dialog**: New modal dialog with schema name validation, including:
  - Client-side and server-side validation
  - Reserved name checking (public, pg_catalog, etc.)
  - Duplicate detection
  - Real-time validation feedback with visual indicators
- **Enhanced Table Creation**: The "Create Table" dialog now supports creating tables in new schemas:
  - "Create new schema..." option in schema dropdown
  - Inline schema name validation when creating new schema
  - Seamless workflow from schema creation to table creation
- **Pending Schema State**: Schemas created via the dialog appear immediately in the sidebar with an "empty" indicator, persisting until the first table is added

**Backend Changes:**
- Added `SchemaNameValidator` class to `models/dictionary.py` with validation rules:
  - Must start with a lowercase letter
  - Only lowercase letters, numbers, and underscores allowed
  - Maximum 63 characters
  - Reserved names blocked
- New API endpoint: `GET /api/v1/tables/projects/{project_id}/versions/{version}/schemas/validate`
  - Validates schema names before creation
  - Returns validation status, existence check, and error messages

**Frontend Changes:**
- New component: `create-schema-dialog.tsx` - Modal for schema creation
- Updated `sidebar-toolbar.tsx` - Added "Create Schema" button with Database icon
- Updated `explorer-sidebar-editable.tsx`:
  - Added `pendingSchemas` and `onCreateSchema` props
  - Visual indicator for empty/pending schemas
  - Context menu includes "Add Schema" option
- Updated `create-table-dialog.tsx` - Enhanced schema selection with new schema creation option
- Updated `api.ts` - Added `schemasApi.validate()` method
- Updated `page.tsx` (explorer) - Added pending schemas state management with merge logic

**Keyboard Shortcuts:**
- ⌘N / Ctrl+N: Create new table
- ⇧⌘N / Ctrl+Shift+N: Create new schema

### Version 1.1 - UI/UX Consistency Update (December 15, 2025)

**High Severity Fixes:**
- Removed duplicate `styles/globals.css` file that conflicted with `app/globals.css` design tokens
- Consolidated duplicate component libraries between `apps/web/components/ui/` and `packages/ui/src/`:
  - Badge: Unified border-radius (`rounded-md`), font-weight (`font-medium`), and focus ring styles
  - Dialog: Standardized overlay opacity (`bg-black/50`), border-radius (`rounded-lg`), and close button styling
  - Card: Normalized CardHeader gap to `gap-2`
  - Input: Unified border-radius to `rounded-md`

**Medium Severity Fixes:**
- Added semantic color tokens (`--success`, `--warning`, `--info`) to `globals.css` for consistent theming
- Replaced hardcoded Tailwind colors with design tokens in:
  - `explorer-sidebar-editable.tsx` - Table type icons
  - `explorer-sidebar-enhanced.tsx` - Table type icons
  - `version-switcher.tsx` - Status indicators and warning banners
  - `inline-edit.tsx` - Save/Cancel button icons
  - `explorer-navbar.tsx` - Warning indicators
  - `toast.tsx` - Destructive state colors
- Standardized focus ring implementation across all interactive components to `focus-visible:ring-ring/50 focus-visible:ring-[3px]`
- Normalized form dialog spacing to consistent `py-4` padding
- Fixed container padding inconsistency (explorer-navbar now uses `px-6` to match main navbar)
- Added keyboard accessibility focus indicators to:
  - Version history items (converted from `div` to `button`)
  - Inline edit component (converted display span to focusable `button`)

**Low Severity Fixes:**
- Normalized title component typography across Dialog, Sheet, and Card (`text-lg leading-none font-semibold`)
- Increased minimum badge text size from `text-[9px]` to `text-[10px]` for better readability

### Version 1.0 - Initial Release
- Initial codebase with Next.js frontend and FastAPI backend
- Database schema visualization and design tool
- User authentication with Supabase
- Project and version management