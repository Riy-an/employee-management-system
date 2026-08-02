const departmentService = require("./department.service");

// Create Department
const createDepartment = async (req, res) => {
  try {
    const { name, description } = req.body;

    const department = await departmentService.createDepartment(
      name,
      description
    );

    return res.status(201).json({
      success: true,
      message: "Department created successfully.",
      data: department,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get All Departments
const getAllDepartments = async (req, res) => {
  try {
    const departments = await departmentService.getAllDepartments();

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

// Get Department By ID
const getDepartmentById = async (req, res) => {
  try {
    const department = await departmentService.getDepartmentById(
      Number(req.params.id)
    );

    return res.status(200).json({
      success: true,
      data: department,
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Department
const updateDepartment = async (req, res) => {
  try {
    const department = await departmentService.updateDepartment(
      Number(req.params.id),
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "Department updated successfully.",
      data: department,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete Department
const deleteDepartment = async (req, res) => {
  try {
    await departmentService.deleteDepartment(Number(req.params.id));

    return res.status(200).json({
      success: true,
      message: "Department deleted successfully.",
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createDepartment,
  getAllDepartments,
  getDepartmentById,
  updateDepartment,
  deleteDepartment,
};