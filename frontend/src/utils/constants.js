// ================================
// API Configuration
// ================================

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";

// ================================
// Local Storage Keys
// ================================

export const STORAGE_KEYS = {
  TOKEN: "ems_token",
  USER: "ems_user",
};

export const TOKEN_KEY = STORAGE_KEYS.TOKEN;
export const USER_KEY = STORAGE_KEYS.USER;

// ================================
// User Roles
// ================================

export const ROLES = {
  ADMIN: "ADMIN",
  EMPLOYEE: "EMPLOYEE",
};

// ================================
// Employee Status
// ================================

export const EMPLOYEE_STATUS = {
  ACTIVE: "ACTIVE",
  PROBATION: "PROBATION",
  ON_LEAVE: "ON_LEAVE",
  RESIGNED: "RESIGNED",
  TERMINATED: "TERMINATED",
  RETIRED: "RETIRED",
};

// ================================
// Attendance Status
// ================================

export const ATTENDANCE_STATUS = {
  PRESENT: "PRESENT",
  ABSENT: "ABSENT",
  LATE: "LATE",
  HALF_DAY: "HALF_DAY",
  LEAVE: "LEAVE",
  HOLIDAY: "HOLIDAY",
  WEEKEND: "WEEKEND",
};

// ================================
// Leave Status
// ================================

export const LEAVE_STATUS = {
  PENDING: "PENDING",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
  CANCELLED: "CANCELLED",
};

// ================================
// Leave Types
// ================================

export const LEAVE_TYPES = {
  CASUAL: "CASUAL",
  SICK: "SICK",
  ANNUAL: "ANNUAL",
  MATERNITY: "MATERNITY",
  PATERNITY: "PATERNITY",
  UNPAID: "UNPAID",
  OTHER: "OTHER",
};

// ================================
// Task Priority
// ================================

export const TASK_PRIORITY = {
  LOW: "LOW",
  MEDIUM: "MEDIUM",
  HIGH: "HIGH",
  URGENT: "URGENT",
};

// ================================
// Task Status
// ================================

export const TASK_STATUS = {
  TODO: "TODO",
  IN_PROGRESS: "IN_PROGRESS",
  REVIEW: "REVIEW",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
};

// ================================
// Payroll Status
// ================================

export const PAYROLL_STATUS = {
  PENDING: "PENDING",
  PAID: "PAID",
  CANCELLED: "CANCELLED",
};

// ================================
// Pagination
// ================================

export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 10;
