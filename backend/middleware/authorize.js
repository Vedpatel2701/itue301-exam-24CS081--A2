// middleware/authorize.js
// Task 3: Role-based authorization middleware — returns 403 if req.user.role is not allowed

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden — insufficient permissions',
      });
    }
    next();
  };
};

module.exports = authorize;
