const asyncHandler = require('../utils/asyncHandler');

/**
 * GET /api/dashboard
 * Protected route returning authenticated user profile and session metadata.
 */
const getDashboard = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    authenticationStatus: 'Authenticated',
    user: req.user.toSafeObject(),
    session: {
      method: 'HttpOnly JWT Cookie',
      issuedAt: req.auth?.iat || null,
      expiresAt: req.auth?.exp || null,
    },
  });
});

module.exports = {
  getDashboard,
};
