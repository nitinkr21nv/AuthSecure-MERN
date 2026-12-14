const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

/**
 * GET /api/admin/users
 * Admin-only endpoint returning safe user records without password hashes.
 */
const getUsers = asyncHandler(async (_req, res) => {
  const users = await User.find({}).select('-password').sort({ createdAt: -1 });
  const safeUsers = users.map((user) => user.toSafeObject());

  const adminCount = safeUsers.filter((u) => u.role === 'admin').length;
  const standardUserCount = safeUsers.length - adminCount;

  res.status(200).json({
    success: true,
    stats: {
      totalUsers: safeUsers.length,
      adminCount,
      standardUserCount,
    },
    users: safeUsers,
  });
});

module.exports = {
  getUsers,
};
