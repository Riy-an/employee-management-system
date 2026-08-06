const calculateNetSalary = ({
  basicSalary,
  allowance = 0,
  bonus = 0,
  deduction = 0,
  tax = 0,
}) => {
  return (
    Number(basicSalary) +
    Number(allowance) +
    Number(bonus) -
    Number(deduction) -
    Number(tax)
  );
};

module.exports = calculateNetSalary;