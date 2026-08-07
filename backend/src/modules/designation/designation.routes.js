// modules/designation/routes.js

const express = require("express");
const controller = require("./designation.controller");
const validation = require("./designation.validation");

// Update these imports according to your project structure
const authenticate = require("../../middlewares/authenticate");
const validate = require("../../middlewares/validation");
// const authorize = require("../../middlewares/authorize");

const router = express.Router();

/* ==========================================================================
 * Designation Routes
 * Base Route: /api/v1/designations
 * ========================================================================== */

/* -------------------------------------------------------------------------- */
/*                           Create Designation                               */
/* -------------------------------------------------------------------------- */

router.post(
  "/",
  authenticate,
  // authorize("ADMIN"),
  validate(validation.createDesignation),
  controller.create
);

/* -------------------------------------------------------------------------- */
/*                          Get All Designations                              */
/* -------------------------------------------------------------------------- */

router.get(
  "/",
  authenticate,
  validate(validation.designationQuery, "query"),
  controller.getAll
);

/* -------------------------------------------------------------------------- */
/*                         Get Designation By ID                              */
/* -------------------------------------------------------------------------- */

router.get(
  "/:id",
  authenticate,
  validate(validation.idParam, "params"),
  controller.getById
);

/* -------------------------------------------------------------------------- */
/*                         Update Designation                                 */
/* -------------------------------------------------------------------------- */

router.put(
  "/:id",
  authenticate,
  // authorize("ADMIN"),
  validate(validation.idParam, "params"),
  validate(validation.updateDesignation),
  controller.update
);

/* -------------------------------------------------------------------------- */
/*                         Delete Designation                                 */
/* -------------------------------------------------------------------------- */

router.delete(
  "/:id",
  authenticate,
  // authorize("ADMIN"),
  validate(validation.idParam, "params"),
  controller.delete
);

module.exports = router;