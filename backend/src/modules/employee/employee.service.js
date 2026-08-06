const bcrypt = require("bcrypt");

const employeeRepository = require("./employee.repository");

/*
|--------------------------------------------------------------------------
| Create Employee
|--------------------------------------------------------------------------
*/

const createEmployee = async (employeeData) => {
  /*
  |--------------------------------------------------------------------------
  | Check Employee Role
  |--------------------------------------------------------------------------
  */

  const employeeRole = await employeeRepository.getEmployeeRole();

  if (!employeeRole) {
    throw new Error("EMPLOYEE role not found.");
  }

  employeeData.roleId = employeeRole.id;

  /*
  |--------------------------------------------------------------------------
  | Generate Employee Code
  |--------------------------------------------------------------------------
  */

  const lastEmployee = await employeeRepository.getLastEmployee();

  let employeeNumber = 1;

  if (lastEmployee) {
    employeeNumber = lastEmployee.id + 1;
  }

  employeeData.employeeCode = `EMP${String(employeeNumber).padStart(4, "0")}`;

  /*
  |--------------------------------------------------------------------------
  | Hash Password
  |--------------------------------------------------------------------------
  */

  employeeData.password = await bcrypt.hash(employeeData.password, 10);

  /*
  |--------------------------------------------------------------------------
  | Default Employment Status
  |--------------------------------------------------------------------------
  */

  employeeData.employmentStatus = "ACTIVE";

  /*
  |--------------------------------------------------------------------------
  | Date Conversion
  |--------------------------------------------------------------------------
  */

  employeeData.joiningDate = new Date(employeeData.joiningDate);

  if (employeeData.dateOfBirth) {
    employeeData.dateOfBirth = new Date(employeeData.dateOfBirth);
  }

  return await employeeRepository.createEmployee(employeeData);
};

/*
|--------------------------------------------------------------------------
| Get All Employees
|--------------------------------------------------------------------------
*/

const getAllEmployees = async (query) => {
  return await employeeRepository.getAllEmployees(query);
};

/*
|--------------------------------------------------------------------------
| Get Employee By ID
|--------------------------------------------------------------------------
*/

const getEmployeeById = async (id) => {
  const employee = await employeeRepository.getEmployeeById(id);

  if (!employee) {
    throw new Error("Employee not found.");
  }

  return employee;
};

/*
|--------------------------------------------------------------------------
| Get Employee Profile
|--------------------------------------------------------------------------
*/

const getEmployeeProfile = async (userId) => {
  const employee = await employeeRepository.getEmployeeProfile(userId);

  if (!employee) {
    throw new Error("Employee not found.");
  }

  return employee;
};
/*
|--------------------------------------------------------------------------
| Update Employee
|--------------------------------------------------------------------------
*/

const updateEmployee = async (id, employeeData) => {
  // Check Employee Exists
  await getEmployeeById(id);

  /*
  |--------------------------------------------------------------------------
  | Convert Dates
  |--------------------------------------------------------------------------
  */

  if (employeeData.joiningDate) {
    employeeData.joiningDate = new Date(employeeData.joiningDate);
  }

  if (employeeData.dateOfBirth) {
    employeeData.dateOfBirth = new Date(employeeData.dateOfBirth);
  }

  return await employeeRepository.updateEmployee(id, employeeData);
};

/*
|--------------------------------------------------------------------------
| Soft Delete Employee
|--------------------------------------------------------------------------
*/

const deleteEmployee = async (id) => {
  // Check Employee Exists
  await getEmployeeById(id);

  return await employeeRepository.softDeleteEmployee(id);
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

  getEmployeeProfile,

  updateEmployee,

  deleteEmployee,
};