const prisma = require("../../config/prisma");

/*
|--------------------------------------------------------------------------
| Helper
|--------------------------------------------------------------------------
*/

const employeeInclude = {
  department: true,
  designation: true,
  user: {
    select: {
      id: true,
      email: true,
      isActive: true,
      role: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  },
};

/*
|--------------------------------------------------------------------------
| Create Employee (Transaction)
|--------------------------------------------------------------------------
*/

const createEmployee = async (employeeData) => {
  return await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        email: employeeData.email,
        password: employeeData.password,
        roleId: employeeData.roleId,
      },
    });

    const employee = await tx.employee.create({
      data: {
        userId: user.id,

        employeeCode: employeeData.employeeCode,

        firstName: employeeData.firstName,
        lastName: employeeData.lastName,

        phone: employeeData.phone,

        gender: employeeData.gender,

        dateOfBirth: employeeData.dateOfBirth,

        joiningDate: employeeData.joiningDate,

        departmentId: employeeData.departmentId,

        designationId: employeeData.designationId,

        address: employeeData.address,

        city: employeeData.city,

        country: employeeData.country,

        profileImage: employeeData.profileImage,

        employmentStatus: employeeData.employmentStatus,
      },

      include: employeeInclude,
    });

    return employee;
  });
};

/*
|--------------------------------------------------------------------------
| Get Employee Role
|--------------------------------------------------------------------------
*/

const getEmployeeRole = async () => {
  return await prisma.role.findUnique({
    where: {
      name: "EMPLOYEE",
    },
  });
};

/*
|--------------------------------------------------------------------------
| Get Last Employee
|--------------------------------------------------------------------------
*/

const getLastEmployee = async () => {
  return await prisma.employee.findFirst({
    orderBy: {
      id: "desc",
    },
  });
};

/*
|--------------------------------------------------------------------------
| Get All Employees
|--------------------------------------------------------------------------
*/

const getAllEmployees = async ({
  page = 1,
  limit = 10,
  search = "",
  departmentId,
  designationId,
}) => {
  page = Number(page);
  limit = Number(limit);

  const skip = (page - 1) * limit;

  const where = {
    employmentStatus: {
      not: "TERMINATED",
    },
  };

  /*
  |--------------------------------------------------------------------------
  | Search
  |--------------------------------------------------------------------------
  */

  if (search) {
    where.OR = [
      {
        employeeCode: {
          contains: search,
          mode: "insensitive",
        },
      },

      {
        firstName: {
          contains: search,
          mode: "insensitive",
        },
      },

      {
        lastName: {
          contains: search,
          mode: "insensitive",
        },
      },

      {
        user: {
          email: {
            contains: search,
            mode: "insensitive",
          },
        },
      },
    ];
  }

  /*
  |--------------------------------------------------------------------------
  | Department Filter
  |--------------------------------------------------------------------------
  */

  if (departmentId) {
    where.departmentId = Number(departmentId);
  }

  /*
  |--------------------------------------------------------------------------
  | Designation Filter
  |--------------------------------------------------------------------------
  */

  if (designationId) {
    where.designationId = Number(designationId);
  }

  const employees = await prisma.employee.findMany({
    where,

    include: employeeInclude,

    orderBy: {
      id: "asc",
    },

    skip,

    take: limit,
  });

  const total = await prisma.employee.count({
    where,
  });

  return {
    employees,

    pagination: {
      total,

      page,

      limit,

      totalPages: Math.ceil(total / limit),
    },
  };
};
/*
|--------------------------------------------------------------------------
| Get Employee By ID
|--------------------------------------------------------------------------
*/

const getEmployeeById = async (id) => {
  return await prisma.employee.findFirst({
    where: {
      id,
      employmentStatus: {
        not: "TERMINATED",
      },
    },

    include: employeeInclude,
  });
};

/*
|--------------------------------------------------------------------------
| Get Employee Profile
|--------------------------------------------------------------------------
*/

const getEmployeeProfile = async (userId) => {
  return await prisma.employee.findFirst({
    where: {
      userId,
      employmentStatus: {
        not: "TERMINATED",
      },
    },

    include: employeeInclude,
  });
};

/*
|--------------------------------------------------------------------------
| Update Employee
|--------------------------------------------------------------------------
*/

const updateEmployee = async (id, employeeData) => {
  return await prisma.employee.update({
    where: {
      id,
    },

    data: {
      firstName: employeeData.firstName,
      lastName: employeeData.lastName,
      phone: employeeData.phone,
      gender: employeeData.gender,
      dateOfBirth: employeeData.dateOfBirth,
      joiningDate: employeeData.joiningDate,
      departmentId: employeeData.departmentId,
      designationId: employeeData.designationId,
      address: employeeData.address,
      city: employeeData.city,
      country: employeeData.country,

      ...(employeeData.profileImage && {
        profileImage: employeeData.profileImage,
      }),

      employmentStatus: employeeData.employmentStatus,
    },

    include: employeeInclude,
  });
};

/*
|--------------------------------------------------------------------------
| Soft Delete Employee
|--------------------------------------------------------------------------
*/

const softDeleteEmployee = async (id) => {
  return await prisma.$transaction(async (tx) => {
    const employee = await tx.employee.update({
      where: {
        id,
      },

      data: {
        employmentStatus: "TERMINATED",
      },

      include: employeeInclude,
    });

    await tx.user.update({
      where: {
        id: employee.userId,
      },

      data: {
        isActive: false,
      },
    });

    return employee;
  });
};

/*
|--------------------------------------------------------------------------
| Build Image URL
|--------------------------------------------------------------------------
*/

const buildEmployeeResponse = (employee) => {
  if (!employee) return employee;

  return {
    ...employee,

    profileImage: employee.profileImage
      ? `${process.env.BASE_URL}/uploads/profile/${employee.profileImage}`
      : null,
  };
};

/*
|--------------------------------------------------------------------------
| Exports
|--------------------------------------------------------------------------
*/

module.exports = {
  createEmployee,

  getEmployeeRole,

  getLastEmployee,

  getAllEmployees,

  getEmployeeById,

  getEmployeeProfile,

  updateEmployee,

  softDeleteEmployee,

  buildEmployeeResponse,
};