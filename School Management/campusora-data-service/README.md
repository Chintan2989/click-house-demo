# sm-data-service

Data microservice for the School Management System. Handles teachers, students, and courses.

## Tech Stack

- **Node.js** + **Express** — HTTP server
- **TypeScript** (strict mode) — type safety
- **MongoDB** + **Mongoose** — database & ODM
- **JWT** — token verification (issued by sm-auth-service)
- **Helmet** + **CORS** + **express-rate-limit** — security
- **Zod** — runtime validation

## Architecture

```
src/
  config/
    db.ts          # MongoDB connection
    env.ts         # Zod-validated environment variables
  middleware/
    auth.middleware.ts    # JWT verification (tokens from auth-service)
    error.middleware.ts   # Global error handler
  modules/
    teacher/
      teacher.routes.ts
      teacher.controller.ts
      teacher.service.ts
      teacher.model.ts
      teacher.validation.ts
      teacher.types.ts
    student/
      student.routes.ts
      student.controller.ts
      student.service.ts
      student.model.ts
    course/
      course.routes.ts
      course.controller.ts
      course.service.ts
      course.model.ts
  server.ts        # Express app entry point
```

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

| Variable | Description | Default |
|---|---|---|
| `PORT` | Server port | `3002` |
| `MONGODB_URI` | MongoDB connection string | required |
| `JWT_SECRET` | **Same secret as auth-service** | required |
| `CORS_ORIGIN` | Allowed origin | `http://localhost:3000` |

> ⚠️ `JWT_SECRET` must match the one used in `sm-auth-service` for token verification to work.

### 3. Run

```bash
npm run dev    # Development
npm run build  # Build
npm start      # Production
```

## API Endpoints

All routes require `Authorization: Bearer <token>` header.

### Teachers

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/teachers` | Create teacher |
| `GET` | `/api/teachers` | List teachers (paginated) |
| `GET` | `/api/teachers/:id` | Get teacher by ID |
| `PATCH` | `/api/teachers/:id` | Update teacher |
| `DELETE` | `/api/teachers/:id` | Deactivate teacher |

**Query params:** `?page=1&limit=10&subject=Math&search=John`

### Students

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/students` | Create student |
| `GET` | `/api/students` | List students (paginated) |
| `GET` | `/api/students/:id` | Get student by ID |
| `PATCH` | `/api/students/:id` | Update student |
| `DELETE` | `/api/students/:id` | Deactivate student |

### Courses

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/courses` | Create course |
| `GET` | `/api/courses` | List courses (paginated) |
| `GET` | `/api/courses/:id` | Get course by ID |
| `PATCH` | `/api/courses/:id` | Update course |
| `DELETE` | `/api/courses/:id` | Deactivate course |
| `POST` | `/api/courses/:id/enroll` | Enroll student in course |

### Health

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Service health check |

## Example: Create Teacher

```bash
curl -X POST http://localhost:3002/api/teachers \
  -H "Authorization: Bearer <your_jwt_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Smith",
    "email": "jane@school.com",
    "subject": "Mathematics",
    "qualification": "M.Sc Mathematics",
    "experience": 8,
    "salary": 55000
  }'
```

## MongoDB Schemas

### Teacher
- `name`, `email` (unique, indexed), `phone`
- `subject` (indexed), `qualification`, `experience`, `salary`
- `isActive` (indexed), text index on `name` + `subject`

### Student
- `name`, `email` (unique, indexed), `phone`, `dateOfBirth`
- `grade` (indexed), `enrollmentNumber` (unique, indexed)
- `parentName`, `parentPhone`, `address`, `isActive`

### Course
- `name`, `code` (unique, indexed), `description`, `subject` (indexed)
- `teacher` (ref: Teacher, indexed), `credits`, `maxStudents`
- `enrolledStudents` (array of Student refs), `isActive`
