// modules/designation/repository.js

const prisma = require("../../config/prisma");

class DesignationRepository {
  /* -------------------------------------------------------------------------- */
  /*                              Create Designation                            */
  /* -------------------------------------------------------------------------- */

  async create(data) {
    return prisma.designation.create({
      data,
    });
  }

  /* -------------------------------------------------------------------------- */
  /*                              Find By ID                                    */
  /* -------------------------------------------------------------------------- */

  async findById(id) {
    return prisma.designation.findUnique({
      where: { id },
      include: {
        employees: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                email: true,
              },
            },
            department: true,
          },
        },
      },
    });
  }

  /* -------------------------------------------------------------------------- */
  /*                           Find By Title                                    */
  /* -------------------------------------------------------------------------- */

  async findByTitle(title) {
    return prisma.designation.findUnique({
      where: { title },
    });
  }

  /* -------------------------------------------------------------------------- */
  /*                          Get All Designations                              */
  /* -------------------------------------------------------------------------- */

  async findAll(query = {}) {
    const {
      page = 1,
      limit = 10,
      search,
    } = query;

    const where = {};

    if (search) {
      where.OR = [
        {
          title: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          description: {
            contains: search,
            mode: "insensitive",
          },
        },
      ];
    }

    const [data, total] = await prisma.$transaction([
      prisma.designation.findMany({
        where,
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
        orderBy: {
          title: "asc",
        },
        include: {
          _count: {
            select: {
              employees: true,
            },
          },
        },
      }),

      prisma.designation.count({
        where,
      }),
    ]);

    return {
      data,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit)),
      },
    };
  }

  /* -------------------------------------------------------------------------- */
  /*                           Update Designation                               */
  /* -------------------------------------------------------------------------- */

  async update(id, data) {
    return prisma.designation.update({
      where: { id },
      data,
    });
  }

  /* -------------------------------------------------------------------------- */
  /*                           Delete Designation                               */
  /* -------------------------------------------------------------------------- */

  async delete(id) {
    return prisma.designation.delete({
      where: { id },
    });
  }

  /* -------------------------------------------------------------------------- */
  /*                       Employee Count By Designation                        */
  /* -------------------------------------------------------------------------- */

  async employeeCount(id) {
    return prisma.employee.count({
      where: {
        designationId: id,
      },
    });
  }
}

module.exports = new DesignationRepository();