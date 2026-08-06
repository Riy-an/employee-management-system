const generateEmployeeCode = (lastEmployeeId) => {
  const nextId = (lastEmployeeId || 0) + 1;

  return `EMP${String(nextId).padStart(4, "0")}`;
};

module.exports = generateEmployeeCode;