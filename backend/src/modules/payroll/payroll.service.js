// modules/payroll/service.js

const repository = require("./payroll.repository");
const { PayrollStatus } = require("@prisma/client");

class PayrollService {
  /**
   * Create Payroll
   */
  async create(payload) {
    const {
      employeeId,
      month,
      year,
      basicSalary,
      allowance = 0,
      bonus = 0,
      deduction = 0,
      tax = 0,
    } = payload;

    const existing = await repository.findExisting(
      employeeId,
      Number(month),
      Number(year)
    );

    if (existing) {
      throw new Error(
        "Payroll already exists for this employee and month."
      );
    }

    const netSalary =
      Number(basicSalary) +
      Number(allowance) +
      Number(bonus) -
      Number(deduction) -
      Number(tax);

    return repository.create({
      employeeId,
      month: Number(month),
      year: Number(year),
      basicSalary,
      allowance,
      bonus,
      deduction,
      tax,
      netSalary,
    });
  }

  /**
   * Get Payroll By ID
   */
  async getById(id) {
    const payroll = await repository.findById(id);

    if (!payroll) {
      throw new Error("Payroll not found.");
    }

    return payroll;
  }

  /**
   * Get Payroll List
   */
  async getAll(query) {
    return repository.findAll(query);
  }

  /**
   * Employee Payroll History
   */
  async getEmployeePayroll(employeeId, query) {
    return repository.findByEmployee(employeeId, query);
  }

  /**
   * Update Payroll
   */
  async update(id, payload) {
    const payroll = await repository.findById(id);

    if (!payroll) {
      throw new Error("Payroll not found.");
    }

    if (payroll.status === PayrollStatus.PAID) {
      throw new Error(
        "Paid payroll cannot be updated."
      );
    }

    const basicSalary =
      payload.basicSalary ?? payroll.basicSalary;

    const allowance =
      payload.allowance ?? payroll.allowance;

    const bonus =
      payload.bonus ?? payroll.bonus;

    const deduction =
      payload.deduction ?? payroll.deduction;

    const tax =
      payload.tax ?? payroll.tax;

    const netSalary =
      Number(basicSalary) +
      Number(allowance) +
      Number(bonus) -
      Number(deduction) -
      Number(tax);

    return repository.update(id, {
      ...payload,
      netSalary,
    });
  }

  /**
   * Delete Payroll
   */
  async delete(id) {
    const payroll = await repository.findById(id);

    if (!payroll) {
      throw new Error("Payroll not found.");
    }

    if (payroll.status === PayrollStatus.PAID) {
      throw new Error(
        "Paid payroll cannot be deleted."
      );
    }

    await repository.delete(id);

    return {
      message: "Payroll deleted successfully.",
    };
  }

  /**
   * Mark Payroll As Paid
   */
  async markAsPaid(id) {
    const payroll = await repository.findById(id);

    if (!payroll) {
      throw new Error("Payroll not found.");
    }

    if (payroll.status === PayrollStatus.PAID) {
      throw new Error(
        "Payroll is already marked as paid."
      );
    }

    if (payroll.status === PayrollStatus.CANCELLED) {
      throw new Error(
        "Cancelled payroll cannot be paid."
      );
    }

    return repository.markAsPaid(id);
  }

  /**
   * Cancel Payroll
   */
  async cancel(id) {
    const payroll = await repository.findById(id);

    if (!payroll) {
      throw new Error("Payroll not found.");
    }

    if (payroll.status === PayrollStatus.PAID) {
      throw new Error(
        "Paid payroll cannot be cancelled."
      );
    }

    if (payroll.status === PayrollStatus.CANCELLED) {
      throw new Error(
        "Payroll is already cancelled."
      );
    }

    return repository.cancel(id);
  }

  /**
   * Payroll Statistics
   */
  async getStatistics() {
    return repository.getStatistics();
  }
}

module.exports = new PayrollService();
