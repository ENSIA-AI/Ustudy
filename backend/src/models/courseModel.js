const pool = require('../config/db');

const Course = {};

Course.create = async (data) => {
    const { title, description, category, difficulty, duration, lessons, thumbnail, instructorName, instructorId } = data;
    const result = await pool.query(
        `INSERT INTO course (title, description, category, difficulty, duration, lessons, thumbnail, instructor, instructor_id, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW()) RETURNING *`,
        [title, description, category, difficulty, duration, lessons, thumbnail, instructorName, instructorId]
    );
    return result.rows[0];
};

Course.update = async (id, data) => {
    const { title, description, category, difficulty, duration, lessons, thumbnail } = data;
    const result = await pool.query(
        `UPDATE course SET title = COALESCE($1, title), description = COALESCE($2, description), category = COALESCE($3, category), difficulty = COALESCE($4, difficulty), duration = COALESCE($5, duration), lessons = COALESCE($6, lessons), thumbnail = COALESCE($7, thumbnail), updated_at = NOW() WHERE course_id = $8 RETURNING *`,
        [title, description, category, difficulty, duration, lessons, thumbnail, id]
    );
    return result.rows[0];
};

Course.getAll = async (filters = {}) => {
    let query = `
        SELECT c.*, CAST(COUNT(e.user_id) AS INTEGER) as students 
        FROM course c 
        LEFT JOIN enrollments e ON c.course_id = e.course_id
    `;
    const params = [];
    const clauses = [];

    if (filters.search) {
        clauses.push(`(LOWER(c.title) LIKE LOWER($${params.length + 1}) OR LOWER(c.description) LIKE LOWER($${params.length + 1}))`);
        params.push(`%${filters.search}%`);
    }
    if (filters.category && filters.category !== 'All') {
        clauses.push(`c.category = $${params.length + 1}`);
        params.push(filters.category);
    }
    if (filters.difficulty && filters.difficulty !== 'All') {
        clauses.push(`c.difficulty = $${params.length + 1}`);
        params.push(filters.difficulty);
    }

    if (filters.instructorId) {
        clauses.push(`c.instructor_id = $${params.length + 1}`);
        params.push(filters.instructorId);
    }
    if (filters.excludeUserId) {
        clauses.push(`c.course_id NOT IN (SELECT course_id FROM enrollments WHERE user_id = $${params.length + 1})`);
        params.push(filters.excludeUserId);
    }

    if (clauses.length > 0) query += ' WHERE ' + clauses.join(' AND ');

    query += ' GROUP BY c.course_id ORDER BY c.created_at DESC';

    const result = await pool.query(query, params);
    return result.rows;
};

Course.getById = async (id) => {
    const result = await pool.query('SELECT * FROM course WHERE course_id = $1', [id]);
    return result.rows[0];
};

Course.delete = async (id) => {
    await pool.query('DELETE FROM enrollments WHERE course_id = $1', [id]);
    const result = await pool.query('DELETE FROM course WHERE course_id = $1 RETURNING *', [id]);
    return result.rows.length > 0;
};

Course.enroll = async (userId, courseId) => {
    const existing = await pool.query('SELECT * FROM enrollments WHERE user_id = $1 AND course_id = $2', [userId, courseId]);
    if (existing.rows.length > 0) {
        return { message: 'Already enrolled', enrollment: existing.rows[0] };
    }
    const result = await pool.query(
        `INSERT INTO enrollments (user_id, course_id, created_at) VALUES ($1, $2, NOW()) RETURNING *`,
        [userId, courseId]
    );
    return result.rows[0];
};

Course.unenroll = async (userId, courseId) => {
    await pool.query('DELETE FROM enrollments WHERE user_id = $1 AND course_id = $2', [userId, courseId]);
    return true;
};

Course.getEnrolledByUser = async (userId) => {
    const result = await pool.query(
        `SELECT c.*, e.created_at as enrollment_date FROM course c JOIN enrollments e ON c.course_id = e.course_id WHERE e.user_id = $1 ORDER BY e.created_at DESC`,
        [userId]
    );
    return result.rows;
};

module.exports = Course;
