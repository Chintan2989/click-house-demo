# School to Campus & Organization Hierarchy - Implementation Plan

## Overview
Major platform refactoring to introduce:
1. **Organization hierarchy** above campuses
2. **Rename "School" to "Campus"** throughout the platform
3. **Simplified user model** (remove schools/children arrays)
4. **Enrollment number login** support

---

## ✅ COMPLETED: Auth Service Updates

### 1. Organization Module Created
- ✅ **organization.model.ts** - Organization schema with owner, code, contact info
- ✅ **organization.service.ts** - CRUD operations for organizations
- ✅ **organization.controller.ts** - API controllers
- ✅ **organization.routes.ts** - Routes registered at `/api/organizations`
- ✅ **server.ts** - Organization routes integrated

### 2. User Model Updated
- ✅ Removed `schools: ObjectId[]` array
- ✅ Removed `children: ObjectId[]` array
- ✅ Added `organization?: ObjectId` (for admin users)
- ✅ Added `campus?: ObjectId` (for campus-level users)
- ✅ Email made optional for students without email
- ✅ EnrollmentNumber kept for student login

### 3. Authentication Enhanced
- ✅ **Login supports both email AND enrollment number**
- ✅ Updated `ILoginPayload` to accept `email?` OR `enrollmentNumber?`
- ✅ Updated JWT payload structure (removed schools/children, added organization/campus)
- ✅ Updated auth middleware to use new structure
- ✅ Renamed `requireSchoolAccess` → `requireCampusAccess`

### 4. Auth Types Updated
- ✅ `IJwtPayload` now contains: `organization?`, `campus?`, `enrollmentNumber?`
- ✅  `IRegisterPayload` updated with `organization?`, `campus?`
- ✅ All auth services updated to use new structure

---

## 🔄 IN PROGRESS: Data Service - School → Campus Rename

### Files Requiring Rename/Update:

#### Models (7 files):
1. **school.model.ts → campus.model.ts**
   - Rename model from "School" to "Campus"
   - Add `organizationId: ObjectId` field
   - Update all references

2. **student.model.ts**
   - Change `school: ObjectId` → `campus: ObjectId`
   - Change ref from 'School' → 'Campus'

3. **teacher.model.ts**
   - Change `school: ObjectId` → `campus: ObjectId`
   - Change ref from 'School' → 'Campus'

4. **class.model.ts**
   - Change `school: ObjectId` → `campus: ObjectId`
   - Update references

5. **course.model.ts** (Department)
   - Change `school: ObjectId` → `campus: ObjectId`
   - Update references

6. **plan.model.ts**
   - Likely no changes needed (subscription plans are global)

7. **subscription model** (if exists in school module)
   - Change references from school → campus

#### Services (7 files):
1. **school.service.ts → campus.service.ts**
   - Rename all functions (getSchoolById → getCampusById, etc.)
   - Update all internal references
   - Add organization filtering

2. **student.service.ts**
   - Update all `school` parameter names → `campus`
   - Update query filters
   - Update populate statements

3. **teacher.service.ts**
   - Update all `school` references → `campus`

4. **class.service.ts**
   - Update references

5. **course.service.ts**
   - Update references

6. **plan.service.ts**
   - May need updates if it references schools

7. **authService.ts** (in services folder)
   - Update `getSchoolByUserId` → `getCampusByUserId`

#### Controllers (7 files):
1. **school.controller.ts → campus.controller.ts**
   - Rename all handler functions
   - Update parameter names

2. **school.subscription.controller.ts → campus.subscription.controller.ts**
   - Update references

3. **student.controller.ts**
   - Update parameter names (schoolId → campusId)

4. **teacher.controller.ts**
   - Update references

5. **class.controller.ts**
   - Update references

6. **course.controller.ts**
   - Update references

7. **plan.controller.ts**
   - Check for school references

#### Routes (7 files):
1. **school.routes.ts → campus.routes.ts**
   - Rename routes `/api/schools` → `/api/campuses`
   - Update all route handlers

2. **student.routes.ts**
   - Update query parameter names

3. **teacher.routes.ts**
   - Update references

4. **class.routes.ts**
   - Update references

5. **course.routes.ts**
   - Update references

6. **Other route files**
   - Check for school references

#### Server Configuration:
1. **server.ts**
   - Change import: `schoolRoutes` → `campusRoutes`
   - Change route: `/api/schools` → `/api/campuses`

2. **middleware/auth.middleware.ts** (data-service)
   - Update any school references in middleware
   - Update types to use campus

---

## 📝 PENDING: Frontend Updates

### 1. Create Organization Setup Page
**New File:** `src/app/create-organization/page.tsx`
- Form fields: name, code, email, phone, address, city, state, country, website
- Submit creates organization via `POST /api/organizations`
- Redirects to subscription page after success
- Follow existing UI styling patterns

### 2. Update Auth Flow
**Files to Update:**
- `src/services/authService.ts`
  - Update user types (remove schools/children, add organization/campus)
  - Add organization creation function
  - Update login to support enrollment number
  
- `src/app/login/page.tsx`
  - Add option to login with enrollment number
  - Update form to show "Email or Enrollment Number" field

- `AuthChecker.tsx`
  - Update routing logic:
    - After register → redirect to `/create-organization`
    - After organization → redirect to `/subscription`
    - After subscription → redirect to `/setup-campus`
  - Update user type references

### 3. Rename School to Campus
**Files Requiring "School" → "Campus" Text Changes:**

#### Pages:
- `setup-school/page.tsx` → `setup-campus/page.tsx`
- All dashboard references to "school"

#### Components:
- `SchoolInactiveOverlay/` → `CampusInactiveOverlay/`
- `AdminPanel/AdminPanel.tsx` - Update all "school" text
- `SuperAdminPanel/` - Update references
- `ProfilePanel/` - Update user school → campus
- `TeacherPanel/` - Update references
- `StudentPanel/` - Update references
- All other panels that reference "school"

#### Services:
- `src/services/schoolService.ts` → `campusService.ts`
  - Rename all functions
  - Update API endpoints

- `src/services/dataService.ts`
  - Update all school references to campus
  - Update API endpoints

#### Types:
- `src/types/models.ts`
  - Rename `School` interface → `Campus`
  - Add `Organization` interface
  - Update all model interfaces that reference school

- `src/types/index.ts`
  - Update user type (remove schools/children, add organization/campus)

### 4. Update API Client
- `src/lib/apiClient.ts`
  - Check for any hardcoded school references

### 5. Update Routing
- `src/app/layout.tsx` or routing configuration
  - Update paths
  - Update navigation

---

## 🔍 Required Testing After Implementation

### Backend Testing:
1. ✅ Organization CRUD operations
2. ✅ User registration with organization
3. ✅ Login with email
4. ✅ Login with enrollment number
5. ⏳ Campus CRUD operations (after rename)
6. ⏳ Student/Teacher creation with campusId
7. ⏳ JWT token structure validation
8. ⏳ Campus-scoped data access

### Frontend Testing:
1. ⏳ Organization creation flow
2. ⏳ Subscription flow
3. ⏳ Campus creation flow
4. ⏳ Login with email
5. ⏳ Login with enrollment number
6. ⏳ All dashboard panels with "campus" terminology
7. ⏳ Data fetching with correct campusId

---

## 📊 Progress Summary

### ✅ Completed (30%):
- Organization model & APIs
- User model restructuring
- Authentication enhancements
- JWT & middleware updates

### 🔄 In Progress (0%):
- Data Service School → Campus rename

### ⏳ Pending (70%):
- 40% - Data Service updates (models, services, controllers, routes)
- 30% - Frontend updates (pages, components, services, types)

---

## ⚠️ Breaking Changes

### API Endpoints:
- `/api/schools/*` → `/api/campuses/*`
- `/api/organizations/*` - NEW

### Request/Response Structure:
- User object no longer contains `schools[]` or `children[]`
- User object now contains `organization?` and `campus?`
- Login accepts `email?` OR `enrollmentNumber?`

### Database Changes:
- User collection: fields restructured
- All models: `school` field → `campus` field
- All models: add `organization` field
- New collection: `organizations`

---

## 🚀 Next Steps

### Option A: Complete Automated Refactoring
Continue with automated updates to:
1. Rename all School → Campus in data service (~50 files)
2. Update frontend pages and components (~40 files)
3. Update types and services (~10 files)
** Estimated: 100+ file changes**

### Option B: Phased Approach
1. Complete data service backend changes first
2. Test backend APIs
3. Then move to frontend
4. Test end-to-end

### Option C: Provide Migration Scripts
- Create migration scripts for database
- Provide file rename scripts
- Let user execute manually

---

## 📝 Recommended Approach

Given the scope, I recommend:

1. **Phase 1** (Backend): Complete School → Campus rename in data-service
2. **Phase 2** (Frontend): Create organization page + update routing
3. **Phase 3** (Frontend): Mass rename School → Campus in UI
4. **Phase 4** (Testing): End-to-end testing
5. **Phase 5** (Database): Migration scripts

**Proceed with Phase 1?** This involves:
- Creating campus.model.ts
- Updating all backend models to use campus
- Renaming all services/controllers/routes
- ~50 file changes

Let me know if you want me to:
- **Continue automatically** with all remaining changes
- **Proceed phase by phase** (recommended)
- **Pause and provide guidance** for manual implementation
