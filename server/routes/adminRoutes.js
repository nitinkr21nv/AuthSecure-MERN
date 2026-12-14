const express = require('express');
const { getUsers } = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

router.get('/users', protect, authorizeRoles('admin'), getUsers);

module.exports = router;
