// modules/screenshot/routes.js

const express = require("express");
const controller = require("./screenshot.controller");
const validation = require("./screenshot.validation");

// Update these paths according to your project structure
const authenticate = require("../../middlewares/authenticate");
const validate = require("../../middlewares/validation");
// const authorize = require("../../middlewares/authorize");

const router = express.Router();

/* ==========================================================================
 * Screenshot Management Routes
 * Base Route: /api/v1/screenshots
 * ========================================================================== */

/**
 * Dashboard Statistics
 */
router.get(
  "/statistics",
  authenticate,
  controller.getStatistics
);

/**
 * Employee Screenshot History
 */
router.get(
  "/employee/:employeeId",
  authenticate,
  validate(validation.employeeId, "params"),
  validate(validation.employeeScreenshotQuery, "query"),
  controller.getEmployeeScreenshots
);

/**
 * Screenshot CRUD
 */
router.get(
  "/",
  authenticate,
  validate(validation.listScreenshots, "query"),
  controller.getAll
);

router.get(
  "/:id",
  authenticate,
  validate(validation.screenshotId, "params"),
  controller.getById
);

router.post(
  "/",
  authenticate,
  // authorize("ADMIN", "MANAGER"),
  validate(validation.createScreenshot),
  controller.create
);

router.delete(
  "/:id",
  authenticate,
  // authorize("ADMIN"),
  validate(validation.screenshotId, "params"),
  controller.delete
);

module.exports = router;
