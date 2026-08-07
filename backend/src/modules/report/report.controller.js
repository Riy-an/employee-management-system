// modules/report/controller.js

const reportService = require("./report.service");

class ReportController {
  /* -------------------------------------------------------------------------- */
  /*                           Dashboard Summary                                */
  /* -------------------------------------------------------------------------- */

  async getDashboardSummary(req, res, next) {
    try {
      const summary = await reportService.getDashboardSummary();

      return res.status(200).json({
        success: true,
        message: "Dashboard summary fetched successfully.",
        data: summary,
      });
    } catch (error) {
      next(error);
    }
  }

  /* -------------------------------------------------------------------------- */
  /*                           Employee Report                                  */
  /* -------------------------------------------------------------------------- */

  async getEmployeeReport(req, res, next) {
    try {
      const result = await reportService.getEmployeeReport(req.query);

      return res.status(200).json({
        success: true,
        message: "Employee report fetched successfully.",
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  /* -------------------------------------------------------------------------- */
  /*                          Attendance Report                                 */
  /* -------------------------------------------------------------------------- */

  async getAttendanceReport(req, res, next) {
    try {
      const result = await reportService.getAttendanceReport(req.query);

      return res.status(200).json({
        success: true,
        message: "Attendance report fetched successfully.",
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  /* -------------------------------------------------------------------------- */
  /*                              Leave Report                                  */
  /* -------------------------------------------------------------------------- */

  async getLeaveReport(req, res, next) {
    try {
      const result = await reportService.getLeaveReport(req.query);

      return res.status(200).json({
        success: true,
        message: "Leave report fetched successfully.",
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  /* -------------------------------------------------------------------------- */
  /*                             Payroll Report                                 */
  /* -------------------------------------------------------------------------- */

  async getPayrollReport(req, res, next) {
    try {
      const result = await reportService.getPayrollReport(req.query);

      return res.status(200).json({
        success: true,
        message: "Payroll report fetched successfully.",
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  /* -------------------------------------------------------------------------- */
  /*                     Monthly Attendance Summary                             */
  /* -------------------------------------------------------------------------- */

  async getMonthlyAttendanceSummary(req, res, next) {
    try {
      const { month, year } = req.query;

      const summary =
        await reportService.getMonthlyAttendanceSummary(
          month,
          year
        );

      return res.status(200).json({
        success: true,
        message: "Monthly attendance summary fetched successfully.",
        data: summary,
      });
    } catch (error) {
      next(error);
    }
  }

  /* -------------------------------------------------------------------------- */
  /*                             Leave Summary                                  */
  /* -------------------------------------------------------------------------- */

  async getLeaveSummary(req, res, next) {
    try {
      const summary = await reportService.getLeaveSummary();

      return res.status(200).json({
        success: true,
        message: "Leave summary fetched successfully.",
        data: summary,
      });
    } catch (error) {
      next(error);
    }
  }

  /* -------------------------------------------------------------------------- */
  /*                            Payroll Summary                                 */
  /* -------------------------------------------------------------------------- */

  async getPayrollSummary(req, res, next) {
    try {
      const summary = await reportService.getPayrollSummary();

      return res.status(200).json({
        success: true,
        message: "Payroll summary fetched successfully.",
        data: summary,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ReportController();
