// modules/screenshot/index.js

const repository = require("./repository");
const service = require("./service");
const controller = require("./controller");
const validation = require("./validation");
const routes = require("./routes");

module.exports = {
  repository,
  service,
  controller,
  validation,
  routes,
};