const { body } = require("express-validator");

/*
|--------------------------------------------------------------------------
| Create Employee Validation
|--------------------------------------------------------------------------
*/

const createEmployeeValidation = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required.")
    .isEmail()
    .withMessage("Invalid email address."),

  body("password")
    .trim()
    .notEmpty()
    .withMessage("Password is required.")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters."),

  body("firstName")
    .trim()
    .notEmpty()
    .withMessage("First name is required."),

  body("lastName")
    .trim()
    .notEmpty()
    .withMessage("Last name is required."),

  body("phone")
    .trim()
    .notEmpty()
    .withMessage("Phone number is required."),

  body("gender")
    .trim()
    .toUpperCase()
    .isIn(["MALE", "FEMALE", "OTHER"])
    .withMessage("Gender must be MALE, FEMALE or OTHER."),

  body("joiningDate")
    .trim()
    .notEmpty()
    .withMessage("Joining date is required.")
    .isISO8601()
    .withMessage("Joining date must be a valid date."),

  body("departmentId")
    .trim()
    .notEmpty()
    .withMessage("Department is required.")
    .isInt({ min: 1 })
    .withMessage("Department ID must be a positive integer.")
    .toInt(),

  body("designationId")
    .trim()
    .notEmpty()
    .withMessage("Designation is required.")
    .isInt({ min: 1 })
    .withMessage("Designation ID must be a positive integer.")
    .toInt(),

  body("address")
    .optional()
    .trim(),

  body("city")
    .optional()
    .trim(),

  body("country")
    .optional()
    .trim(),
];

/*
|--------------------------------------------------------------------------
| Update Employee Validation
|--------------------------------------------------------------------------
*/

const updateEmployeeValidation = [
  body("firstName")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("First name cannot be empty."),

  body("lastName")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Last name cannot be empty."),

  body("phone")
    .optional()
    .trim(),

  body("gender")
    .optional()
    .trim()
    .toUpperCase()
    .isIn(["MALE", "FEMALE", "OTHER"])
    .withMessage("Gender must be MALE, FEMALE or OTHER."),

  body("joiningDate")
    .optional()
    .trim()
    .isISO8601()
    .withMessage("Joining date must be a valid date."),

  body("departmentId")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Department ID must be a positive integer.")
    .toInt(),

  body("designationId")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Designation ID must be a positive integer.")
    .toInt(),

  body("address")
    .optional()
    .trim(),

  body("city")
    .optional()
    .trim(),

  body("country")
    .optional()
    .trim(),

  body("employmentStatus")
    .optional()
    .trim()
    .toUpperCase()
    .isIn(["ACTIVE", "INACTIVE", "RESIGNED", "TERMINATED"])
    .withMessage(
      "Employment status must be ACTIVE, INACTIVE, RESIGNED or TERMINATED."
    ),
];

module.exports = {
  createEmployeeValidation,
  updateEmployeeValidation,
};