const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const authRepository = require("./auth.repository");

const login = async (email, password) => {
  // Find user
  const user = await authRepository.findUserByEmail(email);

  if (!user) {
    throw new Error("Invalid email or password.");
  }

  // Compare password
 const isPasswordMatched = await bcrypt.compare(
  password,
  user.passwordHash
);

  if (!isPasswordMatched) {
    throw new Error("Invalid email or password.");
  }

  // Generate JWT
  const token = jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role.name,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "1d",
    }
  );

  return {
    token,
    user: {
      id: user.id,
      email: user.email,
      role: user.role.name,
      employee: user.employee,
    },
  };
};

module.exports = {
  login,
};