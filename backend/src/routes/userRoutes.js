const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authController = require('../controllers/authController');

router.get('/profile', authController.protect, userController.getProfile);
router.put('/profile', authController.protect, userController.updateProfile);

module.exports = router;
