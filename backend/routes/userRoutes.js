const express = require('express');
const auth = require('../middleware/auth');
const { getProfile, updateProfile, changePassword, getAllUsers } = require('../controllers/userController');

const router = express.Router();

router.get('/me', auth(), getProfile);
router.put('/me', auth(), updateProfile);
router.put('/me/password', auth(), changePassword);
router.get('/admin/users', auth('admin'), getAllUsers);

module.exports = router;