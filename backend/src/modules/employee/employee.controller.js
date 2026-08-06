const employeeService = require("./employee.service");
const employeeRepository = require("./employee.repository");

/*
|--------------------------------------------------------------------------
| Create Employee
|--------------------------------------------------------------------------
*/

const createEmployee = async (req, res) => {
  try {
    // Save uploaded image filename
    if (req.file) {
      req.body.profileImage = req.file.filename;
    }

    const employee = await employeeService.createEmployee(req.body);

    return res.status(201).json({
      success: true,
      message: "Employee created successfully.",
      data: employeeRepository.buildEmployeeResponse(employee),
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

/*
|--------------------------------------------------------------------------
| Get All Employees
|--------------------------------------------------------------------------
*/

const getAllEmployees = async (req, res) => {
  try {
    const result = await employeeService.getAllEmployees(req.query);

    result.employees = result.employees.map(
      employeeRepository.buildEmployeeResponse
    );

    return res.status(200).json({
      success: true,
      message: "Employees retrieved successfully.",
      data: result,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/*
|--------------------------------------------------------------------------
| Get Employee By ID
|--------------------------------------------------------------------------
*/

const getEmployeeById = async (req, res) => {
  try {
    const employee = await employeeService.getEmployeeById(
      Number(req.params.id)
    );

    return res.status(200).json({
      success: true,
      message: "Employee retrieved successfully.",
      data: employeeRepository.buildEmployeeResponse(employee),
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

/*
|--------------------------------------------------------------------------
| Get Logged-in Employee Profile
|--------------------------------------------------------------------------
*/

const getMyProfile = async (req, res) => {
  try {
    const employee = await employeeService.getEmployeeProfile(req.user.id);

    return res.status(200).json({
      success: true,
      message: "Profile retrieved successfully.",
      data: employeeRepository.buildEmployeeResponse(employee),
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

/*
|--------------------------------------------------------------------------
| Update Employee
|--------------------------------------------------------------------------
*/

const updateEmployee = async (req, res) => {
  try {
    if (req.file) {
      req.body.profileImage = req.file.filename;
    }

    const employee = await employeeService.updateEmployee(
      Number(req.params.id),
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "Employee updated successfully.",
      data: employeeRepository.buildEmployeeResponse(employee),
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

/*
|--------------------------------------------------------------------------
| Soft Delete Employee
|--------------------------------------------------------------------------
*/

const deleteEmployee = async (req, res) => {
  try {
    await employeeService.deleteEmployee(Number(req.params.id));

    return res.status(200).json({
      success: true,
      message: "Employee deleted successfully.",
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

/*
|--------------------------------------------------------------------------
| Exports
|--------------------------------------------------------------------------
*/

module.exports = {
  createEmployee,
  getAllEmployees,
  getEmployeeById,
  getMyProfile,
  updateEmployee,
  deleteEmployee,
};