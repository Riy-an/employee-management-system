// modules/screenshot/controller.js

const screenshotService = require("./screenshot.service");

class ScreenshotController {
  /**
   * Create Screenshot
   * POST /screenshots
   */
  async create(req, res, next) {
    try {
      const payload = { ...req.body };

      let uploadedFile = req.file;
      if (!uploadedFile && req.files) {
        if (Array.isArray(req.files) && req.files.length > 0) {
          uploadedFile = req.files[0];
        } else if (typeof req.files === "object") {
          const fileKeys = Object.keys(req.files);
          if (fileKeys.length > 0 && req.files[fileKeys[0]].length > 0) {
            uploadedFile = req.files[fileKeys[0]][0];
          }
        }
      }

      if (uploadedFile) {
        payload.imageUrl = `/uploads/screenshots/${uploadedFile.filename}`;
      }

      const screenshot = await screenshotService.create(payload, req.user?.id);

      return res.status(201).json({
        success: true,
        message: "Screenshot created successfully.",
        data: screenshot,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get All Screenshots
   * GET /screenshots
   */
  async getAll(req, res, next) {
    try {
      const result = await screenshotService.getAll(req.query);

      return res.status(200).json({
        success: true,
        message: "Screenshots fetched successfully.",
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get Screenshot By ID
   * GET /screenshots/:id
   */
  async getById(req, res, next) {
    try {
      const screenshot = await screenshotService.getById(req.params.id);

      return res.status(200).json({
        success: true,
        message: "Screenshot fetched successfully.",
        data: screenshot,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get Employee Screenshot History
   * GET /screenshots/employee/:employeeId
   */
  async getEmployeeScreenshots(req, res, next) {
    try {
      const result =
        await screenshotService.getEmployeeScreenshots(
          req.params.employeeId,
          req.query
        );

      return res.status(200).json({
        success: true,
        message: "Employee screenshots fetched successfully.",
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete Screenshot
   * DELETE /screenshots/:id
   */
  async delete(req, res, next) {
    try {
      const result = await screenshotService.delete(req.params.id, req.user?.id);

      return res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Bulk Delete Screenshots
   * DELETE /screenshots/bulk
   */
  async bulkDelete(req, res, next) {
    try {
      const { ids } = req.body;
      const result = await screenshotService.bulkDelete(ids, req.user?.id);

      return res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete Screenshots in Date Range
   * DELETE /screenshots/date-range
   */
  async deleteDateRange(req, res, next) {
    try {
      const result = await screenshotService.deleteDateRange(req.body, req.user?.id);

      return res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Toggle Permanent Status
   * PATCH /screenshots/:id/permanent
   */
  async togglePermanent(req, res, next) {
    try {
      const result = await screenshotService.togglePermanent(req.params.id, req.user?.id);

      return res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Screenshot Statistics
   * GET /screenshots/statistics
   */
  async getStatistics(req, res, next) {
    try {
      const statistics =
        await screenshotService.getStatistics();

      return res.status(200).json({
        success: true,
        message: "Screenshot statistics fetched successfully.",
        data: statistics,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ScreenshotController();
