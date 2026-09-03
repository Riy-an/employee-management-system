// modules/leave/controller.js

const leaveService = require("./leave.service");

class LeaveController {
  /**
   * Apply for Leave
   * POST /leave
   */
  async create(req, res, next) {
    try {
      let payload = { ...req.body };
      if (!payload.employeeId && req.user) {
        const employee = await leaveService.getEmployeeByUserId(req.user.id);
        if (employee) {
          payload.employeeId = employee.id;
        }
      }
      const leave = await leaveService.create(payload);

      return res.status(201).json({
        success: true,
        message: "Leave request submitted successfully.",
        data: leave,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get All Leaves
   * GET /leave
   */
  async getAll(req, res, next) {
    try {
      const result = await leaveService.getAll(req.query, req.user);

      return res.status(200).json({
        success: true,
        message: "Leave list fetched successfully.",
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get Leave by ID
   * GET /leave/:id
   */
  async getById(req, res, next) {
    try {
      const leave = await leaveService.getById(req.params.id);

      return res.status(200).json({
        success: true,
        message: "Leave details fetched successfully.",
        data: leave,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get Employee Leave History
   * GET /leave/employee/:employeeId
   */
  async getEmployeeLeaves(req, res, next) {
    try {
      const result = await leaveService.getEmployeeLeaves(
        req.params.employeeId,
        req.query
      );

      return res.status(200).json({
        success: true,
        message: "Employee leave history fetched successfully.",
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update Leave
   * PUT /leave/:id
   */
  async update(req, res, next) {
    try {
      const leave = await leaveService.update(
        req.params.id,
        req.body
      );

      return res.status(200).json({
        success: true,
        message: "Leave updated successfully.",
        data: leave,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete Leave
   * DELETE /leave/:id
   */
  async delete(req, res, next) {
    try {
      const result = await leaveService.delete(req.params.id);

      return res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Approve Leave
   * PATCH /leave/:id/approve
   *
   * Requires authenticated user.
   */
  async approve(req, res, next) {
    try {
      const leave = await leaveService.approve(
        req.params.id,
        req.user.id
      );

      return res.status(200).json({
        success: true,
        message: "Leave approved successfully.",
        data: leave,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Reject Leave
   * PATCH /leave/:id/reject
   *
   * Requires authenticated user.
   */
  async reject(req, res, next) {
    try {
      const leave = await leaveService.reject(
        req.params.id,
        req.user.id
      );

      return res.status(200).json({
        success: true,
        message: "Leave rejected successfully.",
        data: leave,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Cancel Leave
   * PATCH /leave/:id/cancel
   */
  async cancel(req, res, next) {
    try {
      const leave = await leaveService.cancel(req.params.id);

      return res.status(200).json({
        success: true,
        message: "Leave cancelled successfully.",
        data: leave,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Employee Leave Summary
   * GET /leave/summary/:employeeId
   */
  async getSummary(req, res, next) {
    try {
      let employeeId = req.params.employeeId;
      if ((!employeeId || employeeId === "me") && req.user) {
        const employee = await leaveService.getEmployeeByUserId(req.user.id);
        if (employee) {
          employeeId = employee.id;
        }
      }
      const summary = await leaveService.getSummary(employeeId);

      return res.status(200).json({
        success: true,
        message: "Leave summary fetched successfully.",
        data: summary,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Leave Dashboard Statistics
   * GET /leave/statistics
   */
  async getStatistics(req, res, next) {
    try {
      const statistics =
        await leaveService.getStatistics();

      return res.status(200).json({
        success: true,
        message: "Leave statistics fetched successfully.",
        data: statistics,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Pending Leave Count
   * GET /leave/pending/count
   */
  async getPendingCount(req, res, next) {
    try {
      const pending =
        await leaveService.getPendingCount();

      return res.status(200).json({
        success: true,
        message: "Pending leave count fetched successfully.",
        data: {
          pending,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new LeaveController();
