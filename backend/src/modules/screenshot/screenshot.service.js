const repository = require("./screenshot.repository");
const { logActivity, logAudit } = require("../../utils/logger");

class ScreenshotService {
  /**
   * Create Screenshot
   */
  async create(payload, userId) {
    let {
      employeeId,
      imageUrl,
      capturedAt,
    } = payload;

    if (!employeeId && userId) {
      const employee = await repository.getEmployeeByUserId(userId);
      if (employee) {
        employeeId = employee.id;
      }
    }

    if (!employeeId) {
      throw new Error("Employee ID is required.");
    }

    if (!imageUrl) {
      throw new Error("Image URL is required.");
    }

    return repository.create({
      employeeId,
      imageUrl,
      capturedAt: capturedAt
        ? new Date(capturedAt)
        : new Date(),
    });
  }

  /**
   * Get Screenshot By ID
   */
  async getById(id) {
    const screenshot = await repository.findById(id);

    if (!screenshot) {
      throw new Error("Screenshot not found.");
    }

    return screenshot;
  }

  /**
   * Get All Screenshots
   */
  async getAll(query) {
    return repository.findAll(query);
  }

  /**
   * Get Employee Screenshot History
   */
  async getEmployeeScreenshots(employeeId, query) {
    return repository.findByEmployee(employeeId, query);
  }

  /**
   * Delete Single Screenshot
   */
  async delete(id, userId) {
    const screenshot = await repository.findById(id);

    if (!screenshot) {
      throw new Error("Screenshot not found.");
    }

    await repository.delete(id);

    if (userId) {
      await logActivity({
        userId,
        action: "DELETE",
        module: "SCREENSHOT",
        description: `Deleted single screenshot (${id})`,
      });
      await logAudit({
        userId,
        tableName: "Screenshot",
        recordId: id,
        action: "DELETE",
        oldValues: { imageUrl: screenshot.imageUrl, isPermanent: screenshot.isPermanent },
      });
    }

    return {
      message: "Screenshot deleted successfully.",
    };
  }

  /**
   * Bulk Delete Screenshots
   */
  async bulkDelete(ids, userId) {
    if (!Array.isArray(ids) || ids.length === 0) {
      throw new Error("Please select at least one screenshot to delete.");
    }

    const result = await repository.bulkDelete(ids);

    if (userId) {
      await logActivity({
        userId,
        action: "DELETE",
        module: "SCREENSHOT",
        description: `Bulk deleted ${result.count} screenshots`,
      });
      await logAudit({
        userId,
        tableName: "Screenshot",
        recordId: "BULK_DELETE",
        action: "DELETE",
        newValues: { count: result.count, deletedIds: ids },
      });
    }

    return {
      message: `Successfully deleted ${result.count} screenshots.`,
      count: result.count,
    };
  }

  /**
   * Delete Screenshots in Date Range
   */
  async deleteDateRange(payload, userId) {
    const { fromDate, toDate, includePermanent } = payload;

    if (!fromDate || !toDate) {
      throw new Error("Both start date and end date are required.");
    }

    const result = await repository.deleteDateRange({ fromDate, toDate, includePermanent });

    if (userId) {
      await logActivity({
        userId,
        action: "DELETE",
        module: "SCREENSHOT",
        description: `Deleted ${result.count} screenshots captured between ${fromDate} and ${toDate}`,
      });
      await logAudit({
        userId,
        tableName: "Screenshot",
        recordId: "DATE_RANGE_DELETE",
        action: "DELETE",
        newValues: { fromDate, toDate, includePermanent, count: result.count },
      });
    }

    return {
      message: `Successfully deleted ${result.count} screenshots in the selected date range.`,
      count: result.count,
    };
  }

  /**
   * Toggle Permanent Status
   */
  async togglePermanent(id, userId) {
    const updated = await repository.togglePermanent(id);

    if (userId) {
      await logActivity({
        userId,
        action: "UPDATE",
        module: "SCREENSHOT",
        description: `${updated.isPermanent ? "Permanently saved" : "Removed permanent save for"} screenshot (${id})`,
      });
      await logAudit({
        userId,
        tableName: "Screenshot",
        recordId: id,
        action: "UPDATE",
        newValues: { isPermanent: updated.isPermanent },
      });
    }

    return {
      message: updated.isPermanent ? "Screenshot saved permanently." : "Permanent save removed.",
      data: updated,
    };
  }

  /**
   * 7-Day Cleanup Job Execution
   */
  async cleanupOldScreenshots() {
    return repository.cleanupOldScreenshots();
  }

  /**
   * Screenshot Dashboard Statistics
   */
  async getStatistics() {
    return repository.getStatistics();
  }
}

module.exports = new ScreenshotService();
