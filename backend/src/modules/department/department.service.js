const departmentRepository = require("./department.repository");

// Create Department
const createDepartment = async (name, description, code) => {
  const existingDepartment =
    await departmentRepository.getDepartmentByName(name);

  if (existingDepartment) {
    throw new Error("Department already exists.");
  }

  const departmentCode = code || name.trim().toUpperCase().replace(/[^A-Z0-9]+/g, "_");

  return await departmentRepository.createDepartment({
    name,
    description,
    code: departmentCode,
  });
};

// Get All
const getAllDepartments = async () => {
  return await departmentRepository.getAllDepartments();
};

// Get By ID
const getDepartmentById = async (id) => {
  const department = await departmentRepository.getDepartmentById(id);

  if (!department) {
    throw new Error("Department not found.");
  }

  return department;
};

// Update
const updateDepartment = async (id, data) => {
  await getDepartmentById(id);

  return await departmentRepository.updateDepartment(id, data);
};

// Delete
const deleteDepartment = async (id) => {
  await getDepartmentById(id);

  return await departmentRepository.deleteDepartment(id);
};

module.exports = {
  createDepartment,
  getAllDepartments,
  getDepartmentById,
  updateDepartment,
  deleteDepartment,
};
