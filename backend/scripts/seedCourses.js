const { Pool } = require('pg');
const path = require('path');
const dotenv = require('dotenv');

// 1. Explicitly load .env
const envPath = path.resolve(__dirname, '../.env');
console.log(`Loading .env from: ${envPath}`);
const result = dotenv.config({ path: envPath });

if (result.error) {
    console.error("Failed to load .env:", result.error);
    // Continue nicely, maybe env vars are set in shell
}

// 2. Define Pool directly to avoid module issues
const pool = new Pool({
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false
});

const sampleCourses = [
    {
        title: "Advanced React Patterns",
        description: "Master React.",
        category: "Web Development",
        difficulty: "Advanced",
        duration: "6 weeks",
        price: 49.99,
        lessons: 24,
        thumbnail: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?q=80&w=1000&auto=format&fit=crop",
        instructor_name: "Sarah Jen",
    },
    {
        title: "Python for Data Science",
        description: "Learn Python.",
        category: "Data Science",
        difficulty: "Beginner",
        duration: "10 weeks",
        price: 0,
        lessons: 45,
        thumbnail: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=1000&auto=format&fit=crop",
        instructor_name: "Mike Chen",
    },
    {
        title: "UI/UX Design Masterclass",
        description: "Design things.",
        category: "Design",
        difficulty: "Intermediate",
        duration: "8 weeks",
        price: 89.99,
        lessons: 32,
        thumbnail: "https://images.unsplash.com/photo-1586717791821-3f44a5638d4f?q=80&w=1000&auto=format&fit=crop",
        instructor_name: "Jessica Lee",
    },
    {
        title: "Product Management Essentials",
        description: "Manage products.",
        category: "Product",
        difficulty: "Beginner",
        duration: "5 weeks",
        price: 29.99,
        lessons: 20,
        thumbnail: "https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=1000&auto=format&fit=crop",
        instructor_name: "David Ross",
    }
];

async function seed() {
    try {
        console.log("Connecting to database...");
        const client = await pool.connect();
        console.log("Connected to database!");

        // Get a valid user ID (instructor)
        const userRes = await client.query("SELECT id FROM users LIMIT 1");
        if (userRes.rows.length === 0) {
            console.error("No users found. Please create a user first.");
            process.exit(1);
        }
        const instructorId = userRes.rows[0].id;
        console.log(`Using Instructor ID: ${instructorId}`);

        console.log("Seeding courses...");

        for (const course of sampleCourses) {
            // Check for duplicates
            const existsRes = await client.query("SELECT course_id FROM course WHERE title = $1", [course.title]);
            if (existsRes.rows.length > 0) {
                console.log(`Course "${course.title}" already exists. Skipping.`);
                continue;
            }

            await client.query(
                `INSERT INTO course (
          title, description, category, difficulty, duration, price, 
          lessons, thumbnail, instructor, instructor_id,
          created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW(), NOW())`,
                [
                    course.title, course.description, course.category, course.difficulty,
                    course.duration, course.price, course.lessons, course.thumbnail,
                    course.instructor_name, instructorId
                ]
            );
            console.log(`Added course: ${course.title}`);
        }

        console.log("Seed script executed successfully.");
        client.release();
        process.exit(0);
    } catch (err) {
        console.error("Error seeding courses:", err);
        // Explicitly print the query error detail
        if (err.detail) console.error("Detail:", err.detail);
        if (err.hint) console.error("Hint:", err.hint);
        process.exit(1);
    }
}

seed();
