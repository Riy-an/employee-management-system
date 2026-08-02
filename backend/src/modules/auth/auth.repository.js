const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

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

module.exports = {
  findUserByEmail,
  findUserById,
};