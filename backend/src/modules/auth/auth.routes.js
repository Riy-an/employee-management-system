const express = require("express");
const authController = require("./auth.controller");
const validate = require("../../middlewares/validation");
const { registerValidation } = require("./auth.validation");
const uploadProfileImage = require("../../middlewares/uploadProfileImage");

const router = express.Router();

router.post("/login", authController.login);

router.post(
  "/register",
  uploadProfileImage.single("profileImage"),
  registerValidation,
  validate,
  authController.register
);

router.get("/departments", authController.getPublicDepartments);
router.get("/designations", authController.getPublicDesignations);

module.exports = router;