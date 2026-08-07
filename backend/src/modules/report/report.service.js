// modules/report/service.js

const repository = require("./report.repository");

class ReportService {
  /* -------------------------------------------------------------------------- */
  /*                           Dashboard Summary                                */
  /* -------------------------------------------------------------------------- */

  async getDashboardSummary() {
    return repository.getDashboardSummary();
  }

  /* -------------------------------------------------------------------------- */
  /*                           Employee Report                                  */
  /* -------------------------------------------------------------------------- */

  async getEmployeeReport(query) {
    return repository.getEmployeeReport(query);
  }

  /* -------------------------------------------------------------------------- */
  /*                          Attendance Report                                 */
  /* -------------------------------------------------------------------------- */

  async getAttendanceReport(query) {
    return repository.getAttendanceReport(query);
  }

  /* -------------------------------------------------------------------------- */
  /*                              Leave Report                                  */
  /* -------------------------------------------------------------------------- */

  async getLeaveReport(query) {
    return repository.getLeaveReport(query);
  }

  /* -------------------------------------------------------------------------- */
  /*                             Payroll Report                                 */
  /* -------------------------------------------------------------------------- */

  async getPayrollReport(query) {
    return repository.getPayrollReport(query);
  }

  /* -------------------------------------------------------------------------- */
  /*                     Monthly Attendance Summary                             */
  /* -------------------------------------------------------------------------- */

  async getMonthlyAttendanceSummary(month, year) {
    if (!month || !year) {
      throw new Error("Month and year are required.");
    }

    return repository.getMonthlyAttendanceSummary(
      Number(month),
      Number(year)
    );
  }

  /* -------------------------------------------------------------------------- */
  /*                             Leave Summary                                  */
  /* -------------------------------------------------------------------------- */

  async getLeaveSummary() {
    return repository.getLeaveSummary();
  }

  /* -------------------------------------------------------------------------- */
  /*                            Payroll Summary                                 */
  /* -------------------------------------------------------------------------- */

  async getPayrollSummary() {
    return repository.getPayrollSummary();
  }
}

module.exports = new ReportService();
