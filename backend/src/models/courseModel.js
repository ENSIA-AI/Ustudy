const pool = require('../config/db');

const Course = {};

Course.create = async (data) => {
    const { title, description, category, difficulty, duration, lessons, price, thumbnail, instructorName, instructorId, driveLink } = data;
    const result = await pool.query(
        `INSERT INTO course (title, description, category, difficulty, duration, lessons, price, thumbnail, instructor, instructor_id, drive_link, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, NOW(), NOW()) RETURNING *`,
        [title, description, category, difficulty, duration, lessons, price || 0, thumbnail, instructorName, instructorId, driveLink || null]
    );
    return { ...result.rows[0], driveLink: result.rows[0].drive_link, status: 'Published' };
};

Course.getAll = async (filters = {}) => {
    let query = 'SELECT * FROM course';
    const params = [];
    const clauses = [];

    if (filters.search) {
        clauses.push(`(LOWER(title) LIKE LOWER($${params.length + 1}) OR LOWER(description) LIKE LOWER($${params.length + 1}))`);
        params.push(`%${filters.search}%`);
    }
    if (filters.category && filters.category !== 'All') {
        clauses.push(`category = $${params.length + 1}`);
        params.push(filters.category);
    }
    if (filters.difficulty && filters.difficulty !== 'All') {
        clauses.push(`difficulty = $${params.length + 1}`);
        params.push(filters.difficulty);
    }
    if (filters.level && filters.level !== 'All') {
        clauses.push(`difficulty = $${params.length + 1}`);
        params.push(filters.level);
    }

    if (clauses.length > 0) query += ' WHERE ' + clauses.join(' AND ');

    if (filters.sort === 'popular') {
        query += ' ORDER BY students DESC';
    } else if (filters.sort === 'new') {
        query += ' ORDER BY created_at DESC';
    } else {
        query += ' ORDER BY created_at DESC';
    }

    const result = await pool.query(query, params);
    return result.rows.map(row => ({ ...row, driveLink: row.drive_link, status: 'Published' }));
};

Course.getById = async (id) => {
    const result = await pool.query('SELECT * FROM course WHERE course_id = $1', [id]);
    return result.rows.length ? { ...result.rows[0], driveLink: result.rows[0].drive_link, status: 'Published' } : null;
};

Course.update = async (id, data) => {
    const { title, description, category, difficulty, duration, lessons, price, thumbnail, driveLink } = data;
    const result = await pool.query(
        `UPDATE course SET title = COALESCE($1, title), description = COALESCE($2, description), category = COALESCE($3, category), difficulty = COALESCE($4, difficulty), duration = COALESCE($5, duration), lessons = COALESCE($6, lessons), price = COALESCE($7, price), thumbnail = COALESCE($8, thumbnail), drive_link = COALESCE($9, drive_link), updated_at = NOW() WHERE course_id = $10 RETURNING *`,
        [title, description, category, difficulty, duration, lessons, price, thumbnail, driveLink, id]
    );
    return result.rows.length ? { ...result.rows[0], driveLink: result.rows[0].drive_link, status: 'Published' } : null;
};

Course.delete = async (id) => {
    const result = await pool.query('DELETE FROM course WHERE course_id = $1 RETURNING *', [id]);
    return result.rows.length > 0;
};

Course.enroll = async (userId, courseId) => {
    const existing = await pool.query('SELECT * FROM enrollments WHERE user_id = $1 AND course_id = $2', [userId, courseId]);
    if (existing.rows.length > 0) return existing.rows[0];

    await pool.query('BEGIN');
    const result = await pool.query('INSERT INTO enrollments (user_id, course_id, created_at) VALUES ($1, $2, NOW()) RETURNING *', [userId, courseId]);
    await pool.query('UPDATE course SET students = students + 1 WHERE course_id = $1', [courseId]);
    await pool.query('COMMIT');

    return result.rows[0];
};

Course.unenroll = async (userId, courseId) => {
    await pool.query('BEGIN');
    const result = await pool.query('DELETE FROM enrollments WHERE user_id = $1 AND course_id = $2 RETURNING *', [userId, courseId]);
    if (result.rowCount > 0) {
        await pool.query('UPDATE course SET students = GREATEST(students - 1, 0) WHERE course_id = $1', [courseId]);
    }
    await pool.query('COMMIT');
    return true;
};

Course.getEnrolledByUser = async (userId) => {
    const result = await pool.query(
        `SELECT c.*, e.created_at as enrollment_date, e.progress FROM course c JOIN enrollments e ON c.course_id = e.course_id WHERE e.user_id = $1 ORDER BY e.created_at DESC`,
        [userId]
    );
    return result.rows.map(row => ({ ...row, driveLink: row.drive_link, status: 'Published' }));
};

Course.getByInstructor = async (instructorId) => {
    const result = await pool.query('SELECT * FROM course WHERE instructor_id = $1 ORDER BY created_at DESC', [instructorId]);
    return result.rows.map(row => ({ ...row, driveLink: row.drive_link, status: 'Published' }));
};

Course.getAnalytics = async (courseId) => {
    const courseRes = await pool.query('SELECT title, students, rating, lessons, duration, updated_at FROM course WHERE course_id = $1', [courseId]);
    return courseRes.rows[0];
};

Course.getInterests = async () => {
    const result = await pool.query('SELECT i.interest_name, c.category_name FROM interest i JOIN category c ON i.category_id = c.category_id');
    return result.rows;
};

module.exports = Course;
