const express = require("express");
const controller = require("./setting.controller");
const authenticate = require("../../middlewares/authenticate");
const authorize = require("../../middlewares/authorize");

const router = express.Router();

/* ==========================================================================
 * Setting Routes
 * Base Route: /api/v1/settings
 * ========================================================================== */

// Get Screenshot Setting (Authenticated Users: Employee & Admin)
router.get(
  "/screenshot",
  authenticate,
  controller.getScreenshotSetting
);

// Update Screenshot Setting (Admin Only)
router.put(
  "/screenshot",
  authenticate,
  authorize("ADMIN"),
  controller.updateScreenshotSetting
);

module.exports = router;
