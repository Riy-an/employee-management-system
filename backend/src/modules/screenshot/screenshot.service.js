const repository = require("./screenshot.repository");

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
   * Delete Screenshot
   */
  async delete(id) {
    const screenshot = await repository.findById(id);

    if (!screenshot) {
      throw new Error("Screenshot not found.");
    }

    await repository.delete(id);

    return {
      message: "Screenshot deleted successfully.",
    };
  }

  /**
   * Screenshot Dashboard Statistics
   */
  async getStatistics() {
    return repository.getStatistics();
  }
}

module.exports = new ScreenshotService();
