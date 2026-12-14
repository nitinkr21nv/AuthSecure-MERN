const User = require('../models/User');
const { AUTH_COOKIE_NAME, verifyAuthToken } = require('../utils/jwt');

/**
 * Verifies the JWT stored in the HttpOnly cookie, checks expiration,
 * loads the fresh user record from MongoDB, and attaches req.user.
 */
async function protect(req, res, next) {
  try {
    const token = req.cookies?.[AUTH_COOKIE_NAME];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please log in.',
        code: 'NO_TOKEN',
      });
    }

    let decoded;
    try {
      decoded = verifyAuthToken(token);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          message: 'Your session has expired. Please log in again.',
          code: 'TOKEN_EXPIRED',
        });
      }
      return res.status(401).json({
        success: false,
        message: 'Invalid authentication token.',
        code: 'INVALID_TOKEN',
      });
    }

    const user = await User.findById(decoded.sub).select('-password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Account associated with this session no longer exists.',
        code: 'USER_NOT_FOUND',
      });
    }

    req.user = user;
    req.auth = {
      iat: decoded.iat ? new Date(decoded.iat * 1000).toISOString() : null,
      exp: decoded.exp ? new Date(decoded.exp * 1000).toISOString() : null,
    };

    return next();
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  protect,
};
