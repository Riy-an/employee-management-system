const express = require("express");

const authorize = require("../middlewares/authorize");
const authRoutes = require("../modules/auth");
const authenticate = require("../middlewares/authenticate");
const departmentRoutes = require("../modules/department");
const router = express.Router();

router.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Employee Management API is running.",
    timestamp: new Date().toISOString(),
  });
});

router.get(
  "/profile",
  authenticate,
  authorize("ADMIN"),
  (req, res) => {
    return res.status(200).json({
      success: true,
      message: "Authorized Admin.",
      data: req.user,
    });
  }
);

router.use("/auth", authRoutes);
router.use("/departments", departmentRoutes);

module.exports = router;