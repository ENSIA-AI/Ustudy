const pool = require('../config/db');

exports.getCatalogue = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const query = `
            SELECT c.*, u.name as instructor_name 
            FROM course c
            LEFT JOIN users u ON c.instructor_id::uuid = u.id
            WHERE c.course_id NOT IN (
                SELECT course_id FROM enrollments WHERE user_id = $1
            )
            ORDER BY c.created_at DESC
        `;
        const result = await pool.query(query, [String(userId)]);
        res.json(result.rows);
    } catch (err) {
        next(err);
    }
};

exports.getMyCourses = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const query = `
            SELECT c.*, e.created_at as enrollment_date, u.name as instructor_name
            FROM course c
            JOIN enrollments e ON c.course_id = e.course_id
            LEFT JOIN users u ON c.instructor_id::uuid = u.id
            WHERE e.user_id = $1
            ORDER BY e.created_at DESC
        `;
        const result = await pool.query(query, [String(userId)]);
        res.json(result.rows);
    } catch (err) {
        next(err);
    }
};

exports.getInstructorCourses = async (req, res, next) => {
    try {
        const userId = req.user.id;


        const query = `
            SELECT c.*, CAST(COUNT(e.user_id) AS INTEGER) as student_count
            FROM course c
            LEFT JOIN enrollments e ON c.course_id = e.course_id
            WHERE c.instructor_id = $1
            GROUP BY c.course_id
            ORDER BY c.created_at DESC
        `;
        const result = await pool.query(query, [String(userId)]);
        res.json(result.rows);
    } catch (err) {
        next(err);
    }
};

exports.enroll = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { courseId } = req.body;

        if (!courseId) return res.status(400).json({ error: 'Course ID required' });

        const check = await pool.query(
            'SELECT * FROM enrollments WHERE user_id = $1 AND course_id = $2',
            [userId, courseId]
        );
        if (check.rows.length > 0) {
            return res.status(409).json({ error: 'Already enrolled' });
        }

        await pool.query(
            'INSERT INTO enrollments (user_id, course_id, created_at) VALUES ($1, $2, NOW())',
            [userId, courseId]
        );

        res.status(201).json({ message: 'Enrolled successfully' });
    } catch (err) {
        next(err);
    }
};

exports.unenroll = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { courseId } = req.params;

        await pool.query(
            'DELETE FROM enrollments WHERE user_id = $1 AND course_id = $2',
            [userId, courseId]
        );

        res.json({ message: 'Unenrolled successfully' });
    } catch (err) {
        next(err);
    }
};

exports.createCourse = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { title, description, category, difficulty, duration, lessons, thumbnail, content_url } = req.body;

        if (!title || !description) return res.status(400).json({ error: 'Title/Description required' });

        // Fetch user details to get the correct name
        const userResult = await pool.query('SELECT name, fullname FROM users WHERE id = $1', [userId]);
        const user = userResult.rows[0];
        const instructorName = user ? (user.name || user.fullname || 'Instructor') : 'Instructor';

        const query = `
            INSERT INTO course (
                instructor_id, instructor, title, description, category, difficulty, 
                duration, lessons, thumbnail, content_url, created_at, updated_at, price
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW(), NOW(), 0)
            RETURNING *
        `;
        const values = [
            String(userId), instructorName, title, description, category || 'General',
            difficulty || 'Beginner', duration || '0h', parseInt(lessons) || 0,
            thumbnail || '', content_url || ''
        ];

        const result = await pool.query(query, values);
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error('Create Course Error:', err);
        next(err);
    }
};

exports.updateCourse = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { courseId } = req.params;
        const { title, description, category, difficulty, duration, lessons, thumbnail, content_url } = req.body;

        const courseCheck = await pool.query('SELECT * FROM course WHERE course_id = $1', [courseId]);
        if (courseCheck.rows.length === 0) return res.status(404).json({ error: 'Not found' });

        if (courseCheck.rows[0].instructor_id !== String(userId)) {
            return res.status(403).json({ error: 'Unauthorized update' });
        }

        const query = `
            UPDATE course 
            SET title = $1, description = $2, category = $3, difficulty = $4, 
                duration = $5, lessons = $6, thumbnail = $7, content_url = $8, updated_at = NOW()
            WHERE course_id = $9
            RETURNING *
        `;
        const values = [
            title, description, category, difficulty,
            duration, lessons || 0, thumbnail, content_url, courseId
        ];

        const result = await pool.query(query, values);
        res.json(result.rows[0]);
    } catch (err) {
        next(err);
    }
};

exports.deleteCourse = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { courseId } = req.params;

        const courseCheck = await pool.query('SELECT * FROM course WHERE course_id = $1', [courseId]);
        if (courseCheck.rows.length === 0) return res.status(404).json({ error: 'Not found' });

        if (courseCheck.rows[0].instructor_id !== String(userId)) {
            return res.status(403).json({ error: 'Unauthorized delete' });
        }

        await pool.query('DELETE FROM enrollments WHERE course_id = $1', [courseId]);

        await pool.query('DELETE FROM course WHERE course_id = $1', [courseId]);

        res.json({ message: 'Deleted successfully' });
    } catch (err) {
        next(err);
    }
};
