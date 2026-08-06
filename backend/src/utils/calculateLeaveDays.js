const calculateLeaveDays = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);

  const difference =
    Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

  return difference;
};

module.exports = calculateLeaveDays;