const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const authRepository = require("./auth.repository");
const generateUsername = require("../../utils/generateUsername");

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
      employee: user.employee
        ? authRepository.buildEmployeeResponse(user.employee)
        : null,
    },
  };
};

const register = async (registrationData) => {
  // 1. Check if email already exists
  const existingUser = await authRepository.findUserByEmail(registrationData.email);
  if (existingUser) {
    throw new Error("An account with this email already exists.");
  }

  // 2. Check department validity
  const department = await authRepository.findDepartmentById(registrationData.departmentId);
  if (!department) {
    throw new Error("Invalid department selected.");
  }

  // 3. Check designation validity
  const designation = await authRepository.findDesignationById(registrationData.designationId);
  if (!designation) {
    throw new Error("Invalid designation selected.");
  }

  // 4. Retrieve EMPLOYEE role
  const employeeRole = await authRepository.getEmployeeRole();
  if (!employeeRole) {
    throw new Error("EMPLOYEE role not found.");
  }

  // 5. Generate employee code automatically
  const lastEmployee = await authRepository.getLastEmployee();
  const lastNumber = lastEmployee
    ? Number.parseInt(lastEmployee.employeeCode.replace(/\D/g, ""), 10) || 0
    : 0;
  const employeeCode = `EMP${String(lastNumber + 1).padStart(4, "0")}`;

  // 6. Generate username & hash password
  const username = generateUsername(
    registrationData.firstName,
    registrationData.lastName
  );
  const passwordHash = await bcrypt.hash(registrationData.password, 10);

  // 7. Register employee & user atomically (roleId enforced as EMPLOYEE)
  const employee = await authRepository.registerEmployee({
    email: registrationData.email,
    username,
    passwordHash,
    roleId: employeeRole.id,
    employeeCode,
    firstName: registrationData.firstName,
    lastName: registrationData.lastName,
    phone: registrationData.phone,
    gender: registrationData.gender,
    joiningDate: registrationData.joiningDate,
    salary: registrationData.salary || 0,
    departmentId: registrationData.departmentId,
    designationId: registrationData.designationId,
    profileImage: registrationData.profileImage || null,
  });

  return authRepository.buildEmployeeResponse(employee);
};

const getPublicDepartments = async () => {
  return await authRepository.getAllDepartments();
};

const getPublicDesignations = async () => {
  return await authRepository.getAllDesignations();
};

module.exports = {
  login,
  register,
  getPublicDepartments,
  getPublicDesignations,
};