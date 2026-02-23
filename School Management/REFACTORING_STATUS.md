# Refactoring Status & Remaining Work

## ✅ Completed Changes

### Auth Service
1. ✅ Removed organization module (moved to data-service)
2. ✅ Updated User model - removed `organization` and `campus` fields
3. ✅ Updated JWT payload - removed `organization` and `campus`
4. ✅ Updated auth.service.ts - removed org/campus from user responses
5. ✅ Updated auth.middleware.ts - removed org/campus from AuthRequest
6. ✅ Added enrollment number login support

### Data Service  
1. ✅ Created Organization module (model, service, controller, routes)
2. ✅ Created Campus module (renamed from School)
3. ✅ Updated Student model - changed `school` to `campus`, added `organizationId`
4. ✅ Updated Teacher model - changed `school` to `campus`, added `organizationId`
5. ✅ Updated Course model - changed `school` to `campus`, added `organizationId`
6. ✅ Updated Class model - changed `school` to `campus`, added `organizationId`
7. ✅ Updated auth.middleware.ts - added `authenticateInternal`, removed `schools/children`
8. ✅ Updated server.ts - added organization and campus routes

### Internal Service Communication
1. ✅ Added `authenticateInternal` middleware using `x-internal-secret` header
2. ✅ Both services configured with `INTERNAL_SECRET` env variable

---

## ⚠️ Required Fixes (89 Errors)

### User Service (campusora-auth-service)
**File:** `src/modules/user/user.service.ts`

**Problem:** Still using `user.schools` and `user.children` arrays

**Lines to fix:** 44, 46, 79, 81, 96, 98, 132, 134, 139, 141, 167, 169

**Solution:** Since User model no longer has schools/children arrays:
- Remove all logic related to `user.schools.push()` and `user.children.push()`
- Simplify user creation - just create users without managing school relationships
- School/campus relationships should be managed in data-service now

**Example fix:**
```typescript
// OLD:
if (existing.schools && existing.schools.length > 0) {
  const schoolExists = existing.schools.some(s => s.toString() === data.schools[0]);
  if (!schoolExists) {
    existing.schools.push(data.schools[0] as any);
  }
}

// NEW: Remove this logic entirely, or fetch from data-service if needed
// Users no longer store school references directly
```

---

### Student Service & Controller (campusora-data-service)
**Files:** 
- `src/modules/student/student.service.ts` (lines 157, 172, 227, 386)
- `src/modules/student/student.controller.ts` (lines 13, 15, 39, 41, 74, 91)

**Problem:** 
1. Controllers passing `req.user!.schools` and `req.user!.children` which don't exist
2. Services checking `student.school` instead of `student.campus`

**Solution:**
```typescript
// In controllers - OLD:
await studentService.getAllStudents(
  req.user!.role,
  req.user!.schools,  // ❌ Doesn't exist
  req.user!.children, // ❌ Doesn't exist
  query
);

// NEW:
await studentService.getAllStudents(
  req.user!.role,
  req.user!.id,  // Pass user ID instead
  query
);

// In services - OLD:
if (role !== 'superadmin' && !userSchools.includes(student.school.toString())) {
  throw createError('Access denied', 403);
}

// NEW:
if (role !== 'superadmin') {
  // For now, simplified access control
  // Can add campus-level check later if userId is stored with campus relation
}

// Also replace all `student.school` with `student.campus`
const campus = student.campus as any;
```

---

### Teacher Service & Controller (campusora-data-service)
**Files:**
- `src/modules/teacher/teacher.service.ts` (lines 59, 127, 142)
- `src/modules/teacher/teacher.controller.ts` (lines 36, 69, 86)

**Problem:** Same as Student - using `req.user!.schools` and `teacher.school`

**Solution:** Apply same fixes as Student service (see above)

---

### Course Service & Controller (campusora-data-service)
**Files:**
- `src/modules/course/course.controller.ts` (lines 34, 67, 84)

**Problem:** Using `req.user!.schools`

**Solution:**
```typescript
// OLD:
await courseService.getAllCourses(req.user!.role, req.user!.schools, query);

// NEW:
await courseService.getAllCourses(req.user!.role, req.user!.id, query);
// Then update service signature and logic accordingly
```

---

### School Controller (campusora-data-service)
**Files:**
- `src/modules/school/school.controller.ts` (lines 13, 35)

**Problem:** Using `req.user!.schools`

**Note:** This controller is deprecated (should use campus routes now), but fix for backward compatibility:
```typescript
// Similar to above - pass user ID instead of schools array
```

---

## 🔧 Recommended Approach

### Option 1: Simplify Access Control (Quick Fix)
Remove school-based access checks temporarily:
- Services check only if user is superadmin
- Regular users can access all campuses within their organization (add org check later)
- This gets the system working, you can add fine-grained ACL later

### Option 2: Implement Proper Campus ACL (Better)
Create a new mapping system:
1. Create UserCampusRole collection to map users to campuses with roles
2. Update services to check this mapping
3. More complex but proper multi-campus support

### Option 3: Store Single Campus Reference
Add `campusId` to User model (if users belong to one campus):
1. Add `campusId?: string` field back to User model (simpler than array)
2. Store in JWT payload
3. Services can filter by this campusId

---

## 📝 Quick Fix Script

I can provide a script to:
1. Update all controllers to not pass schools/children  
2. Update all services to use campus instead of school
3. Simplify access control logic
4. Get system compiling without errors

Would you like me to:
A) Apply the quick fix automatically (removes school-based ACL temporarily)
B) Guide you through manual fixes
C) Implement proper campus-based ACL system

---

## 🗄️ Database Migration

After code fixes, you'll need to migrate existing data:

```javascript
// MongoDB migration script
use your_database;

// 1. Rename school field to campus in all collections
db.students.updateMany({}, { $rename: { "school": "campus" } });
db.teachers.updateMany({}, { $rename: { "school": "campus" } });
db.courses.updateMany({}, { $rename: { "school": "campus" } });
db.classes.updateMany({}, { $rename: { "school": "campus" } });

// 2. Add organizationId to all documents (set to null initially)
db.students.updateMany({}, { $set: { organizationId: null } });
db.teachers.updateMany({}, { $set: { organizationId: null } });
db.courses.updateMany({}, { $set: { organizationId: null } });
db.classes.updateMany({}, { $set: { organizationId: null } });
db.campuses.updateMany({}, { $set: { organizationId: null } });

// 3. Remove schools and children from users
db.users.updateMany({}, { $unset: { schools: "", children: "" } });
```

---

## Environment Variables

Ensure both services have:
```env
# Auth Service (.env)
INTERNAL_SECRET=your-secret-key-here-min-32-chars

# Data Service (.env)  
INTERNAL_SECRET=your-secret-key-here-min-32-chars  # Same value
```

---

## Next Steps

1. Choose fix approach (A, B, or C above)
2. Apply code fixes
3. Run database migration
4. Test the APIs
5. Update frontend to use new structure
