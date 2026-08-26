const settingRepository = require("./setting.repository");

const ALLOWED_INTERVALS = [1, 2, 5, 10, 15, 30, 60];

class SettingService {
  /**
   * Get Screenshot Setting
   */
  async getScreenshotSetting() {
    return settingRepository.getScreenshotSetting();
  }

  /**
   * Update Screenshot Setting
   */
  async updateScreenshotSetting(screenshotIntervalMinutes) {
    const minutes = Number(screenshotIntervalMinutes);

    if (!minutes || !ALLOWED_INTERVALS.includes(minutes)) {
      throw new Error(
        `Invalid screenshot interval. Allowed values are: ${ALLOWED_INTERVALS.join(
          ", "
        )} minutes.`
      );
    }

    return settingRepository.updateScreenshotSetting(minutes);
  }
}

module.exports = new SettingService();
