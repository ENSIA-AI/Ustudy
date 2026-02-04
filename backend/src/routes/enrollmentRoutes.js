const express = require('express');
const router = express.Router();
const courseController = require('../controllers/courseController');
const { protect } = require('../controllers/authController');

router.post('/', protect, courseController.enroll);
router.delete('/', protect, courseController.unenroll);
router.get('/:userId', protect, courseController.getMyEnrollments);

module.exports = router;
