const prisma = require("../../config/prisma");

const employeeInclude = {
  department: true,
  designation: true,
  user: {
    select: {
      id: true,
      email: true,
      username: true,
      status: true,
      role: { select: { id: true, name: true } },
    },
  },
};

const createEmployee = (employeeData) =>
  prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        email: employeeData.email,
        username: employeeData.username,
        passwordHash: employeeData.passwordHash,
        roleId: employeeData.roleId,
      },
    });

    return tx.employee.create({
      data: {
        userId: user.id,
        employeeCode: employeeData.employeeCode,
        firstName: employeeData.firstName,
        lastName: employeeData.lastName,
        phone: employeeData.phone,
        gender: employeeData.gender,
        dateOfBirth: employeeData.dateOfBirth,
        joiningDate: employeeData.joiningDate,
        salary: employeeData.salary,
        departmentId: employeeData.departmentId,
        designationId: employeeData.designationId,
        address: employeeData.address,
        profileImage: employeeData.profileImage,
        status: employeeData.status,
      },
      include: employeeInclude,
    });
  });

const getEmployeeRole = () => prisma.role.findUnique({ where: { name: "EMPLOYEE" } });

const getLastEmployee = () =>
  prisma.employee.findFirst({ orderBy: { createdAt: "desc" } });

const getAllEmployees = async ({ page = 1, limit = 10, search = "", departmentId, designationId } = {}) => {
  page = Number(page);
  limit = Number(limit);
  const where = { status: { not: "TERMINATED" } };

  if (search) {
    where.OR = [
      { employeeCode: { contains: search, mode: "insensitive" } },
      { firstName: { contains: search, mode: "insensitive" } },
      { lastName: { contains: search, mode: "insensitive" } },
      { user: { is: { email: { contains: search, mode: "insensitive" } } } },
    ];
  }
  if (departmentId) where.departmentId = departmentId;
  if (designationId) where.designationId = designationId;

  const [employees, total] = await prisma.$transaction([
    prisma.employee.findMany({ where, include: employeeInclude, orderBy: { createdAt: "asc" }, skip: (page - 1) * limit, take: limit }),
    prisma.employee.count({ where }),
  ]);
  return { employees, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } };
};

const getEmployeeById = (id) =>
  prisma.employee.findFirst({ where: { id, status: { not: "TERMINATED" } }, include: employeeInclude });

const getEmployeeProfile = (userId) =>
  prisma.employee.findFirst({ where: { userId, status: { not: "TERMINATED" } }, include: employeeInclude });

const updateEmployee = (id, employeeData) => {
  const data = {};
  ["firstName", "lastName", "phone", "gender", "dateOfBirth", "joiningDate", "departmentId", "designationId", "address", "salary", "status"].forEach((key) => {
    if (employeeData[key] !== undefined) data[key] = employeeData[key];
  });
  if (employeeData.profileImage) data.profileImage = employeeData.profileImage;
  return prisma.employee.update({ where: { id }, data, include: employeeInclude });
};

const softDeleteEmployee = (id) =>
  prisma.$transaction(async (tx) => {
    const employee = await tx.employee.update({ where: { id }, data: { status: "TERMINATED" }, include: employeeInclude });
    await tx.user.update({ where: { id: employee.userId }, data: { status: "INACTIVE" } });
    return employee;
  });

const buildEmployeeResponse = (employee) => employee && ({
  ...employee,
  profileImage: employee.profileImage ? `${process.env.BASE_URL}/uploads/profile/${employee.profileImage}` : null,
});

module.exports = { createEmployee, getEmployeeRole, getLastEmployee, getAllEmployees, getEmployeeById, getEmployeeProfile, updateEmployee, softDeleteEmployee, buildEmployeeResponse };
