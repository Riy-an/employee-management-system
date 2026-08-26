require("dotenv").config();

const app = require("./app");

const PORT = process.env.PORT || 5000;

/*
|--------------------------------------------------------------------------
| Start Server
|--------------------------------------------------------------------------
*/

const screenshotService = require("./modules/screenshot/screenshot.service");

const server = app.listen(PORT, () => {
  console.log("==================================");
  console.log(`🚀 Server is running on port ${PORT}`);
  console.log(`🌐 http://localhost:${PORT}`);
  console.log("==================================");

  // Run 7-Day Screenshot Cleanup on server startup
  screenshotService.cleanupOldScreenshots().catch((err) => {
    console.error("Initial 7-day screenshot cleanup error:", err);
  });

  // Schedule daily cleanup every 24 hours
  setInterval(() => {
    screenshotService.cleanupOldScreenshots().catch((err) => {
      console.error("Daily 7-day screenshot cleanup error:", err);
    });
  }, 24 * 60 * 60 * 1000);
});

/*
|--------------------------------------------------------------------------
| Handle Unhandled Promise Rejections
|--------------------------------------------------------------------------
*/

process.on("unhandledRejection", (error) => {
  console.error("Unhandled Rejection:", error.message);

  server.close(() => {
    process.exit(1);
  });
});

/*
|--------------------------------------------------------------------------
| Handle Uncaught Exceptions
|--------------------------------------------------------------------------
*/

process.on("uncaughtException", (error) => {
  console.error("Uncaught Exception:", error.message);

  process.exit(1);
});