const { validationResult } = require("express-validator");

const validate = (schemaOrRequest, locationOrResponse, next) => {
  if (
    schemaOrRequest &&
    typeof schemaOrRequest.validate === "function"
  ) {
    const schema = schemaOrRequest;
    const location =
      typeof locationOrResponse === "string" ? locationOrResponse : "body";

    return (req, res, middlewareNext) => {
      const { error, value } = schema.validate(req[location], {
        abortEarly: false,
      });

      if (error) {
        return res.status(400).json({
          success: false,
          message: "Validation failed.",
          errors: error.details,
        });
      }

      req[location] = value;
      return middlewareNext();
    };
  }

  const req = schemaOrRequest;
  const res = locationOrResponse;

  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed.",
      errors: errors.array(),
    });
  }

  next();
};

module.exports = validate;
