const calculateWorkingHours = (
  checkIn,
  checkOut,
  breakIn = null,
  breakOut = null
) => {
  if (!checkIn || !checkOut) return 0;

  const start = new Date(checkIn);
  const end = new Date(checkOut);

  let total = (end - start) / (1000 * 60 * 60);

  if (breakIn && breakOut) {
    const breakStart = new Date(breakIn);
    const breakEnd = new Date(breakOut);

    total -= (breakEnd - breakStart) / (1000 * 60 * 60);
  }

  return Number(total.toFixed(2));
};

module.exports = calculateWorkingHours;