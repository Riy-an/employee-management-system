const bcrypt = require("bcrypt");
const employeeRepository = require("./employee.repository");
const generateUsername = require("../../utils/generateUsername");

const createEmployee = async (employeeData) => {
  const employeeRole = await employeeRepository.getEmployeeRole();
  if (!employeeRole) throw new Error("EMPLOYEE role not found.");

  const lastEmployee = await employeeRepository.getLastEmployee();
  const lastNumber = lastEmployee ? Number.parseInt(lastEmployee.employeeCode.replace(/\D/g, ""), 10) || 0 : 0;
  employeeData.roleId = employeeRole.id;
  employeeData.employeeCode = `EMP${String(lastNumber + 1).padStart(4, "0")}`;
  employeeData.username = employeeData.username || generateUsername(employeeData.firstName, employeeData.lastName);
  employeeData.passwordHash = await bcrypt.hash(employeeData.password, 10);
  employeeData.salary = employeeData.salary;
  employeeData.status = employeeData.status || "ACTIVE";
  employeeData.joiningDate = new Date(employeeData.joiningDate);
  if (employeeData.dateOfBirth) employeeData.dateOfBirth = new Date(employeeData.dateOfBirth);
  return employeeRepository.createEmployee(employeeData);
};

const getAllEmployees = (query) => employeeRepository.getAllEmployees(query);
const getEmployeeById = async (id) => {
  const employee = await employeeRepository.getEmployeeById(id);
  if (!employee) throw new Error("Employee not found.");
  return employee;
};
const getEmployeeProfile = async (userId) => {
  const employee = await employeeRepository.getEmployeeProfile(userId);
  if (!employee) throw new Error("Employee not found.");
  return employee;
};
const updateEmployee = async (id, employeeData) => {
  await getEmployeeById(id);
  if (employeeData.joiningDate) employeeData.joiningDate = new Date(employeeData.joiningDate);
  if (employeeData.dateOfBirth) employeeData.dateOfBirth = new Date(employeeData.dateOfBirth);
  return employeeRepository.updateEmployee(id, employeeData);
};
const deleteEmployee = async (id) => { await getEmployeeById(id); return employeeRepository.softDeleteEmployee(id); };

module.exports = { createEmployee, getAllEmployees, getEmployeeById, getEmployeeProfile, updateEmployee, deleteEmployee };
