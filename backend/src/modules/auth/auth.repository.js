const prisma = require("../../config/prisma");

/**
 * Find user by email
 */
const findUserByEmail = async (email) => {
  return await prisma.user.findUnique({
    where: {
      email,
    },
    include: {
      role: true,
      employee: true,
    },
  });
};

/**
 * Find user by ID
 */
const findUserById = async (id) => {
  return await prisma.user.findUnique({
    where: {
      id,
    },
    include: {
      role: true,
      employee: true,
    },
  });
};

/**
 * Get EMPLOYEE role
 */
const getEmployeeRole = async () => {
  return await prisma.role.findUnique({
    where: {
      name: "EMPLOYEE",
    },
  });
};

/**
 * Get last employee record for auto-incrementing employee code
 */
const getLastEmployee = async () => {
  return await prisma.employee.findFirst({
    orderBy: {
      createdAt: "desc",
    },
  });
};

/**
 * Find Department by ID
 */
const findDepartmentById = async (id) => {
  return await prisma.department.findUnique({
    where: { id },
  });
};

/**
 * Find Designation by ID
 */
const findDesignationById = async (id) => {
  return await prisma.designation.findUnique({
    where: { id },
  });
};

/**
 * Get all active departments for public dropdown
 */
const getAllDepartments = async () => {
  return await prisma.department.findMany({
    orderBy: { name: "asc" },
  });
};

/**
 * Get all active designations for public dropdown
 */
const getAllDesignations = async () => {
  return await prisma.designation.findMany({
    orderBy: { title: "asc" },
  });
};

/**
 * Register employee in a transaction
 */
const registerEmployee = async (data) => {
  return await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        email: data.email,
        username: data.username,
        passwordHash: data.passwordHash,
        roleId: data.roleId,
      },
    });

    const employee = await tx.employee.create({
      data: {
        userId: user.id,
        employeeCode: data.employeeCode,
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone,
        gender: data.gender,
        joiningDate: new Date(data.joiningDate),
        salary: data.salary || 0,
        departmentId: data.departmentId,
        designationId: data.designationId,
        profileImage: data.profileImage || null,
        status: "ACTIVE",
      },
      include: {
        department: true,
        designation: true,
        user: {
          select: {
            id: true,
            email: true,
            username: true,
            status: true,
            role: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });

    return employee;
  });
};

const buildEmployeeResponse = (employee) =>
  employee && {
    ...employee,
    profileImage: employee.profileImage
      ? `${process.env.BASE_URL || ""}/uploads/profile/${employee.profileImage}`
      : null,
  };

module.exports = {
  findUserByEmail,
  findUserById,
  getEmployeeRole,
  getLastEmployee,
  findDepartmentById,
  findDesignationById,
  getAllDepartments,
  getAllDesignations,
  registerEmployee,
  buildEmployeeResponse,
};