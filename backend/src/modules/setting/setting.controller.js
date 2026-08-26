const settingService = require("./setting.service");

class SettingController {
  /**
   * Get Screenshot Setting
   * GET /settings/screenshot
   */
  async getScreenshotSetting(req, res, next) {
    try {
      const setting = await settingService.getScreenshotSetting();

      return res.status(200).json({
        success: true,
        message: "Screenshot setting fetched successfully.",
        data: setting,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update Screenshot Setting
   * PUT /settings/screenshot
   */
  async updateScreenshotSetting(req, res, next) {
    try {
      const { screenshotIntervalMinutes } = req.body;

      const setting = await settingService.updateScreenshotSetting(
        screenshotIntervalMinutes
      );

      return res.status(200).json({
        success: true,
        message: "Screenshot interval updated successfully.",
        data: setting,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new SettingController();
