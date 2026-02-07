const express = require('express');
const router = express.Router();
const courseController = require('../controllers/courseController');
const { protect } = require('../controllers/authController');

router.use(protect);

router.get('/catalogue', courseController.getCatalogue);
router.get('/my-courses', courseController.getMyCourses);
router.get('/instructor', courseController.getInstructorCourses);

router.post('/enroll', courseController.enroll);
router.delete('/enroll/:courseId', courseController.unenroll);

router.post('/', courseController.createCourse);
router.put('/:courseId', courseController.updateCourse);
router.delete('/:courseId', courseController.deleteCourse);

module.exports = router;
