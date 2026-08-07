# Frontend API Reference

Generated from `backend/src` on 2026-08-07. This is the frontend contract for the current backend implementation. All paths below are relative to the API base URL:

`/api/v1`

## Global Contract

- Protected requests require `Authorization: Bearer <JWT>`.
- JWTs are issued by login and expire after one day. Missing, malformed, invalid, or expired tokens return `401` with `{ success: false, message }`.
- A role check returns `403` with `{ success: false, message: "Forbidden. You don't have permission to access this resource." }`.
- Joi validation failures return `400` with `{ success: false, message: "Validation failed.", errors: [...] }`. Employee and attendance validation failures use express-validator but the same envelope.
- Unhandled controller/service errors use `{ success: false, message }`, normally status `500`. Some controllers deliberately map service errors to `400`, `401`, or `404`, as noted below.
- Normal successful responses use `{ success: true, message?, data? }`. Several list controllers spread their result at the top level instead of nesting it in `data`: `{ success: true, message, <itemsKey>, pagination }`.
- Standard pagination is `page` (integer >= 1, default `1`) and `limit` (integer 1-100, default `10`) unless an endpoint specifies otherwise.
- All IDs are non-empty trimmed strings. There is no UUID/CUID format validation.
- Static uploaded files are served at `/uploads/...`. Employee profile responses convert a stored filename to `${BASE_URL}/uploads/profile/<filename>`.

## Enums

| Enum | Values |
| --- | --- |
| UserStatus | `ACTIVE`, `INACTIVE`, `SUSPENDED` |
| EmployeeStatus | `ACTIVE`, `PROBATION`, `ON_LEAVE`, `RESIGNED`, `TERMINATED`, `RETIRED` |
| Gender | `MALE`, `FEMALE`, `OTHER` |
| AttendanceStatus | `PRESENT`, `ABSENT`, `LATE`, `HALF_DAY`, `LEAVE`, `HOLIDAY`, `WEEKEND` |
| LeaveType | `CASUAL`, `SICK`, `ANNUAL`, `MATERNITY`, `PATERNITY`, `UNPAID`, `OTHER` |
| LeaveStatus | `PENDING`, `APPROVED`, `REJECTED`, `CANCELLED` |
| TaskPriority | `LOW`, `MEDIUM`, `HIGH`, `URGENT` |
| TaskStatus | `TODO`, `IN_PROGRESS`, `REVIEW`, `COMPLETED`, `CANCELLED` |
| PayrollStatus | `PENDING`, `PAID`, `CANCELLED` |
| NotificationType | `SYSTEM`, `TASK`, `LEAVE`, `ATTENDANCE`, `PAYROLL`, `ANNOUNCEMENT` |
| LogAction | `CREATE`, `UPDATE`, `DELETE`, `LOGIN`, `LOGOUT`, `EXPORT`, `IMPORT`, `VIEW`, `OTHER` |

## Health

| Method | Endpoint | Auth / role | Request | Success response | Errors / uploads |
| --- | --- | --- | --- | --- | --- |
| GET | `/health` | None | None | `200 { success: true, message, timestamp }` | `404` for unknown route; no upload |

## Authentication

| Method | Endpoint | Auth / role | Request body and validation | Success response | Errors / uploads |
| --- | --- | --- | --- | --- | --- |
| POST | `/auth/login` | None | JSON `{ email, password }`. **No route validation exists.** | `200 { success: true, message: "Login successful.", data: { token, user: { id, email, role, employee } } }` | Invalid credentials and all login errors: `401 { success: false, message }`; no upload |

## Departments

All endpoints require the `ADMIN` role. There is **no request validation middleware** for this module.

| Method | Endpoint | Request body / parameters | Success response | Error responses | File upload |
| --- | --- | --- | --- | --- | --- |
| POST | `/departments` | JSON `{ name, description?, code }`; repository/database enforces unique `name` and `code` | `201 { success: true, message, data: Department }` | `400 { success: false, message }` | None |
| GET | `/departments` | None | `200 { success: true, data: Department[] }` | `500` | None |
| GET | `/departments/:id` | Path `id` | `200 { success: true, data: Department }` | `404` | None |
| PUT | `/departments/:id` | Path `id`; JSON object is passed directly to the repository; no field restrictions | `200 { success: true, message, data: Department }` | `400` | None |
| DELETE | `/departments/:id` | Path `id` | `200 { success: true, message }` | `400` | None |

`Department` fields are `id`, `name`, `code`, `description` (nullable), `createdAt`, and `updatedAt`.

## Designations

`/designations` mounts an empty Express router. **No designation endpoints are currently implemented.** A request such as `GET /designations` falls through to the application not-found handler (`404`). The Prisma `Designation` resource, when embedded elsewhere, has `id`, `title`, `description`, `createdAt`, and `updatedAt`; its display field is `title`, not `name`.

## Employees

All employee list/CRUD endpoints require the `ADMIN` role. `/employees/profile` requires a valid token but no role restriction.

| Method | Endpoint | Auth / role | Request and validation | Success response | Errors / upload |
| --- | --- | --- | --- | --- | --- |
| GET | `/employees/profile` | Authenticated | None | `200 { success: true, message, data: Employee }` | `404` if no active employee profile; no upload |
| GET | `/employees` | `ADMIN` | Query: `page=1`, `limit=10`, `search`, `departmentId`, `designationId`. Query parameters are not validated. Terminated employees are omitted. | `200 { success: true, message, data: { employees: Employee[], pagination: { total, page, limit, totalPages } } }` | `500`; no upload |
| GET | `/employees/:id` | `ADMIN` | Path `id` is not validated | `200 { success: true, message, data: Employee }` | `404`; no upload |
| POST | `/employees` | `ADMIN` | `multipart/form-data`: `email` required valid email; `password` required, trimmed, min 6; `firstName`, `lastName`, `phone` required non-empty trimmed strings; `gender` required `MALE|FEMALE|OTHER` (uppercased); `joiningDate` required ISO-8601 date; `departmentId`, `designationId` required strings; `salary` required float >= 0; `address` optional trimmed string. `dateOfBirth` is accepted by the service but has **no validation rule**. Do not send `username`, `employeeCode`, `roleId`, or `status`; username/code/role/status are server-controlled. | `201 { success: true, message, data: Employee }` | Validation and service/database errors return `400`; see upload requirements |
| PUT | `/employees/:id` | `ADMIN` | `multipart/form-data`; all fields optional. Allowed validated fields: `firstName`/`lastName` non-empty if present, `phone`, `gender` enum, `joiningDate` ISO-8601, `departmentId` string, `designationId` string, `address`, `salary` float >= 0, `status` EmployeeStatus. `dateOfBirth` is accepted/converted by the service but has no validation rule. Email/password/username are not updated by repository code. | `200 { success: true, message, data: Employee }` | `400`; see upload requirements |
| DELETE | `/employees/:id` | `ADMIN` | Path `id` is not validated | `200 { success: true, message }` | `400`. This is a soft delete: employee `status` becomes `TERMINATED`, user `status` becomes `INACTIVE`. |

`Employee` response fields include employee fields (`id`, `employeeCode`, `firstName`, `lastName`, `gender`, `phone`, `profileImage`, dates, `salary`, `address`, `status`, relation IDs, timestamps), `department`, `designation`, and `user`. `user` exposes `id`, `email`, `username`, `status`, and `role { id, name }`; it never exposes `passwordHash`.

**Profile upload:** field name must be `profileImage`; content type must be `multipart/form-data`; optional on create and update; one file only; accepted JPG/JPEG/PNG/WEBP by extension and MIME type; maximum 2 MiB. Invalid type or Multer size errors return `400`. The stored filename becomes the response URL described in the global contract.

## Attendance

| Method | Endpoint | Required role | Request / validation | Success response | Errors / uploads |
| --- | --- | --- | --- | --- | --- |
| POST | `/attendance/clock-in` | `EMPLOYEE` or `ADMIN` | No body | `201 { success: true, message, data: Attendance }` | `400`; no upload |
| POST | `/attendance/break-in` | `EMPLOYEE` or `ADMIN` | No body | `200 { success: true, message, data: Attendance }` | `400`; no upload |
| POST | `/attendance/break-out` | `EMPLOYEE` or `ADMIN` | No body | `200 { success: true, message, data: Attendance }` | `400`; no upload |
| POST | `/attendance/clock-out` | `EMPLOYEE` or `ADMIN` | No body | `200 { success: true, message, data: Attendance }` | `400`; no upload |
| GET | `/attendance/today` | `EMPLOYEE` or `ADMIN` | None | `200 { success: true, message, data: Attendance }` | `404` when no record; no upload |
| GET | `/attendance/history` | `EMPLOYEE` or `ADMIN` | Query `page`, `limit`: positive integers | `200 { success: true, message, data: { attendance: Attendance[], pagination } }` | `400`; no upload |
| GET | `/attendance` | `ADMIN` | Query `page`, `limit`: positive integers; optional `employeeId` string, `date` ISO-8601 | `200 { success: true, message, data: { attendance: Attendance[], pagination } }` | `500`; no upload |

`Attendance` contains `id`, `employeeId`, `date`, `checkIn`, `checkOut`, `breakIn`, `breakOut`, `workHours`, `status`, `remarks`, timestamps, and an embedded employee with department/designation/user. Embedded employee profile filenames are converted to URLs.

## Leave

Every leave endpoint requires authentication. The `ADMIN`/`HR` authorization calls on approve/reject are commented out, so **any authenticated role** can currently call every endpoint.

| Method | Endpoint | Request / validation | Success response | Errors / upload |
| --- | --- | --- | --- | --- |
| GET | `/leave/statistics` | None | `200 { success: true, message, data: statistics }` | Global handler; none |
| GET | `/leave/pending/count` | None | `200 { success: true, message, data: { pending } }` | Global handler; none |
| GET | `/leave/summary/:employeeId` | Required path ID | `200 { success: true, message, data: summary }` | `400` validation or global error; none |
| GET | `/leave/employee/:employeeId` | Required path ID; query `page`, `limit`, optional `status` LeaveStatus, `type` LeaveType, `fromDate`, `toDate` | `200 { success: true, message, leaves, pagination }` | `400` validation or global error; none |
| GET | `/leave` | Query `page`, `limit`, optional `search`, `status` LeaveStatus, `type` LeaveType, `employeeId`, `fromDate`, `toDate` | `200 { success: true, message, leaves, pagination }` | `400` validation or global error; none |
| GET | `/leave/:id` | Required path ID | `200 { success: true, message, data: Leave }` | Global handler; none |
| POST | `/leave` | JSON `{ employeeId, type, startDate, endDate, reason }`; all required. `type` LeaveType; dates valid; reason trimmed 5-1000 chars. | `201 { success: true, message, data: Leave }` | `400` validation or global error; none |
| PUT | `/leave/:id` | Path ID; JSON with at least one of `type` LeaveType, `startDate`, `endDate`, `reason` 5-1000 chars | `200 { success: true, message, data: Leave }` | `400` validation or global error; none |
| DELETE | `/leave/:id` | Path ID | `200 { success: true, message }` | Global handler; none |
| PATCH | `/leave/:id/approve` | Path ID, no body | `200 { success: true, message, data: Leave }` | Global handler; none |
| PATCH | `/leave/:id/reject` | Path ID, no body | `200 { success: true, message, data: Leave }` | Global handler; none |
| PATCH | `/leave/:id/cancel` | Path ID, no body | `200 { success: true, message, data: Leave }` | Global handler; none |

`Leave` has `id`, `employeeId`, `type`, `startDate`, `endDate`, computed `totalDays`, `reason`, `status`, approval fields, and timestamps.

## Tasks

All task endpoints require authentication. The create/update/delete role checks are commented out, so no role is currently enforced.

| Method | Endpoint | Request / validation | Success response | Errors / upload |
| --- | --- | --- | --- | --- |
| GET | `/tasks/statistics` | None | `200 { success: true, message, data: statistics }` | Global handler; none |
| GET | `/tasks/my-tasks` | Standard pagination; optional `search`, TaskStatus `status`, TaskPriority `priority`, `assignedToId`, `createdById` | `200 { success: true, message, tasks, pagination }` | `400` validation or global error; none |
| GET | `/tasks/created-by-me` | Same query validation as above | `200 { success: true, message, tasks, pagination }` | `400`; none |
| GET | `/tasks/:id/comments` | Path ID | `200 { success: true, message, data: TaskComment[] }` | `400`; none |
| POST | `/tasks/:id/comments` | Path ID; JSON `{ comment }`, required trimmed 1-5000 chars | `201 { success: true, message, data: TaskComment }` | `400`; none |
| DELETE | `/tasks/comments/:commentId` | Required path comment ID | `200 { success: true, message }` | `400`; none |
| PATCH | `/tasks/:id/status` | Path ID; JSON `{ status }` required TaskStatus | `200 { success: true, message, data: Task }` | `400`; none |
| GET | `/tasks` | Standard task list query above | `200 { success: true, message, tasks, pagination }` | `400`; none |
| GET | `/tasks/:id` | Path ID | `200 { success: true, message, data: Task }` | `400`; none |
| POST | `/tasks` | JSON: `title` required 3-255; `assignedToId` required; optional `description` string/empty/null, `priority` TaskPriority default `MEDIUM`, `dueDate` future date or null. `createdById` is injected from JWT; do not send it. | `201 { success: true, message, data: Task }` | `400`; none |
| PUT | `/tasks/:id` | Path ID; at least one of `title` 3-255, `description` string/empty/null, `priority` TaskPriority, `assignedToId`, `dueDate` date/null, `startDate` date/null, `completedAt` date/null | `200 { success: true, message, data: Task }` | `400`; none |
| DELETE | `/tasks/:id` | Path ID | `200 { success: true, message }` | `400`; none |

## Payroll

Every payroll endpoint requires authentication. `ADMIN`/`HR`/`MANAGER` role checks shown in comments are not active.

| Method | Endpoint | Request / validation | Success response | Errors / upload |
| --- | --- | --- | --- | --- |
| GET | `/payroll/statistics` | None | `200 { success: true, message, data: statistics }` | Global handler; none |
| GET | `/payroll/employee/:employeeId` | Path ID; standard pagination | `200 { success: true, message, payrolls, pagination }` | `400`; none |
| GET | `/payroll` | Standard pagination; optional `employeeId`, `month` 1-12, `year` >= 2000, PayrollStatus `status`, `search` | `200 { success: true, message, payrolls, pagination }` | `400`; none |
| GET | `/payroll/:id` | Path ID | `200 { success: true, message, data: Payroll }` | `400`; none |
| POST | `/payroll` | JSON required: `employeeId`, integer `month` 1-12, integer `year` >= 2000, `basicSalary` >= 0. Optional `allowance`, `bonus`, `deduction`, `tax`, all >= 0 and default `0`. | `201 { success: true, message, data: Payroll }` | `400`; none |
| PUT | `/payroll/:id` | Path ID; JSON with at least one of `basicSalary`, `allowance`, `bonus`, `deduction`, `tax`, each >= 0 | `200 { success: true, message, data: Payroll }` | `400`; none |
| DELETE | `/payroll/:id` | Path ID | `200 { success: true, message }` | `400`; none |
| PATCH | `/payroll/:id/pay` | Path ID; no body | `200 { success: true, message, data: Payroll }` | `400`; none |
| PATCH | `/payroll/:id/cancel` | Path ID; no body | `200 { success: true, message, data: Payroll }` | `400`; none |

`Payroll` includes `employeeId`, `month`, `year`, salary components, computed `netSalary`, `paymentDate`, PayrollStatus `status`, timestamps, and the service-defined employee relation.

## Activity, Audit, Notifications, and Announcements

All activity endpoints require authentication. All apparent `ADMIN` restrictions are commented out, so no role is currently enforced.

| Method | Endpoint | Request / validation | Success response | Errors / upload |
| --- | --- | --- | --- | --- |
| POST | `/activity/logs` | JSON `{ userId, action, module, description?, ipAddress?, userAgent? }`; required `userId`, LogAction `action`, `module` max 100. Description max 1000; IP max 100; user agent max 1000; nullable/empty optional strings accepted. | `201 { success: true, message, data: ActivityLog }` | `400`; none |
| GET | `/activity/logs` | Standard pagination; optional `userId`, LogAction `action`, `module`, `search` | `200 { success: true, message, activities, pagination }` | `400`; none |
| GET | `/activity/logs/:id` | Path ID | `200 { success: true, message, data: ActivityLog }` | `400`; none |
| DELETE | `/activity/logs/:id` | Path ID | `200 { success: true, message }` | `400`; none |
| POST | `/activity/audits` | JSON `{ userId?, tableName, recordId, action, oldValues?, newValues?, ipAddress? }`; `userId` allows null/empty; `tableName`, `recordId`, LogAction `action` required; value fields objects/null. | `201 { success: true, message, data: AuditLog }` | `400`; none |
| GET | `/activity/audits` | Standard pagination; optional `userId`, `tableName`, `recordId`, LogAction `action` | `200 { success: true, message, audits, pagination }` | `400`; none |
| GET/DELETE | `/activity/audits/:id` | Path ID | GET: `200 { success: true, message, data: AuditLog }`; DELETE: `200 { success: true, message }` | `400`; none |
| POST | `/activity/notifications` | JSON `{ userId, title, message, type, link? }`; required user/title/message; title max 255; type NotificationType; link must be URI if non-empty. | `201 { success: true, message, data: Notification }` | `400`; none |
| GET | `/activity/notifications` | Standard pagination; optional NotificationType `type`, boolean `isRead` | `200 { success: true, message, notifications, pagination }` | `400`; none |
| GET/DELETE | `/activity/notifications/:id` | Path ID | GET: `200 { success: true, message, data: Notification }`; DELETE: `200 { success: true, message }` | `400`; none |
| PATCH | `/activity/notifications/:id/read` | Path ID; no body | `200 { success: true, message, data: Notification }` | `400`; none |
| PATCH | `/activity/notifications/read-all` | No body | `200 { success: true, message, data: result }` | Global handler; none |
| POST | `/activity/announcements` | JSON `{ title, content, published?, publishedAt?, expiresAt? }`; title max 255 and content required; `published` default false; dates/null optional. | `201 { success: true, message, data: Announcement }` | `400`; none |
| GET | `/activity/announcements` | Standard pagination; optional boolean `published`, `search` | `200 { success: true, message, announcements, pagination }` | `400`; none |
| GET | `/activity/announcements/:id` | Path ID | `200 { success: true, message, data: Announcement }` | `400`; none |
| PUT | `/activity/announcements/:id` | Path ID; at least one create-announcement field, with the same types/limits | `200 { success: true, message, data: Announcement }` | `400`; none |
| DELETE | `/activity/announcements/:id` | Path ID | `200 { success: true, message }` | `400`; none |

## Screenshots

All screenshot endpoints require authentication. Commented authorization checks are inactive.

| Method | Endpoint | Request / validation | Success response | Errors / upload |
| --- | --- | --- | --- | --- |
| GET | `/screenshots/statistics` | None | `200 { success: true, message, data: statistics }` | Global handler; none |
| GET | `/screenshots/employee/:employeeId` | Path employee ID; standard pagination; optional `fromDate`, `toDate` | `200 { success: true, message, screenshots, pagination }` | `400`; none |
| GET | `/screenshots` | Standard pagination; optional `employeeId`, `fromDate`, `toDate` | `200 { success: true, message, screenshots, pagination }` | `400`; none |
| GET | `/screenshots/:id` | Path ID | `200 { success: true, message, data: Screenshot }` | `400`; none |
| POST | `/screenshots` | JSON `{ employeeId, imageUrl, capturedAt? }`; `employeeId` and URI-formatted `imageUrl` required; date optional. | `201 { success: true, message, data: Screenshot }` | `400`; **does not accept a file upload** despite an unused upload middleware existing. |
| DELETE | `/screenshots/:id` | Path ID | `200 { success: true, message }` | `400`; none |

## Reports

All report endpoints require authentication. The employee report's commented `ADMIN`/`HR`/`MANAGER` check is inactive, so no role is enforced anywhere in this module.

| Method | Endpoint | Query validation | Success response | Errors / upload |
| --- | --- | --- | --- | --- |
| GET | `/reports/dashboard` | None | `200 { success: true, message, data: summary }` | Global handler; none |
| GET | `/reports/employees` | Standard pagination; optional `departmentId`, `designationId`, EmployeeStatus `status`, `search` | `200 { success: true, message, employees, pagination }` | `400`; none |
| GET | `/reports/attendance` | Standard pagination; optional `employeeId`, AttendanceStatus `status`, `fromDate`, `toDate` | `200 { success: true, message, attendance, pagination }` | `400`; none |
| GET | `/reports/attendance/monthly-summary` | Required integer `month` 1-12 and `year` >= 2000 | `200 { success: true, message, data: summary }` | `400`; none |
| GET | `/reports/leaves` | Standard pagination; optional `employeeId`, LeaveStatus `status`, LeaveType `type`, `fromDate`, `toDate` | `200 { success: true, message, leaves, pagination }` | `400`; none |
| GET | `/reports/leaves/summary` | None | `200 { success: true, message, data: summary }` | Global handler; none |
| GET | `/reports/payroll` | Standard pagination; optional `employeeId`, `month` 1-12, `year` >= 2000, PayrollStatus `status` | `200 { success: true, message, payrolls, pagination }` | `400`; none |
| GET | `/reports/payroll/summary` | None | `200 { success: true, message, data: summary }` | Global handler; none |

## Frontend Integration Notes

- Use `multipart/form-data` only for employee POST/PUT. Do not manually set the multipart boundary; let Axios/browser `FormData` set it.
- Employee create requires a password but update does not support updating a password or email. Send only supported update fields.
- Do not build a designation dropdown from `GET /designations` until designation routes are implemented. The current endpoint is a 404.
- Employee `department` is a complete relation and designation relation uses `designation.title`.
- Treat any controller that spreads a service result (`itemsKey`, `pagination`) as top-level response properties, not `response.data.data`.
