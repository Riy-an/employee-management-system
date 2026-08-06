require("dotenv").config();

const app = require("./app");

const PORT = process.env.PORT || 5000;

/*
|--------------------------------------------------------------------------
| Start Server
|--------------------------------------------------------------------------
*/

const server = app.listen(PORT, () => {
  console.log("==================================");
  console.log(`🚀 Server is running on port ${PORT}`);
  console.log(`🌐 http://localhost:${PORT}`);
  console.log("==================================");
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