const express = require('express');
const router = express.Router();
const courseController = require('../controllers/courseController');
const { protect } = require('../controllers/authController');

router.get('/', courseController.getAllCourses);
router.get('/instructor', protect, courseController.getInstructorCourses);
router.get('/analytics/:id', protect, courseController.getCourseAnalytics);
router.get('/interests', courseController.getInterests);
router.get('/:id', courseController.getCourse);
router.post('/', protect, courseController.createCourse);
router.put('/:id', protect, courseController.updateCourse);
router.delete('/:id', protect, courseController.deleteCourse);

module.exports = router;
