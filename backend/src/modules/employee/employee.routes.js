const express = require("express");

const employeeController = require("./employee.controller");

const authenticate = require("../../middlewares/authenticate");
const authorize = require("../../middlewares/authorize");
const validate = require("../../middlewares/validation");

const uploadProfileImage = require("../../middlewares/uploadProfileImage");

const {
  createEmployeeValidation,
  updateEmployeeValidation,
} = require("./employee.validation");

const router = express.Router();

/*
|--------------------------------------------------------------------------
| Employee Profile
|--------------------------------------------------------------------------
| Logged in employee can view own profile
*/

router.get(
  "/profile",
  authenticate,
  employeeController.getMyProfile
);

/*
|--------------------------------------------------------------------------
| Create Employee
|--------------------------------------------------------------------------
| ADMIN Only
*/

router.post(
  "/",
  authenticate,
  authorize("ADMIN"),
  uploadProfileImage.single("profileImage"),
  createEmployeeValidation,
  validate,
  employeeController.createEmployee
);

/*
|--------------------------------------------------------------------------
| Get All Employees
|--------------------------------------------------------------------------
| Supports:
| ?page=1
| ?limit=10
| ?search=shahed
| ?departmentId=1
| ?designationId=1
*/

router.get(
  "/",
  authenticate,
  authorize("ADMIN"),
  employeeController.getAllEmployees
);

/*
|--------------------------------------------------------------------------
| Get Employee By ID
|--------------------------------------------------------------------------
*/

router.get(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  employeeController.getEmployeeById
);

/*
|--------------------------------------------------------------------------
| Update Employee
|--------------------------------------------------------------------------
*/

router.put(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  uploadProfileImage.single("profileImage"),
  updateEmployeeValidation,
  validate,
  employeeController.updateEmployee
);

/*
|--------------------------------------------------------------------------
| Soft Delete Employee
|--------------------------------------------------------------------------
*/

router.delete(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  employeeController.deleteEmployee
);

module.exports = router;