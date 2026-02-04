require('dotenv').config();
const pool = require('./src/config/db');

async function seed() {
    try {
        console.log('--- Starting Seed Script ---');
        console.log('Connecting to DB...');

        // 1. Get or Create User
        let userId;
        let userName = 'Seed Instructor';

        // Check if any user exists
        const usersRes = await pool.query('SELECT id, fullname FROM users LIMIT 1');
        if (usersRes.rows.length > 0) {
            const u = usersRes.rows[0];
            userId = u.id;
            userName = u.fullname;
            console.log(`Found existing user: ID=${userId} (${typeof userId}), Name=${userName}`);
        } else {
            console.log('No users found. Creating dummy user...');
            // Note: Assuming users table structure from schema.sql
            const newUser = await pool.query(`
        INSERT INTO users (name, fullname, email, password, "USER_TYPE")
        VALUES ('seeduser', 'Seed User', 'seed@example.com', 'scrypt_hash', 'instructor')
        RETURNING id, fullname
      `);
            userId = newUser.rows[0].id;
            userName = newUser.rows[0].fullname;
            console.log(`Created new user: ID=${userId}, Name=${userName}`);
        }

        // 2. Insert Course
        console.log('\n--- Inserting Course ---');
        // We try to insert WITHOUT providing course_id, assuming DB has a default generation (Serial or UUID default)
        // If this fails, we will know the schema requirements.
        const courseData = {
            title: "Introduction to Seed Scripts",
            description: "A course about testing databases safely.",
            category: "DevOps",
            difficulty: "Beginner",
            duration: "1 hour",
            lessons: 1,
            price: 0,
            thumbnail: "https://via.placeholder.com/300",
            instructor: userName,
            instructor_id: userId
        };

        const courseQuery = `
      INSERT INTO course (
        title, description, category, difficulty, duration, 
        lessons, price, thumbnail, instructor, instructor_id,
        created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW(), NOW())
      RETURNING *
    `;

        const courseRes = await pool.query(courseQuery, [
            courseData.title, courseData.description, courseData.category,
            courseData.difficulty, courseData.duration, courseData.lessons,
            courseData.price, courseData.thumbnail, courseData.instructor,
            courseData.instructor_id
        ]);

        const course = courseRes.rows[0];
        const courseId = course.course_id || course.id; // Handle whatever the column name is
        console.log(`Course inserted successfully!`);
        console.log(`Course ID: ${courseId} (${typeof courseId})`);
        console.log('Course Row:', course);

        // 3. Insert Enrollment
        console.log('\n--- Inserting Enrollment ---');
        const enrollmentQuery = `
      INSERT INTO enrollments (user_id, course_id, created_at)
      VALUES ($1, $2, NOW())
      RETURNING *
    `;
        const enrollRes = await pool.query(enrollmentQuery, [userId, courseId]);
        console.log(`Enrollment success! Enrollment ID: ${enrollRes.rows[0].enrollment_id || enrollRes.rows[0].id}`);

        console.log('\n--- VERIFICATION SUCCESSFUL ---');
        console.log('The backend logic maps correctly to the existing tables.');

    } catch (err) {
        console.error('\n!!! ERROR DURING SEEDING !!!');
        console.error(err.message);
        if (err.detail) console.error('Detail:', err.detail);
        if (err.hint) console.error('Hint:', err.hint);

        console.error('\n--- DIAGNOSIS ---');
        if (err.message.includes('relation "course" does not exist')) {
            console.error('CRITICAL: The "course" table does not exist in the database.');
        } else if (err.message.includes('column "instructor_id" of relation "course" does not exist')) {
            console.error('CRITICAL: The "course" table exists but is missing columns.');
        } else if (err.code === '23503') { // Foreign key violation
            console.error('CRITICAL: Foreign key violation. Mismatch between User ID types?');
        }
    } finally {
        await pool.end();
    }
}

seed();
