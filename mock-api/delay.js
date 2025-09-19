// mock-api/delay.js
module.exports = (req, res, next) => {
  // retrasa todas las respuestas 250ms
  setTimeout(next, 250);
};