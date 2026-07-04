const requestLogger = (req, res, next) => {
  console.log(`[REQUEST] ${req.method} ${req.originalUrl}`);
  next();
};

module.exports = { requestLogger };
