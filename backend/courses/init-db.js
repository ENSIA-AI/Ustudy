const pool = require('./db');

const initDb = async () => {
    try {
        await pool.query('DROP TABLE IF EXISTS enrollments CASCADE');
        await pool.query('DROP TABLE IF EXISTS course CASCADE');
        await pool.query(`
            CREATE TABLE IF NOT EXISTS course (
                course_id SERIAL PRIMARY KEY,
                instructor_id TEXT NOT NULL,
                instructor TEXT NOT NULL,
                title TEXT NOT NULL,
                category TEXT NOT NULL,
                difficulty TEXT NOT NULL,
                price NUMERIC DEFAULT 0,
                lessons INTEGER,
                duration TEXT,
                thumbnail TEXT,
                description TEXT,
                content_url TEXT DEFAULT '',
                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW()
            );
        `);
        await pool.query(`
            CREATE TABLE IF NOT EXISTS enrollments (
                enrollment_id SERIAL PRIMARY KEY,
                user_id TEXT NOT NULL,
                course_id INTEGER REFERENCES course(course_id) ON DELETE CASCADE,
                created_at TIMESTAMP DEFAULT NOW(),
                UNIQUE(user_id, course_id)
            );
        `);
        process.exit(0);
    } catch (err) {
        process.exit(1);
    }
};

initDb();


