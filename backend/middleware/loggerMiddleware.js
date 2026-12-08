// middleware/loggerMiddleware.js
// Task 3: Custom request logger — logs method, URL, and timestamp for every request

const logger = (req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.originalUrl}`);
  next(); // Pass control to the next middleware / route handler
};

module.exports = logger;
