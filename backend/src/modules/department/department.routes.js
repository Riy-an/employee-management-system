const express = require("express");

const departmentController = require("./department.controller");

const authenticate = require("../../middlewares/authenticate");
const authorize = require("../../middlewares/authorize");

const router = express.Router();

// Create Department
router.post(
  "/",
  authenticate,
  authorize("ADMIN"),
  departmentController.createDepartment
);

// Get All Departments
router.get(
  "/",
  authenticate,
  authorize("ADMIN"),
  departmentController.getAllDepartments
);

// Get Department By ID
router.get(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  departmentController.getDepartmentById
);

// Update Department
router.put(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  departmentController.updateDepartment
);

// Delete Department
router.delete(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  departmentController.deleteDepartment
);

module.exports = router;