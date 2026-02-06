const pool = require('./src/config/db');

async function addDriveLinkColumn() {
    try {
        await pool.query(`
      ALTER TABLE course 
      ADD COLUMN IF NOT EXISTS drive_link TEXT
    `);

        console.log('Successfully added drive_link column to course table');

        const courses = [
            { id: 1, link: 'https://drive.google.com/drive/folders/1a2b3c4d5e6f7g8h9i0j' },
            { id: 2, link: 'https://drive.google.com/drive/folders/2b3c4d5e6f7g8h9i0j1k' },
            { id: 3, link: 'https://drive.google.com/drive/folders/3c4d5e6f7g8h9i0j1k2l' },
            { id: 4, link: 'https://drive.google.com/drive/folders/4d5e6f7g8h9i0j1k2l3m' },
            { id: 5, link: 'https://drive.google.com/drive/folders/5e6f7g8h9i0j1k2l3m4n' },
            { id: 6, link: 'https://drive.google.com/drive/folders/6f7g8h9i0j1k2l3m4n5o' }
        ];

        for (let i = 0; i < courses.length; i++) {
            const result = await pool.query(
                `UPDATE course SET drive_link = $1 WHERE course_id = (SELECT course_id FROM course ORDER BY created_at LIMIT 1 OFFSET $2)`,
                [courses[i].link, i]
            );
        }

        console.log('Successfully updated courses with Google Drive links');
        process.exit(0);
    } catch (err) {
        console.error('Error:', err);
        process.exit(1);
    }
}

addDriveLinkColumn();
