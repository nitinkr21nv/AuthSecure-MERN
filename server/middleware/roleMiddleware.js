/**
 * Role-based authorization middleware (RBAC).
 * Must be placed after `protect` middleware so `req.user` is populated.
 */
function authorizeRoles(...allowedRoles) {
  return function roleGuard(req, res, next) {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
        code: 'UNAUTHENTICATED',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You do not have permission to perform this action.',
        code: 'FORBIDDEN',
      });
    }

    return next();
  };
}

module.exports = {
  authorizeRoles,
};
