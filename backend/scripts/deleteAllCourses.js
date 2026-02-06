require('dotenv').config();
const pool = require('../src/config/db');

async function deleteAllCoursesAndEnrollments() {
    try {
        await pool.query('DELETE FROM enrollments');
        await pool.query('DELETE FROM course');
        console.log('All courses and enrollments deleted.');
    } catch (err) {
        console.error('Error deleting courses/enrollments:', err);
    } finally {
        await pool.end();
    }
}

deleteAllCoursesAndEnrollments();
