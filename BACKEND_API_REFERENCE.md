# Backend API Reference

**Base URL**: `/api/v1`  
**Authentication**: Bearer Token in `Authorization` header (`Authorization: Bearer <token>`).

---

## Global Contracts & Enums

### Global Response Conventions
- **Success Response**: `{ "success": true, "message": "...", "data": { ... } }` or `{ "success": true, "message": "...", "data": [...], "pagination": { "total": 10, "page": 1, "limit": 10, "totalPages": 1 } }` (or top-level pagination object depending on endpoint).
- **Error Response**: `{ "success": false, "message": "Error description." }`
- **Validation Error Response**: `{ "success": false, "message": "Validation failed.", "errors": [...] }`

### Database Enums
- **UserStatus**: `ACTIVE`, `INACTIVE`, `SUSPENDED`
- **EmployeeStatus**: `ACTIVE`, `PROBATION`, `ON_LEAVE`, `RESIGNED`, `TERMINATED`, `RETIRED`
- **Gender**: `MALE`, `FEMALE`, `OTHER`
- **AttendanceStatus**: `PRESENT`, `ABSENT`, `LATE`, `HALF_DAY`, `LEAVE`, `HOLIDAY`, `WEEKEND`
- **LeaveType**: `CASUAL`, `SICK`, `ANNUAL`, `MATERNITY`, `PATERNITY`, `UNPAID`, `OTHER`
- **LeaveStatus**: `PENDING`, `APPROVED`, `REJECTED`, `CANCELLED`
- **TaskPriority**: `LOW`, `MEDIUM`, `HIGH`, `URGENT`
- **TaskStatus**: `TODO`, `IN_PROGRESS`, `REVIEW`, `COMPLETED`, `CANCELLED`
- **PayrollStatus**: `PENDING`, `PAID`, `CANCELLED`
- **NotificationType**: `SYSTEM`, `TASK`, `LEAVE`, `ATTENDANCE`, `PAYROLL`, `ANNOUNCEMENT`
- **LogAction**: `CREATE`, `UPDATE`, `DELETE`, `LOGIN`, `LOGOUT`, `EXPORT`, `IMPORT`, `VIEW`, `OTHER`

---

## 1. Health Check

### `GET /health`
- **Auth**: Public
- **Description**: Verify API status and runtime timestamp.
- **Response**: `200 OK`
  ```json
  {
    "success": true,
    "message": "Employee Management API is running.",
    "timestamp": "2026-08-07T15:20:00.000Z"
  }
  ```

---

## 2. Authentication Module

### `POST /auth/login`
- **Auth**: Public
- **Request Body** (`application/json`):
  ```json
  {
    "email": "admin@gmail.com",
    "password": "admin123"
  }
  ```
- **Response**: `200 OK`
  ```json
  {
    "success": true,
    "message": "Login successful.",
    "data": {
      "token": "eyJhbGciOi...",
      "user": {
        "id": "cuid...",
        "email": "admin@gmail.com",
        "role": "ADMIN",
        "employee": { ... }
      }
    }
  }
  ```

---

## 3. Department Module

### `POST /departments`
- **Auth**: Required (`ADMIN`)
- **Request Body** (`application/json`):
  - `name`: string (required)
  - `description`: string (optional)
  - `code`: string (optional, auto-generated if missing)
- **Response**: `201 Created`

### `GET /departments`
- **Auth**: Required (`ADMIN`)
- **Response**: `200 OK` — list of department objects.

### `GET /departments/:id`
- **Auth**: Required (`ADMIN`)
- **Response**: `200 OK` — single department object.

### `PUT /departments/:id`
- **Auth**: Required (`ADMIN`)
- **Request Body** (`application/json`): `name`, `description`, `code`.
- **Response**: `200 OK`

### `DELETE /departments/:id`
- **Auth**: Required (`ADMIN`)
- **Response**: `200 OK`

---

## 4. Designation Module

### `POST /designations`
- **Auth**: Required
- **Request Body** (`application/json`):
  - `title`: string (required, 2–100 chars)
  - `description`: string (optional, max 500 chars)
- **Response**: `201 Created`

### `GET /designations`
- **Auth**: Required
- **Query Params**: `page` (default 1), `limit` (default 10), `search`
- **Response**: `200 OK` with pagination.

### `GET /designations/:id`
- **Auth**: Required
- **Response**: `200 OK`

### `PUT /designations/:id`
- **Auth**: Required
- **Request Body** (`application/json`): `title`, `description`
- **Response**: `200 OK`

### `DELETE /designations/:id`
- **Auth**: Required
- **Response**: `200 OK`

---

## 5. Employee Module

### `GET /employees/profile`
- **Auth**: Required (`EMPLOYEE` / `ADMIN`)
- **Response**: `200 OK` — Profile of the logged-in user's associated employee record.

### `POST /employees`
- **Auth**: Required (`ADMIN`)
- **Content-Type**: `multipart/form-data`
- **Form Data / Body**:
  - `email`: string (required, valid email)
  - `password`: string (required, min 6 chars)
  - `firstName`: string (required)
  - `lastName`: string (required)
  - `phone`: string (required)
  - `gender`: `MALE` | `FEMALE` | `OTHER` (required)
  - `joiningDate`: ISO Date string (required)
  - `departmentId`: string (required)
  - `designationId`: string (required)
  - `salary`: number (required, >= 0)
  - `address`: string (optional)
  - `profileImage`: File (optional, max 2MB, jpg/png/webp)
- **Response**: `201 Created`

### `GET /employees`
- **Auth**: Required (`ADMIN`)
- **Query Params**: `page`, `limit`, `search`, `departmentId`, `designationId`
- **Response**: `200 OK` with paginated employee list.

### `GET /employees/:id`
- **Auth**: Required (`ADMIN`)
- **Response**: `200 OK`

### `PUT /employees/:id`
- **Auth**: Required (`ADMIN`)
- **Content-Type**: `multipart/form-data` or `application/json`
- **Fields**: `firstName`, `lastName`, `phone`, `gender`, `joiningDate`, `departmentId`, `designationId`, `address`, `salary`, `status`, `profileImage`
- **Response**: `200 OK`

### `DELETE /employees/:id`
- **Auth**: Required (`ADMIN`)
- **Description**: Soft deletes employee (status set to `TERMINATED`, user account `INACTIVE`).
- **Response**: `200 OK`

---

## 6. Attendance Module

### `POST /attendance/clock-in`
- **Auth**: Required (`EMPLOYEE` / `ADMIN`)
- **Response**: `201 Created`

### `POST /attendance/break-in`
- **Auth**: Required (`EMPLOYEE` / `ADMIN`)
- **Response**: `200 OK`

### `POST /attendance/break-out`
- **Auth**: Required (`EMPLOYEE` / `ADMIN`)
- **Response**: `200 OK`

### `POST /attendance/clock-out`
- **Auth**: Required (`EMPLOYEE` / `ADMIN`)
- **Response**: `200 OK` (calculates workHours automatically)

### `GET /attendance/today`
- **Auth**: Required (`EMPLOYEE` / `ADMIN`)
- **Response**: `200 OK` — current day attendance record for logged-in user.

### `GET /attendance/history`
- **Auth**: Required (`EMPLOYEE` / `ADMIN`)
- **Query Params**: `page`, `limit`
- **Response**: `200 OK` — attendance history for logged-in employee.

### `GET /attendance`
- **Auth**: Required (`ADMIN`)
- **Query Params**: `page`, `limit`, `employeeId`, `date` (YYYY-MM-DD)
- **Response**: `200 OK` — attendance history across all employees.

---

## 7. Leave Module

### `GET /leave/statistics`
- **Auth**: Required
- **Response**: `200 OK` (`total`, `pending`, `approved`, `rejected`, `cancelled`)

### `GET /leave/pending/count`
- **Auth**: Required
- **Response**: `200 OK` (`{ pending: number }`)

### `GET /leave/summary/:employeeId`
- **Auth**: Required
- **Response**: `200 OK` — aggregated leave days grouped by status/type.

### `GET /leave/employee/:employeeId`
- **Auth**: Required
- **Query Params**: `page`, `limit`, `status`, `type`, `fromDate`, `toDate`
- **Response**: `200 OK`

### `GET /leave`
- **Auth**: Required
- **Query Params**: `page`, `limit`, `search`, `status`, `type`, `employeeId`, `fromDate`, `toDate`
- **Response**: `200 OK`

### `GET /leave/:id`
- **Auth**: Required
- **Response**: `200 OK`

### `POST /leave`
- **Auth**: Required
- **Request Body** (`application/json`):
  - `employeeId`: string (required)
  - `type`: LeaveType enum (required)
  - `startDate`: ISO Date string (required)
  - `endDate`: ISO Date string (required)
  - `reason`: string (required, 5-1000 chars)
- **Response**: `201 Created`

### `PUT /leave/:id`
- **Auth**: Required
- **Request Body** (`application/json`): `type`, `startDate`, `endDate`, `reason`
- **Response**: `200 OK`

### `DELETE /leave/:id`
- **Auth**: Required
- **Response**: `200 OK`

### `PATCH /leave/:id/approve`
- **Auth**: Required
- **Response**: `200 OK`

### `PATCH /leave/:id/reject`
- **Auth**: Required
- **Response**: `200 OK`

### `PATCH /leave/:id/cancel`
- **Auth**: Required
- **Response**: `200 OK`

---

## 8. Task Module

### `GET /tasks/statistics`
- **Auth**: Required
- **Response**: `200 OK` — breakdown by status and priority.

### `GET /tasks/my-tasks`
- **Auth**: Required
- **Query Params**: `page`, `limit`, `search`, `status`, `priority`
- **Response**: `200 OK` — tasks assigned to logged-in user.

### `GET /tasks/created-by-me`
- **Auth**: Required
- **Query Params**: `page`, `limit`, `search`, `status`, `priority`
- **Response**: `200 OK` — tasks created by logged-in user.

### `GET /tasks`
- **Auth**: Required
- **Query Params**: `page`, `limit`, `search`, `status`, `priority`, `assignedToId`, `createdById`
- **Response**: `200 OK`

### `GET /tasks/:id`
- **Auth**: Required
- **Response**: `200 OK`

### `POST /tasks`
- **Auth**: Required
- **Request Body** (`application/json`):
  - `title`: string (required, 3-255 chars)
  - `description`: string (optional)
  - `priority`: TaskPriority enum (default `MEDIUM`)
  - `assignedToId`: string (required user ID)
  - `dueDate`: ISO Date string (optional, future date)
- **Response**: `201 Created`

### `PUT /tasks/:id`
- **Auth**: Required
- **Request Body** (`application/json`): `title`, `description`, `priority`, `assignedToId`, `dueDate`, `startDate`, `completedAt`
- **Response**: `200 OK`

### `DELETE /tasks/:id`
- **Auth**: Required
- **Response**: `200 OK`

### `PATCH /tasks/:id/status`
- **Auth**: Required
- **Request Body** (`application/json`): `status`: TaskStatus enum (required)
- **Response**: `200 OK`

### `GET /tasks/:id/comments`
- **Auth**: Required
- **Response**: `200 OK` — list of comments for task.

### `POST /tasks/:id/comments`
- **Auth**: Required
- **Request Body** (`application/json`): `comment`: string (required, 1-5000 chars)
- **Response**: `201 Created`

### `DELETE /tasks/comments/:commentId`
- **Auth**: Required
- **Response**: `200 OK`

---

## 9. Payroll Module

### `GET /payroll/statistics`
- **Auth**: Required
- **Response**: `200 OK` (`total`, `pending`, `paid`, `cancelled`, `totalNetSalary`)

### `GET /payroll/employee/:employeeId`
- **Auth**: Required
- **Query Params**: `page`, `limit`
- **Response**: `200 OK`

### `GET /payroll`
- **Auth**: Required
- **Query Params**: `page`, `limit`, `employeeId`, `month`, `year`, `status`, `search`
- **Response**: `200 OK`

### `GET /payroll/:id`
- **Auth**: Required
- **Response**: `200 OK`

### `POST /payroll`
- **Auth**: Required
- **Request Body** (`application/json`):
  - `employeeId`: string (required)
  - `month`: number 1-12 (required)
  - `year`: number >= 2000 (required)
  - `basicSalary`: number >= 0 (required)
  - `allowance`: number >= 0 (default 0)
  - `bonus`: number >= 0 (default 0)
  - `deduction`: number >= 0 (default 0)
  - `tax`: number >= 0 (default 0)
- **Response**: `201 Created`

### `PUT /payroll/:id`
- **Auth**: Required
- **Request Body** (`application/json`): `basicSalary`, `allowance`, `bonus`, `deduction`, `tax`
- **Response**: `200 OK`

### `DELETE /payroll/:id`
- **Auth**: Required
- **Response**: `200 OK`

### `PATCH /payroll/:id/pay`
- **Auth**: Required
- **Response**: `200 OK` (sets `status` = `PAID`, `paymentDate` = now)

### `PATCH /payroll/:id/cancel`
- **Auth**: Required
- **Response**: `200 OK` (sets `status` = `CANCELLED`)

---

## 10. Activity Module

### `POST /activity/logs`
- **Auth**: Required
- **Request Body** (`application/json`): `userId`, `action` (LogAction enum), `module`, `description`, `ipAddress`, `userAgent`
- **Response**: `201 Created`

### `GET /activity/logs`
- **Auth**: Required
- **Query Params**: `page`, `limit`, `userId`, `action`, `module`, `search`
- **Response**: `200 OK`

### `GET /activity/logs/:id`
- **Auth**: Required
- **Response**: `200 OK`

### `DELETE /activity/logs/:id`
- **Auth**: Required
- **Response**: `200 OK`

### `POST /activity/audits`
- **Auth**: Required
- **Request Body** (`application/json`): `userId`, `tableName`, `recordId`, `action` (LogAction enum), `oldValues`, `newValues`, `ipAddress`
- **Response**: `201 Created`

### `GET /activity/audits`
- **Auth**: Required
- **Query Params**: `page`, `limit`, `userId`, `action`, `tableName`, `recordId`
- **Response**: `200 OK`

### `GET /activity/audits/:id`
- **Auth**: Required
- **Response**: `200 OK`

### `DELETE /activity/audits/:id`
- **Auth**: Required
- **Response**: `200 OK`

### `POST /activity/notifications`
- **Auth**: Required
- **Request Body** (`application/json`): `userId`, `title`, `message`, `type` (NotificationType enum), `link`
- **Response**: `201 Created`

### `GET /activity/notifications`
- **Auth**: Required
- **Query Params**: `page`, `limit`, `type`, `isRead` (boolean)
- **Response**: `200 OK` — notifications for logged-in user (`req.user.id`).

### `GET /activity/notifications/:id`
- **Auth**: Required
- **Response**: `200 OK`

### `PATCH /activity/notifications/:id/read`
- **Auth**: Required
- **Response**: `200 OK`

### `PATCH /activity/notifications/read-all`
- **Auth**: Required
- **Response**: `200 OK`

### `DELETE /activity/notifications/:id`
- **Auth**: Required
- **Response**: `200 OK`

### `POST /activity/announcements`
- **Auth**: Required
- **Request Body** (`application/json`): `title`, `content`, `published` (boolean), `publishedAt`, `expiresAt`
- **Response**: `201 Created`

### `GET /activity/announcements`
- **Auth**: Required
- **Query Params**: `page`, `limit`, `published` (boolean), `search`
- **Response**: `200 OK`

### `GET /activity/announcements/:id`
- **Auth**: Required
- **Response**: `200 OK`

### `PUT /activity/announcements/:id`
- **Auth**: Required
- **Request Body** (`application/json`): `title`, `content`, `published`, `publishedAt`, `expiresAt`
- **Response**: `200 OK`

### `DELETE /activity/announcements/:id`
- **Auth**: Required
- **Response**: `200 OK`

---

## 11. Screenshot Monitoring Module

### `GET /screenshots/statistics`
- **Auth**: Required
- **Response**: `200 OK` (`total`, `today`)

### `GET /screenshots/employee/:employeeId`
- **Auth**: Required
- **Query Params**: `page`, `limit`, `fromDate`, `toDate`
- **Response**: `200 OK`

### `GET /screenshots`
- **Auth**: Required
- **Query Params**: `page`, `limit`, `employeeId`, `fromDate`, `toDate`
- **Response**: `200 OK`

### `GET /screenshots/:id`
- **Auth**: Required
- **Response**: `200 OK`

### `POST /screenshots`
- **Auth**: Required
- **Request Body** (`application/json`):
  - `employeeId`: string (required)
  - `imageUrl`: string URI (required)
  - `capturedAt`: ISO Date string (optional)
- **Response**: `201 Created`

### `DELETE /screenshots/:id`
- **Auth**: Required
- **Response**: `200 OK`

---

## 12. Reports Module

### `GET /reports/dashboard`
- **Auth**: Required
- **Response**: `200 OK` — Summary metrics across employees, departments, designations, tasks, leaves, payrolls, and screenshots.

### `GET /reports/employees`
- **Auth**: Required
- **Query Params**: `page`, `limit`, `departmentId`, `designationId`, `status`, `search`
- **Response**: `200 OK`

### `GET /reports/attendance`
- **Auth**: Required
- **Query Params**: `page`, `limit`, `employeeId`, `status`, `fromDate`, `toDate`
- **Response**: `200 OK`

### `GET /reports/attendance/monthly-summary`
- **Auth**: Required
- **Query Params**: `month` (1-12), `year` (>= 2000) (both required)
- **Response**: `200 OK`

### `GET /reports/leaves`
- **Auth**: Required
- **Query Params**: `page`, `limit`, `employeeId`, `status`, `type`, `fromDate`, `toDate`
- **Response**: `200 OK`

### `GET /reports/leaves/summary`
- **Auth**: Required
- **Response**: `200 OK` — aggregated leave statistics across system.

### `GET /reports/payroll`
- **Auth**: Required
- **Query Params**: `page`, `limit`, `employeeId`, `month`, `year`, `status`
- **Response**: `200 OK`

### `GET /reports/payroll/summary`
- **Auth**: Required
- **Response**: `200 OK` — aggregated financial summary of basic salary, allowances, bonuses, deductions, taxes, and net salaries.
