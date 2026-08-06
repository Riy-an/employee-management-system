const generateUsername = (firstName, lastName) => {
  const random = Math.floor(1000 + Math.random() * 9000);

  return `${firstName.toLowerCase()}${lastName.toLowerCase()}${random}`;
};

module.exports = generateUsername;