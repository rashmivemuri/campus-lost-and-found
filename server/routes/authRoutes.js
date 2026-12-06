const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { validate, validateRegistration, validateLogin } = require('../middleware/validate');
const { asyncHandler } = require('../utils/asyncHandler');

router.post('/register', validate(validateRegistration), asyncHandler(authController.register));
router.post('/login', validate(validateLogin), asyncHandler(authController.login));
router.post('/logout', authController.logout);
router.get('/me', protect, asyncHandler(authController.me));

module.exports = router;
