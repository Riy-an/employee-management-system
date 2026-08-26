const express = require("express");

const authRoutes = require("../modules/auth");
const departmentRoutes = require("../modules/department");
const designationRoutes = require("../modules/designation");
const employeeRoutes = require("../modules/employee");
const attendanceRoutes = require("../modules/attendance");
const leaveRoutes = require("../modules/leave");
const taskRoutes = require("../modules/task");
const payrollRoutes = require("../modules/payroll");
const activityRoutes = require("../modules/activity");
const screenshotRoutes = require("../modules/screenshot");
const reportRoutes = require("../modules/report");
const settingRoutes = require("../modules/setting");

const router = express.Router();

/*
|--------------------------------------------------------------------------
| Health Check
|--------------------------------------------------------------------------
*/

router.get("/health", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Employee Management API is running.",
    timestamp: new Date(),
  });
});

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

router.use("/auth", authRoutes);

router.use("/departments", departmentRoutes);

router.use("/designations", designationRoutes);

router.use("/employees", employeeRoutes);

router.use("/attendance", attendanceRoutes);

router.use("/leave", leaveRoutes);

router.use("/tasks", taskRoutes);

router.use("/payroll", payrollRoutes);

router.use("/activity", activityRoutes);

router.use("/screenshots", screenshotRoutes);

router.use("/reports", reportRoutes);

router.use("/settings", settingRoutes);

module.exports = router;