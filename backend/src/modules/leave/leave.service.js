const repository = require("./leave.repository");
const { LeaveStatus } = require("@prisma/client");

const LEAVE_LIMITS = {
  CASUAL: 10,
  SICK: 14,
  ANNUAL: 12,
  MATERNITY: 120,
  PATERNITY: 20,
  UNPAID: 20,
  OTHER: 3,
};

class LeaveService {
  /**
   * Get Employee by User ID
   */
  async getEmployeeByUserId(userId) {
    return repository.getEmployeeByUserId(userId);
  }

  /**
   * Apply for Leave
   */
  async create(payload) {
    const {
      employeeId,
      type,
      startDate,
      endDate,
      reason,
    } = payload;

    if (!employeeId) {
      throw new Error("Employee ID is required.");
    }

    const employee = await repository.getEmployeeById(employeeId);
    if (employee && employee.gender) {
      if (type === "MATERNITY" && employee.gender === "MALE") {
        throw new Error("Male employees are not eligible for Maternity Leave.");
      }
      if (type === "PATERNITY" && employee.gender === "FEMALE") {
        throw new Error("Female employees are not eligible for Paternity Leave.");
      }
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);

    const end = new Date(endDate);
    end.setHours(0, 0, 0, 0);

    if (start < today) {
      throw new Error("Start date cannot be in the past. Please select today or a future date.");
    }

    if (start > end) {
      throw new Error("Start date cannot be later than end date.");
    }

    const overlap = await repository.hasOverlappingLeave(
      employeeId,
      start,
      end
    );

    if (overlap) {
      throw new Error(
        "Selected leave period conflicts with an existing leave request."
      );
    }

    const totalDays =
      Math.floor(
        (end.getTime() - start.getTime()) /
          (1000 * 60 * 60 * 24)
      ) + 1;

    const limit = LEAVE_LIMITS[type] || 0;
    const rawSummary = await repository.getLeaveSummary(employeeId);
    let usedDays = 0;
    let pendingDays = 0;

    if (Array.isArray(rawSummary)) {
      rawSummary.forEach((item) => {
        if (item.type === type) {
          if (item.status === LeaveStatus.APPROVED) {
            usedDays += item._sum?.totalDays || 0;
          } else if (item.status === LeaveStatus.PENDING) {
            pendingDays += item._sum?.totalDays || 0;
          }
        }
      });
    }

    const availableDays = limit - usedDays - pendingDays;
    if (totalDays > availableDays) {
      const remainingForUser = limit - usedDays;
      throw new Error(
        `Selected leave period is ${totalDays} day(s), but only ${Math.max(0, availableDays)} day(s) are available for ${type} Leave.`
      );
    }

    return repository.create({
      employeeId,
      type,
      startDate: start,
      endDate: end,
      totalDays,
      reason,
    });
  }

  /**
   * Get Leave by ID
   */
  async getById(id) {
    const leave = await repository.findById(id);

    if (!leave) {
      throw new Error("Leave request not found.");
    }

    return leave;
  }

  /**
   * Get Employee Leaves
   */
  async getEmployeeLeaves(employeeId, query) {
    return repository.findByEmployee(employeeId, query);
  }

  /**
   * Get All Leaves
   */
  async getAll(query = {}, user) {
    if (user && user.role !== "ADMIN") {
      const employee = await repository.getEmployeeByUserId(user.id);
      if (employee) {
        query = { ...query, employeeId: employee.id };
      }
    }
    return repository.findAll(query);
  }

  /**
   * Update Leave
   */
  async update(id, payload) {
    const existing = await repository.findById(id);

    if (!existing) {
      throw new Error("Leave request not found.");
    }

    if (
      existing.status === LeaveStatus.APPROVED ||
      existing.status === LeaveStatus.REJECTED
    ) {
      throw new Error(
        "Approved or rejected leave cannot be modified."
      );
    }

    const start = payload.startDate
      ? new Date(payload.startDate)
      : existing.startDate;

    const end = payload.endDate
      ? new Date(payload.endDate)
      : existing.endDate;

    if (start > end) {
      throw new Error("Invalid leave duration.");
    }

    const overlap = await repository.hasOverlappingLeave(
      existing.employeeId,
      start,
      end,
      id
    );

    if (overlap) {
      throw new Error(
        "Employee already has another overlapping leave."
      );
    }

    const totalDays =
      Math.floor(
        (end.getTime() - start.getTime()) /
          (1000 * 60 * 60 * 24)
      ) + 1;

    return repository.update(id, {
      ...payload,
      startDate: start,
      endDate: end,
      totalDays,
    });
  }

  /**
   * Delete Leave
   */
  async delete(id) {
    const leave = await repository.findById(id);

    if (!leave) {
      throw new Error("Leave request not found.");
    }

    if (leave.status === LeaveStatus.APPROVED) {
      throw new Error(
        "Approved leave cannot be deleted."
      );
    }

    await repository.delete(id);

    return {
      message: "Leave deleted successfully.",
    };
  }

  /**
   * Approve Leave
   */
  async approve(id, approvedById) {
    const leave = await repository.findById(id);

    if (!leave) {
      throw new Error("Leave request not found.");
    }

    if (leave.status !== LeaveStatus.PENDING) {
      throw new Error(
        "Only pending leave requests can be approved."
      );
    }

    return repository.approve(id, approvedById);
  }

  /**
   * Reject Leave
   */
  async reject(id, approvedById) {
    const leave = await repository.findById(id);

    if (!leave) {
      throw new Error("Leave request not found.");
    }

    if (leave.status !== LeaveStatus.PENDING) {
      throw new Error(
        "Only pending leave requests can be rejected."
      );
    }

    return repository.reject(id, approvedById);
  }

  /**
   * Cancel Leave
   */
  async cancel(id) {
    const leave = await repository.findById(id);

    if (!leave) {
      throw new Error("Leave request not found.");
    }

    if (leave.status === LeaveStatus.CANCELLED) {
      throw new Error("Leave is already cancelled.");
    }

    if (leave.status === LeaveStatus.REJECTED) {
      throw new Error("Rejected leave cannot be cancelled.");
    }

    return repository.cancel(id);
  }

  /**
   * Employee Leave Summary with limits & balance
   */
  async getSummary(employeeId) {
    const rawSummary = await repository.getLeaveSummary(employeeId);
    const employee = await repository.getEmployeeById(employeeId);

    const summaryMap = {};
    Object.keys(LEAVE_LIMITS).forEach((type) => {
      summaryMap[type] = {
        type,
        limit: LEAVE_LIMITS[type],
        used: 0,
        pending: 0,
        remaining: LEAVE_LIMITS[type],
        available: LEAVE_LIMITS[type],
        isEligible: true,
      };
    });

    if (employee && employee.gender) {
      if (employee.gender === "MALE") {
        summaryMap.MATERNITY.isEligible = false;
        summaryMap.MATERNITY.available = 0;
        summaryMap.MATERNITY.remaining = 0;
      } else if (employee.gender === "FEMALE") {
        summaryMap.PATERNITY.isEligible = false;
        summaryMap.PATERNITY.available = 0;
        summaryMap.PATERNITY.remaining = 0;
      }
    }

    if (Array.isArray(rawSummary)) {
      rawSummary.forEach((item) => {
        if (summaryMap[item.type]) {
          if (item.status === LeaveStatus.APPROVED) {
            summaryMap[item.type].used += item._sum?.totalDays || 0;
          } else if (item.status === LeaveStatus.PENDING) {
            summaryMap[item.type].pending += item._sum?.totalDays || 0;
          }
        }
      });
    }

    Object.keys(summaryMap).forEach((type) => {
      if (summaryMap[type].isEligible) {
        summaryMap[type].remaining = Math.max(0, summaryMap[type].limit - summaryMap[type].used);
        summaryMap[type].available = Math.max(0, summaryMap[type].limit - summaryMap[type].used - summaryMap[type].pending);
      }
    });

    return summaryMap;
  }

  /**
   * Dashboard Statistics
   */
  async getStatistics() {
    return repository.getStatistics();
  }

  /**
   * Pending Leave Count
   */
  async getPendingCount() {
    return repository.countPending();
  }
}

module.exports = new LeaveService();
