require('dotenv').config();
const pool = require('./src/config/db');
const Course = require('./src/models/courseModel');

async function runTest() {
    console.log('--- STARTING COURSE FEATURE TEST ---');
    let teacherId, studentId, courseId;

    try {
        // 1. Setup Users
        console.log('1. Setting up users...');
        const rand = Math.floor(Math.random() * 10000);
        const teacherEmail = `teacher${rand}@test.com`;
        const studentEmail = `student${rand}@test.com`;

        const tRes = await pool.query("INSERT INTO users (name, fullname, email, password, \"USER_TYPE\") VALUES ($1, $2, $3, 'hash', 'instructor') RETURNING id", ['teacher' + rand, 'Test Teacher', teacherEmail]);
        teacherId = tRes.rows[0].id;
        const sRes = await pool.query("INSERT INTO users (name, fullname, email, password, \"USER_TYPE\") VALUES ($1, $2, $3, 'hash', 'student') RETURNING id", ['student' + rand, 'Test Student', studentEmail]);
        studentId = sRes.rows[0].id;
        console.log(`   Teacher ID: ${teacherId}, Student ID: ${studentId}`);

        // 2. Teacher Creates Course
        console.log('2. Testing Create Course...');
        const newCourse = await Course.create({
            title: 'Test Course 101',
            description: 'Testing CRUD',
            category: 'DevOps',
            difficulty: 'Beginner',
            duration: '1h',
            lessons: 10,
            price: 0,
            thumbnail: 'url',
            instructorName: 'Test Teacher',
            instructorId: teacherId
        });
        courseId = newCourse.course_id || newCourse.id;
        console.log(`   Course Created: ID ${courseId}, Status: ${newCourse.status}`);

        // 3. Update Course
        console.log('3. Testing Update Course...');
        const updated = await Course.update(courseId, {
            title: 'Test Course 102',
            price: 10
        });
        if (updated.title === 'Test Course 102') console.log('   Update Successful');
        else throw new Error('Update failed');

        // 4. Get All Courses
        console.log('4. Testing Get All...');
        const all = await Course.getAll();
        const found = all.find(c => (c.course_id || c.id) === courseId);
        if (found) console.log('   Course found in full list');
        else throw new Error('Course not found in list');

        // 5. Student Enrolls
        console.log('5. Testing Enrollment...');
        await Course.enroll(studentId, courseId);
        console.log('   Enrolled successfully');

        // 6. Get User Enrollments
        console.log('6. Testing Get Enrollments...');
        const enrollments = await Course.getEnrolledByUser(studentId);
        if (enrollments.length > 0 && (enrollments[0].course_id || enrollments[0].id) === courseId) {
            console.log('   Enrollment found for student');
        } else {
            throw new Error('Enrollment lookup failed');
        }

        // 7. Unenroll
        console.log('7. Testing Unenrollment...');
        await Course.unenroll(studentId, courseId);
        const afterUnenroll = await Course.getEnrolledByUser(studentId);
        if (afterUnenroll.length === 0) console.log('   Unenrollment successful');
        else throw new Error('Unenrollment failed');

        // 8. Delete Course
        console.log('8. Testing Delete Course...');
        const deleted = await Course.delete(courseId);
        if (deleted) console.log('   Delete successful');
        else throw new Error('Delete failed');

        console.log('--- TEST PASSED: ALL FLOWS WORKING ---');

    } catch (err) {
        console.error('!!! TEST FAILED !!!', err);
    } finally {
        console.log('Cleaning up test users...');
        if (teacherId) await pool.query('DELETE FROM users WHERE id = $1', [teacherId]);
        if (studentId) await pool.query('DELETE FROM users WHERE id = $1', [studentId]);
        await pool.end();
    }
}

runTest();
