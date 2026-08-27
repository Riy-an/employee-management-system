const { body } = require("express-validator");

/*
|--------------------------------------------------------------------------
| Register Validation
|--------------------------------------------------------------------------
*/

const registerValidation = [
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

  body("confirmPassword")
    .trim()
    .notEmpty()
    .withMessage("Confirm password is required.")
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error("Passwords do not match.");
      }
      return true;
    }),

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
    .isString()
    .withMessage("Department ID is required."),

  body("designationId")
    .trim()
    .notEmpty()
    .withMessage("Designation is required.")
    .isString()
    .withMessage("Designation ID is required."),
];

module.exports = {
  registerValidation,
};
