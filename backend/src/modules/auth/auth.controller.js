const authService = require("./auth.service");

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const result = await authService.login(email, password);

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      data: result,
    });
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: error.message,
    });
  }
};

const register = async (req, res) => {
  try {
    if (req.file) {
      req.body.profileImage = req.file.filename;
    }

    const result = await authService.register(req.body);

    return res.status(201).json({
      success: true,
      message: "Registration successful. You can now log in using your email and password.",
      data: result,
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(400).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

const getPublicDepartments = async (req, res) => {
  try {
    const departments = await authService.getPublicDepartments();
    return res.status(200).json({
      success: true,
      data: departments,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getPublicDesignations = async (req, res) => {
  try {
    const designations = await authService.getPublicDesignations();
    return res.status(200).json({
      success: true,
      data: designations,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  login,
  register,
  getPublicDepartments,
  getPublicDesignations,
};