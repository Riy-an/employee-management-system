# Frontend Architecture Plan & Component Specification

This document details the frontend architecture for the Employee Management System, derived exclusively from the completed backend API contracts (`/api/v1`).

---

## 1. Overview & Technology Stack

- **Framework**: React (Vite)
- **Styling**: Modern CSS / Glassmorphism Design Tokens / Custom TailwindCSS (if configured)
- **Routing**: `react-router-dom` v6
- **State Management**: React Context / Zustand / React Query (TanStack Query)
- **HTTP Client**: Axios with Request & Response Interceptors (auto-attaching `Authorization: Bearer <token>`, global error handling)
- **Data Visualization**: Recharts / Chart.js (for payroll, attendance, leave, task analytics)
- **Icons & UI Components**: Lucide React Icons, custom Modal, Table, Drawer, Toast systems

---

## 2. Route & Page Hierarchy

| Route Path | Page Component | Allowed Roles | Description & Key UI Elements |
| --- | --- | --- | --- |
| `/login` | `LoginPage` | Public | Credentials form (Email, Password), Login Card with sleek dark/light theme |
| `/` | `DashboardPage` | All Authenticated | Role-aware Overview Dashboard with Metric Cards, Quick Actions, Activity Feed |
| `/employees` | `EmployeesPage` | `ADMIN` | Employee Table (Search, Department/Designation filters, Pagination), "Add Employee" Modal |
| `/employees/:id` | `EmployeeDetailPage` | `ADMIN` | Tabbed Profile View (Personal details, Attendance History, Leaves, Payrolls, Screenshots) |
| `/profile` | `MyProfilePage` | `EMPLOYEE`, `ADMIN` | Logged-in Employee self-service profile & settings |
| `/departments` | `DepartmentsPage` | `ADMIN` | Department Management Table, Create/Edit Department Modal |
| `/designations` | `DesignationsPage` | `ADMIN` / All | Designation Table with employee count badges, Create/Edit Modal |
| `/attendance` | `AttendancePage` | All Authenticated | Clock In/Out & Break controls, Today's status widget, Attendance History Table |
| `/leave` | `LeavePage` | All Authenticated | Apply Leave Modal, Leave Balance Cards, Leave Request Table (Approve/Reject actions for Admins) |
| `/tasks` | `TasksPage` | All Authenticated | Kanban Board / Task List, Priority & Status Filters, Task Details & Comment Drawer |
| `/payroll` | `PayrollPage` | `ADMIN` / All | Monthly Salary Slips Table, Generate Payroll Form Modal, Mark as Paid action |
| `/screenshots` | `ScreenshotsPage` | `ADMIN` / `MANAGER` | Desktop Monitoring Gallery, Employee Filter, Date Range Picker, Image Lightbox Modal |
| `/activity` | `ActivityLogsPage` | `ADMIN` | System Activity Logs, Audit Trail Table, Announcements Board |
| `/reports` | `ReportsPage` | `ADMIN` | Comprehensive Analytics & Export Hub (Employee, Attendance, Leave, Financial Payroll Reports) |
| `*` | `NotFoundPage` | Public | 404 Route Not Found page |

---

## 3. Shared Components & Layout Architecture

### Layout Structure
- **`AppLayout`**: Main layout container wrapping all authenticated routes.
  - **`Sidebar`**: Collapsible sidebar with navigation items filtered by `user.role` (`ADMIN` vs `EMPLOYEE`).
  - **`Header`**: Top navbar displaying company logo/title, real-time clock, Notifications Popover, User Profile Dropdown (Avatar + Name + Role badge).
  - **`ProtectedRoute`**: Higher-Order Component / Route Wrapper checking authentication status and role permissions. Redirects to `/login` if unauthenticated or `/` if unauthorized.

### Reusable UI Component Library
1. **`DataTable`**: Reusable paginated table with sorting, search input, status badges, and action dropdowns.
2. **`MetricCard`**: Stat display card with icon, numeric value, percentage trend indicator, and background glow.
3. **`Modal`**: Glassmorphism dialog modal with backdrop blur, title, close button, and footer action buttons.
4. **`StatusBadge`**: Dynamic badge mapping backend Enums (`AttendanceStatus`, `LeaveStatus`, `TaskStatus`, `PayrollStatus`) to distinct color palettes.
5. **`ClockWidget`**: Live digital clock with "Clock In", "Break In", "Break Out", "Clock Out" interactive buttons and status indicators.
6. **`ChartCard`**: Container for Recharts graphs (BarChart, PieChart, AreaChart) with title and date range filters.
7. **`CommentSection`**: Task comment feed with comment input box, user avatars, timestamps, and delete buttons.
8. **`ImageUploader`**: Drag-and-drop profile image preview component supporting file size and MIME-type validation.

---

## 4. API Integration & Mapping Layer

### API Services (`/src/services/api/`)
```
src/services/api/
├── client.js          # Axios instance with auth header & error response interceptors
├── auth.js            # login()
├── departments.js     # getAll(), getById(), create(), update(), delete()
├── designations.js    # getAll(), getById(), create(), update(), delete()
├── employees.js       # getAll(), getById(), getProfile(), create(), update(), delete()
├── attendance.js      # clockIn(), breakIn(), breakOut(), clockOut(), getToday(), getHistory(), getAll()
├── leave.js           # getStatistics(), getPendingCount(), getSummary(), getEmployeeLeaves(), getAll(), getById(), create(), update(), delete(), approve(), reject(), cancel()
├── tasks.js           # getStatistics(), getMyTasks(), getCreatedByMe(), getAll(), getById(), create(), update(), delete(), updateStatus(), getComments(), addComment(), deleteComment()
├── payroll.js         # getStatistics(), getEmployeePayroll(), getAll(), getById(), create(), update(), delete(), markAsPaid(), cancel()
├── activity.js        # getLogs(), getAudits(), getNotifications(), markRead(), markAllRead(), getAnnouncements(), createAnnouncement(), etc.
├── screenshots.js     # getStatistics(), getEmployeeScreenshots(), getAll(), getById(), create(), delete()
└── reports.js         # getDashboardSummary(), getEmployeeReport(), getAttendanceReport(), getMonthlyAttendanceSummary(), getLeaveReport(), getLeaveSummary(), getPayrollReport(), getPayrollSummary()
```

---

## 5. Form & Modal Specifications

### 1. `CreateEmployeeModal` (Form Data / Multipart)
- **Fields**:
  - `email` (Email input)
  - `password` (Password input)
  - `firstName` & `lastName` (Text inputs)
  - `phone` (Tel input)
  - `gender` (Select: `MALE`, `FEMALE`, `OTHER`)
  - `joiningDate` (Date picker)
  - `departmentId` (Select dropdown populated from `/departments`)
  - `designationId` (Select dropdown populated from `/designations`)
  - `salary` (Number input)
  - `address` (Textarea)
  - `profileImage` (File input preview)

### 2. `LeaveApplicationModal`
- **Fields**:
  - `employeeId` (Hidden or employee selector for Admin)
  - `type` (Select: `CASUAL`, `SICK`, `ANNUAL`, `MATERNITY`, `PATERNITY`, `UNPAID`, `OTHER`)
  - `startDate` & `endDate` (Date pickers)
  - `reason` (Textarea, min 5 chars)

### 3. `TaskModal` (Create / Edit Task)
- **Fields**:
  - `title` (Text input)
  - `description` (Rich/Plain Textarea)
  - `priority` (Select: `LOW`, `MEDIUM`, `HIGH`, `URGENT`)
  - `assignedToId` (User select dropdown)
  - `dueDate` (Date-time picker)

### 4. `PayrollModal` (Create Payroll Slip)
- **Fields**:
  - `employeeId` (Employee dropdown)
  - `month` (Select 1-12) & `year` (Number input)
  - `basicSalary`, `allowance`, `bonus`, `deduction`, `tax` (Numeric inputs with real-time net salary calculation preview)

---

## 6. State Management & Data Flow

- **AuthContext**: Holds current `user`, `token`, `isAuthenticated`, `login()`, `logout()`. Stores JWT in `localStorage`.
- **NotificationContext**: Manages user notifications dropdown, unread count badge, and real-time polling or periodic fetch from `/activity/notifications`.
- **ToastContext / Provider**: Provides global trigger for success/error toast alerts.
