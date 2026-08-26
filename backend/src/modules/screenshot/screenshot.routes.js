const express = require("express");
const controller = require("./screenshot.controller");
const validation = require("./screenshot.validation");
const authenticate = require("../../middlewares/authenticate");
const validate = require("../../middlewares/validation");
const uploadScreenshot = require("../../middlewares/uploadScreenshot");

const settingController = require("../setting/setting.controller");
const authorize = require("../../middlewares/authorize");

const router = express.Router();

/* ==========================================================================
 * Screenshot Management Routes
 * Base Route: /api/v1/screenshots
 * ========================================================================== */

/**
 * Screenshot Setting Alias Routes
 */
router.get(
  "/setting",
  authenticate,
  settingController.getScreenshotSetting
);

router.put(
  "/setting",
  authenticate,
  authorize("ADMIN"),
  settingController.updateScreenshotSetting
);

/**
 * Dashboard Statistics
 */
router.get(
  "/statistics",
  authenticate,
  controller.getStatistics
);

/**
 * Bulk Delete Screenshots (Admin)
 */
router.delete(
  "/bulk",
  authenticate,
  authorize("ADMIN"),
  controller.bulkDelete
);

/**
 * Delete Screenshots in Date Range (Admin)
 */
router.delete(
  "/date-range",
  authenticate,
  authorize("ADMIN"),
  controller.deleteDateRange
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
  uploadScreenshot.fields([
    { name: "screenshot", maxCount: 1 },
    { name: "image", maxCount: 1 },
  ]),
  (req, res, next) => {
    if (req.file || (req.files && (req.files.screenshot || req.files.image)) || req.body.imageUrl) {
      return controller.create(req, res, next);
    }
    return validate(validation.createScreenshot)(req, res, next);
  }
);

router.patch(
  "/:id/permanent",
  authenticate,
  authorize("ADMIN"),
  validate(validation.screenshotId, "params"),
  controller.togglePermanent
);

router.delete(
  "/:id",
  authenticate,
  validate(validation.screenshotId, "params"),
  controller.delete
);

module.exports = router;
