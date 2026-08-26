const activityService = require("../modules/activity/activity.service");

const logActivity = async ({ userId, action, module, description, ipAddress, userAgent }) => {
  if (!userId) return;
  try {
    await activityService.createActivity({
      userId,
      action: action || "OTHER",
      module: module || "SYSTEM",
      description: description || "",
      ipAddress: ipAddress || null,
      userAgent: userAgent || null,
    });
  } catch (err) {
    console.error("Failed to log activity:", err);
  }
};

const logAudit = async ({ userId, tableName, recordId, action, oldValues, newValues, ipAddress }) => {
  try {
    await activityService.createAudit({
      userId: userId || null,
      tableName: tableName || "Unknown",
      recordId: String(recordId || "N/A"),
      action: action || "OTHER",
      oldValues: oldValues || null,
      newValues: newValues || null,
      ipAddress: ipAddress || null,
    });
  } catch (err) {
    console.error("Failed to log audit:", err);
  }
};

module.exports = {
  logActivity,
  logAudit,
};
