const pool = require('./src/config/db');

async function seedCourses() {
    try {
        const instructorRes = await pool.query(`SELECT id FROM users WHERE "USER_TYPE" = 'instructor' LIMIT 1`);

        if (instructorRes.rows.length === 0) {
            console.log('No instructor found. Creating one...');
            const academicRes = await pool.query('INSERT INTO academic DEFAULT VALUES RETURNING id');
            const academicId = academicRes.rows[0].id;

            const bcrypt = require('bcrypt');
            const hashedPassword = await bcrypt.hash('password123', 12);

            await pool.query(
                `INSERT INTO users (id, name, fullname, email, password, "USER_TYPE", avatar) 
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
                [academicId, 'instructor', 'Dr. Sarah Chen', 'instructor@example.com', hashedPassword, 'instructor', 'https://api.dicebear.com/7.x/avataaars/svg?seed=instructor']
            );

            instructorId = academicId;
        } else {
            instructorId = instructorRes.rows[0].id;
        }

        const courses = [
            {
                title: 'Complete Web Development Bootcamp',
                description: 'Master HTML, CSS, JavaScript, React, Node.js and build real-world projects',
                category: 'Development',
                difficulty: 'Beginner',
                price: 0,
                rating: 4.8,
                students: 1250,
                lessons: 42,
                duration: '12 weeks',
                thumbnail: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=400',
                isbestseller: true
            },
            {
                title: 'Advanced Machine Learning with Python',
                description: 'Deep dive into ML algorithms, neural networks, and AI applications',
                category: 'Development',
                difficulty: 'Advanced',
                price: 99,
                rating: 4.9,
                students: 850,
                lessons: 56,
                duration: '16 weeks',
                thumbnail: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=400',
                isbestseller: true
            },
            {
                title: 'UI/UX Design Fundamentals',
                description: 'Learn design principles, Figma, prototyping and user research',
                category: 'Design',
                difficulty: 'Beginner',
                price: 49,
                rating: 4.7,
                students: 620,
                lessons: 28,
                duration: '8 weeks',
                thumbnail: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400',
                isbestseller: false
            },
            {
                title: 'Digital Marketing Mastery',
                description: 'SEO, social media, content marketing and analytics strategies',
                category: 'Business',
                difficulty: 'Intermediate',
                price: 79,
                rating: 4.6,
                students: 940,
                lessons: 35,
                duration: '10 weeks',
                thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400',
                isbestseller: false
            },
            {
                title: 'React & Redux Complete Guide',
                description: 'Build modern web apps with React, Redux, Hooks and best practices',
                category: 'Development',
                difficulty: 'Intermediate',
                price: 0,
                rating: 4.8,
                students: 1580,
                lessons: 48,
                duration: '14 weeks',
                thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400',
                isbestseller: true
            },
            {
                title: 'Data Science with R',
                description: 'Statistical analysis, data visualization and predictive modeling',
                category: 'Development',
                difficulty: 'Advanced',
                price: 89,
                rating: 4.7,
                students: 450,
                lessons: 52,
                duration: '15 weeks',
                thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400',
                isbestseller: false
            }
        ];

        for (const course of courses) {
            await pool.query(
                `INSERT INTO course (instructor_id, title, description, category, difficulty, price, rating, students, lessons, duration, thumbnail, instructor, isbestseller, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, NOW(), NOW())`,
                [instructorId, course.title, course.description, course.category, course.difficulty, course.price, course.rating, course.students, course.lessons, course.duration, course.thumbnail, 'Dr. Sarah Chen', course.isbestseller]
            );
        }

        console.log('Successfully seeded 6 test courses!');
        process.exit(0);
    } catch (err) {
        console.error('Error seeding courses:', err);
        process.exit(1);
    }
}

seedCourses();
