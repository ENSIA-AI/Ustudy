const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/refresh-token', authController.refreshToken);
router.post('/logout', authController.protect, authController.logout);
router.post('/logout-all', authController.protect, authController.logoutAll);
router.post('/update-avatar', authController.protect, authController.updateAvatar);

module.exports = router;
