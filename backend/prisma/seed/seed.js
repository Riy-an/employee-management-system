const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcrypt");

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seed...");

  // =====================================================
  // Roles
  // =====================================================

  const adminRole = await prisma.role.upsert({
    where: { name: "ADMIN" },
    update: {},
    create: {
      name: "ADMIN",
      description: "System Administrator",
      isSystem: true,
    },
  });

  const employeeRole = await prisma.role.upsert({
    where: { name: "EMPLOYEE" },
    update: {},
    create: {
      name: "EMPLOYEE",
      description: "Employee",
      isSystem: true,
    },
  });

  // =====================================================
  // Department
  // =====================================================

  const department = await prisma.department.upsert({
    where: {
      code: "ADMIN",
    },
    update: {},
    create: {
      name: "Administration",
      code: "ADMIN",
      description: "System Administration Department",
    },
  });

  // =====================================================
  // Designation
  // =====================================================

  const designation = await prisma.designation.upsert({
    where: {
      title: "Administrator",
    },
    update: {},
    create: {
      title: "Administrator",
      description: "System Administrator",
    },
  });

  // =====================================================
  // Admin Password
  // =====================================================

  const passwordHash = await bcrypt.hash("admin123", 10);

  // =====================================================
  // Admin User
  // =====================================================

  const user = await prisma.user.upsert({
    where: {
      email: "admin@gmail.com",
    },
    update: {},
    create: {
      email: "admin@gmail.com",
      username: "admin",
      passwordHash,
      roleId: adminRole.id,
      status: "ACTIVE",
    },
  });

  // =====================================================
  // Admin Employee
  // =====================================================

  await prisma.employee.upsert({
    where: {
      userId: user.id,
    },
    update: {},
    create: {
      userId: user.id,

      employeeCode: "EMP0001",

      firstName: "System",
      lastName: "Administrator",

      gender: "MALE",

      phone: "01700000000",

      profileImage: null,

      dateOfBirth: null,

      joiningDate: new Date(),

      salary: 100000,

      address: "Dhaka, Bangladesh",

      status: "ACTIVE",

      departmentId: department.id,

      designationId: designation.id,
    },
  });

  console.log("✅ Database seeded successfully.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });