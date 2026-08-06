const jwt = require("jsonwebtoken");

const authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Access token is required.",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = decoded;

    next();
  } catch (error) {
    let message = "Invalid or expired token.";

    if (error.name === "TokenExpiredError") {
      message = "Token has expired.";
    }

    if (error.name === "JsonWebTokenError") {
      message = "Invalid token.";
    }

    return res.status(401).json({
      success: false,
      message,
    });
  }
};

module.exports = authenticate;