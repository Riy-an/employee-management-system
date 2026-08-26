const prisma = require("../../config/prisma");

class SettingRepository {
  /**
   * Get Screenshot Setting
   */
  async getScreenshotSetting() {
    let setting = await prisma.systemSetting.findUnique({
      where: { id: "default" },
    });

    if (!setting) {
      setting = await prisma.systemSetting.create({
        data: {
          id: "default",
          screenshotIntervalMinutes: 10,
        },
      });
    }

    return setting;
  }

  /**
   * Update Screenshot Setting
   */
  async updateScreenshotSetting(screenshotIntervalMinutes) {
    return prisma.systemSetting.upsert({
      where: { id: "default" },
      update: { screenshotIntervalMinutes },
      create: {
        id: "default",
        screenshotIntervalMinutes,
      },
    });
  }
}

module.exports = new SettingRepository();
