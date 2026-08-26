// modules/leave/service.js

const repository = require("./leave.repository");
const { LeaveStatus } = require("@prisma/client");

class LeaveService {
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

    const start = new Date(startDate);
    const end = new Date(endDate);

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
        "Employee already has an overlapping leave request."
      );
    }

    const totalDays =
      Math.floor(
        (end.getTime() - start.getTime()) /
          (1000 * 60 * 60 * 24)
      ) + 1;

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
   * Employee Leave Summary
   */
  async getSummary(employeeId) {
    return repository.getLeaveSummary(employeeId);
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
