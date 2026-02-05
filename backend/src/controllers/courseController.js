const Course = require('../models/courseModel');

exports.getAllCourses = async (req, res, next) => {
    try {
        const filters = {
            search: req.query.search,
            category: req.query.category,
            difficulty: req.query.difficulty,
            level: req.query.level,
            sort: req.query.sort
        };
        const courses = await Course.getAll(filters);
        res.json(courses);
    } catch (err) {
        next(err);
    }
};

exports.getCourse = async (req, res, next) => {
    try {
        const course = await Course.getById(req.params.id);
        if (!course) return res.status(404).json({ error: 'Course not found' });
        res.json(course);
    } catch (err) {
        next(err);
    }
};

exports.createCourse = async (req, res, next) => {
    try {
        const { title, description } = req.body;
        if (!title || !description) return res.status(400).json({ error: 'Title and description are required' });

        const courseData = {
            ...req.body,
            instructorId: req.user.id,
            instructorName: req.user.fullname || req.user.name
        };
        const newCourse = await Course.create(courseData);
        res.status(201).json(newCourse);
    } catch (err) {
        next(err);
    }
};

exports.updateCourse = async (req, res, next) => {
    try {
        const { id } = req.params;
        const existing = await Course.getById(id);
        if (!existing) return res.status(404).json({ error: 'Course not found' });
        if (existing.instructor_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });

        const updated = await Course.update(id, req.body);
        res.json(updated);
    } catch (err) {
        next(err);
    }
};

exports.deleteCourse = async (req, res, next) => {
    try {
        const { id } = req.params;
        const existing = await Course.getById(id);
        if (!existing) return res.status(404).json({ error: 'Course not found' });
        if (existing.instructor_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });

        await Course.delete(id);
        res.json({ message: 'Course deleted successfully' });
    } catch (err) {
        next(err);
    }
};

exports.enroll = async (req, res, next) => {
    try {
        const { course_id } = req.body;
        if (!course_id) return res.status(400).json({ error: 'Course ID is required' });
        const result = await Course.enroll(req.user.id, course_id);
        res.status(201).json(result);
    } catch (err) {
        next(err);
    }
};

exports.unenroll = async (req, res, next) => {
    try {
        const { course_id } = req.body;
        if (!course_id) return res.status(400).json({ error: 'Course ID is required' });
        await Course.unenroll(req.user.id, course_id);
        res.json({ message: 'Unenrolled successfully' });
    } catch (err) {
        next(err);
    }
};

exports.getMyEnrollments = async (req, res, next) => {
    try {
        const userId = req.params.userId;
        if (userId !== req.user.id.toString()) return res.status(403).json({ error: 'Unauthorized' });
        const courses = await Course.getEnrolledByUser(userId);
        res.json(courses);
    } catch (err) {
        next(err);
    }
};

exports.getInstructorCourses = async (req, res, next) => {
    try {
        const courses = await Course.getByInstructor(req.user.id);
        res.json(courses);
    } catch (err) {
        next(err);
    }
};

exports.getCourseAnalytics = async (req, res, next) => {
    try {
        const { id } = req.params;
        const stats = await Course.getAnalytics(id);
        res.json(stats);
    } catch (err) {
        next(err);
    }
};

exports.getInterests = async (req, res, next) => {
    try {
        const interests = await Course.getInterests();
        res.json(interests);
    } catch (err) {
        next(err);
    }
};
