const express = require("express");

const authRoutes = require("../modules/auth");

const router = express.Router();

// Health Check
router.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Employee Management API is running.",
    timestamp: new Date().toISOString(),
  });
});

// Authentication
router.use("/auth", authRoutes);

module.exports = router;