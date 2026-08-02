const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcrypt");

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seed...");

  // -------------------------
  // Roles
  // -------------------------

  const adminRole = await prisma.role.upsert({
    where: {
      name: "ADMIN",
    },
    update: {},
    create: {
      name: "ADMIN",
      description: "System Administrator",
    },
  });

  const employeeRole = await prisma.role.upsert({
    where: {
      name: "EMPLOYEE",
    },
    update: {},
    create: {
      name: "EMPLOYEE",
      description: "Employee",
    },
  });

  // -------------------------
  // Department
  // -------------------------

  const department = await prisma.department.upsert({
    where: {
      name: "Administration",
    },
    update: {},
    create: {
      name: "Administration",
      description: "System Administration Department",
    },
  });

  // -------------------------
  // Designation
  // -------------------------

  const designation = await prisma.designation.upsert({
    where: {
      name: "Administrator",
    },
    update: {},
    create: {
      name: "Administrator",
      description: "System Administrator",
    },
  });

  // -------------------------
  // Password
  // -------------------------

  const hashedPassword = await bcrypt.hash("admin123", 10);

  // -------------------------
  // User
  // -------------------------

  const user = await prisma.user.upsert({
    where: {
      email: "admin@gmail.com",
    },
    update: {},
    create: {
      email: "admin@gmail.com",
      password: hashedPassword,
      roleId: adminRole.id,
    },
  });

  // -------------------------
  // Employee
  // -------------------------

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

      phone: "01700000000",

      gender: "MALE",

      joiningDate: new Date(),

      departmentId: department.id,
      designationId: designation.id,

      employmentStatus: "ACTIVE",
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