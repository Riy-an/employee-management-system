// modules/screenshot/service.js

const repository = require("./screenshot.repository");

class ScreenshotService {
  /**
   * Create Screenshot
   */
  async create(payload) {
    const {
      employeeId,
      imageUrl,
      capturedAt,
    } = payload;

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
