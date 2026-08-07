// modules/payroll/controller.js

const payrollService = require("./payroll.service");

class PayrollController {
  /**
   * Create Payroll
   * POST /payroll
   */
  async create(req, res, next) {
    try {
      const payroll = await payrollService.create(req.body);

      return res.status(201).json({
        success: true,
        message: "Payroll created successfully.",
        data: payroll,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get All Payrolls
   * GET /payroll
   */
  async getAll(req, res, next) {
    try {
      const result = await payrollService.getAll(req.query);

      return res.status(200).json({
        success: true,
        message: "Payroll records fetched successfully.",
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get Payroll By ID
   * GET /payroll/:id
   */
  async getById(req, res, next) {
    try {
      const payroll = await payrollService.getById(req.params.id);

      return res.status(200).json({
        success: true,
        message: "Payroll fetched successfully.",
        data: payroll,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Employee Payroll History
   * GET /payroll/employee/:employeeId
   */
  async getEmployeePayroll(req, res, next) {
    try {
      const result = await payrollService.getEmployeePayroll(
        req.params.employeeId,
        req.query
      );

      return res.status(200).json({
        success: true,
        message: "Employee payroll history fetched successfully.",
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update Payroll
   * PUT /payroll/:id
   */
  async update(req, res, next) {
    try {
      const payroll = await payrollService.update(
        req.params.id,
        req.body
      );

      return res.status(200).json({
        success: true,
        message: "Payroll updated successfully.",
        data: payroll,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete Payroll
   * DELETE /payroll/:id
   */
  async delete(req, res, next) {
    try {
      const result = await payrollService.delete(req.params.id);

      return res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Mark Payroll As Paid
   * PATCH /payroll/:id/pay
   */
  async markAsPaid(req, res, next) {
    try {
      const payroll = await payrollService.markAsPaid(
        req.params.id
      );

      return res.status(200).json({
        success: true,
        message: "Payroll marked as paid successfully.",
        data: payroll,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Cancel Payroll
   * PATCH /payroll/:id/cancel
   */
  async cancel(req, res, next) {
    try {
      const payroll = await payrollService.cancel(
        req.params.id
      );

      return res.status(200).json({
        success: true,
        message: "Payroll cancelled successfully.",
        data: payroll,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Payroll Statistics
   * GET /payroll/statistics
   */
  async getStatistics(req, res, next) {
    try {
      const statistics =
        await payrollService.getStatistics();

      return res.status(200).json({
        success: true,
        message: "Payroll statistics fetched successfully.",
        data: statistics,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new PayrollController();
