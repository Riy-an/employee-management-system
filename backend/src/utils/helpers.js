const capitalize = (text) => {
  if (!text) return "";

  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
};

const fullName = (firstName, lastName) => {
  return `${firstName} ${lastName}`;
};

module.exports = {
  capitalize,
  fullName,
};