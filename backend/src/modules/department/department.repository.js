const prisma = require("../../config/prisma");

// Create Department
const createDepartment = async (data) => {
  return await prisma.department.create({
    data,
  });
};

// Get All Departments
const getAllDepartments = async () => {
  return await prisma.department.findMany({
    orderBy: {
      id: "asc",
    },
  });
};

// Get Department By ID
const getDepartmentById = async (id) => {
  return await prisma.department.findUnique({
    where: {
      id,
    },
  });
};

// Get Department By Name
const getDepartmentByName = async (name) => {
  return await prisma.department.findUnique({
    where: {
      name,
    },
  });
};

// Update Department
const updateDepartment = async (id, data) => {
  return await prisma.department.update({
    where: {
      id,
    },
    data,
  });
};

// Delete Department
const deleteDepartment = async (id) => {
  return await prisma.department.delete({
    where: {
      id,
    },
  });
};

module.exports = {
  createDepartment,
  getAllDepartments,
  getDepartmentById,
  getDepartmentByName,
  updateDepartment,
  deleteDepartment,
};