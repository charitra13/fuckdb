# New Project Feature - Implementation Guide

## Overview
This guide provides step-by-step instructions to implement a "New Project" feature where authenticated users can create projects via a dialog form. The project data will be persisted in Supabase and displayed in the UI.

---

## Phase 1: Database Analysis & Verification

### Current Database Structure
From Supabase analysis:
- **Table**: `projects`
  - `id` (uuid, primary key, auto-generated)
  - `owner_id` (uuid, foreign key to users.id)
  - `name` (text, required)
  - `description` (text, nullable)
  - `created_at` (timestamptz, auto-generated)

### RLS Status
- `projects` table has RLS **disabled**
- Manual access control via `owner_id` check is required in backend

### Required Actions
1. Verify that `uuid_generate_v4()` extension is enabled for auto-generating project IDs
2. Consider enabling RLS on projects table in future iterations for better security

---

## Phase 2: Backend API Implementation

### Location
`/apps/backend/main.py`

### New Endpoint Required
**POST** `/projects`

### Implementation Details

**Position**: Add after the existing `/projects` GET endpoint (around line 150)

**Authentication**: Use `Depends(get_current_user)` dependency

**Request Body Schema**:
- `name` (string, required, max 100 characters)
- `description` (string, optional, max 500 characters)

**Logic Flow**:
1. Extract user ID from JWT token via `user.get('sub')`
2. Validate input data (name is required, proper length constraints)
3. Insert into Supabase `projects` table with:
   - Generated `id` (automatic)
   - `owner_id` from authenticated user
   - `name` from request body
   - `description` from request body
   - `created_at` (automatic)
4. Return created project with status "success"

**Error Handling**:
- 401 if user not authenticated
- 400 if name is missing or validation fails
- 500 for database errors

**Response Format**:
```json
{
  "status": "success",
  "project": {
    "id": "uuid",
    "name": "string",
    "description": "string",
    "created_at": "timestamp",
    "owner_id": "uuid"
  }
}
```

---

## Phase 3: Frontend API Integration

### Location
`/apps/web/lib/api.ts`

### Update Required
In the `projectsApi` object (around line 175), add a new method:

**Method Name**: `createProject`

**Parameters**:
- `name` (string)
- `description` (optional string)

**HTTP Method**: POST to `/projects`

**Return Type**: Promise with status and created project object

**Implementation Pattern**: Follow the same structure as `getProjects()` using `apiClient.post()`

---

## Phase 4: UI Component - Dialog Implementation

### Required Package Installation
Add `@radix-ui/react-dialog` to `/packages/ui`:
1. Update `packages/ui/package.json` dependencies
2. Run `pnpm install` from project root

### New Component Creation

**File**: `/packages/ui/src/dialog.tsx`

**Component**: Reusable Dialog component using Radix UI primitives

**Exports Needed**:
- `Dialog` (root)
- `DialogTrigger`
- `DialogContent`
- `DialogHeader`
- `DialogTitle`
- `DialogDescription`
- `DialogFooter`

**Styling**: Use Tailwind classes, follow existing component patterns in `button.tsx` and `card.tsx`

**Update**: `/packages/ui/src/index.ts` to export dialog components

---

## Phase 5: Projects Page - New Project Dialog

### Location
`/apps/web/app/projects/page.tsx`

### State Management Required

**New State Variables**:
1. `isDialogOpen` (boolean) - controls dialog visibility
2. `isCreating` (boolean) - loading state during creation
3. `formData` (object) - holds name and description

### Dialog Integration Points

**Trigger Location**: Replace the `alert()` call in `handleNewProject()` function (line 87)

**New Functionality**:
1. Open dialog on "New project" button click
2. Dialog contains form with:
   - Name input (required, text input)
   - Description textarea (optional, multiline)
   - Cancel button (closes dialog)
   - Create button (submits form)

### Form Submission Logic

**Function**: `handleCreateProject` (new async function)

**Flow**:
1. Validate form data (name cannot be empty)
2. Set `isCreating` to true
3. Call `api.projects.createProject()` with form data
4. On success:
   - Add new project to local `projects` state array (prepend to beginning)
   - Update `filteredProjects` state
   - Close dialog
   - Reset form data
5. On error:
   - Display error message (toast or inline)
6. Finally: Set `isCreating` to false

### State Synchronization

**After Successful Creation**:
- New project appears immediately in the projects grid (optimistic UI update)
- Alternatively, refetch projects list to ensure consistency

---

## Phase 6: Form Validation & UX

### Client-Side Validation
- Name field: Required, 1-100 characters
- Description field: Optional, max 500 characters
- Disable "Create" button when name is empty or during submission

### Loading States
- Show spinner/loading text on "Create" button during submission
- Disable all form inputs during submission
- Prevent dialog close during submission

### Error Handling
- Display user-friendly error messages
- Handle network errors gracefully
- Show specific errors for validation failures

### Success Feedback
- Close dialog immediately on success
- Optional: Show brief success notification
- Focus returns to projects grid

---

## Phase 7: Testing Checklist

### Authentication Flow
- [ ] Verify user must be logged in to access /projects page
- [ ] Verify JWT token is sent with create project request
- [ ] Verify 401 error handling when token is invalid

### Dialog Behavior
- [ ] Dialog opens when "New project" button is clicked
- [ ] Dialog closes on Cancel button click
- [ ] Dialog closes on successful creation
- [ ] Dialog does not close during submission
- [ ] Form data persists during validation errors

### Data Persistence
- [ ] New project appears in Supabase projects table
- [ ] owner_id is correctly set to authenticated user's ID
- [ ] created_at timestamp is properly generated
- [ ] UUID is auto-generated for project ID

### UI State Management
- [ ] New project immediately appears in projects list
- [ ] Search functionality works with newly created projects
- [ ] Project count updates correctly
- [ ] Empty state disappears when first project is created

### Edge Cases
- [ ] Duplicate project names are allowed (no uniqueness constraint)
- [ ] Very long names/descriptions are handled
- [ ] Special characters in name/description work correctly
- [ ] Network timeout during creation shows appropriate error

---

## Implementation Order for WARP.dev AI Agent

### Step 1: Backend API Endpoint
**Priority**: CRITICAL  
**File**: `apps/backend/main.py`  
**Action**: Create POST /projects endpoint with authentication and Supabase integration

### Step 2: Frontend API Client
**Priority**: CRITICAL  
**File**: `apps/web/lib/api.ts`  
**Action**: Add createProject method to projectsApi object

### Step 3: Dialog Component
**Priority**: HIGH  
**Files**: 
- `packages/ui/package.json`
- `packages/ui/src/dialog.tsx`
- `packages/ui/src/index.ts`  
**Action**: Install Radix Dialog, create reusable dialog component, export it

### Step 4: Projects Page Integration
**Priority**: HIGH  
**File**: `apps/web/app/projects/page.tsx`  
**Action**: Add dialog state, form handling, and API integration

### Step 5: Testing & Refinement
**Priority**: MEDIUM  
**Action**: Manual testing of all flows, error handling verification

---

## Key Security Considerations

1. **Authentication**: All project creation requests must include valid JWT token via cookies
2. **Authorization**: Backend must verify owner_id matches authenticated user
3. **Input Sanitization**: Validate and sanitize name/description fields
4. **RLS (Future)**: Consider enabling Row Level Security on projects table
5. **Rate Limiting**: Consider adding rate limits for project creation (future enhancement)

---

## Success Metrics

- User can create a project in under 10 seconds
- No page reload required for new project to appear
- Error states are clear and actionable
- Dialog UX feels responsive and intuitive

---

## Future Enhancements (Out of Scope)

1. Project templates or presets
2. Bulk project import
3. Project duplication
4. Project archiving/soft delete
5. Project sharing/collaboration settings
6. Rich text editor for descriptions
7. Project tags/categories
8. Project search optimization with debouncing