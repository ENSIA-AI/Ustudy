require('dotenv').config({ path: './src/.env' });
const pool = require('./src/config/db');
const userController = require('./src/controllers/userController');
const eventController = require('./src/controllers/eventController');

// Mock Express Objects
const mockRes = () => {
    const res = {};
    res.status = (code) => {
        console.log(`[Response Status] ${code}`);
        return res;
    };
    res.json = (data) => {
        console.log(`[Response Body]`, JSON.stringify(data, null, 2));
        return res;
    };
    res.send = (data) => {
        console.log(`[Response Send]`, data);
        return res;
    };
    return res;
};

async function runVerification() {
    console.log('--- STARTING BACKEND LOGIC VERIFICATION ---');
    let userId;

    try {
        // 1. Setup Test User
        console.log('\n1. Creating Test User...');
        const rand = Math.floor(Math.random() * 10000);
        const email = `testuser${rand}@example.com`;

        // Insert into academic (parent)
        const acRes = await pool.query("INSERT INTO academic DEFAULT VALUES RETURNING id");
        userId = acRes.rows[0].id;

        // Insert into users
        await pool.query(
            `INSERT INTO users (id, name, fullname, email, password, "USER_TYPE") 
       VALUES ($1, $2, $3, $4, 'hashedpass', 'student')`,
            [userId, `user${rand}`, 'Test User', email]
        );
        console.log(`   User Created: ${userId}`);

        // 2. Test getProfile
        console.log('\n2. Testing getProfile...');
        const reqProfile = { user: { id: userId } };
        await userController.getProfile(reqProfile, mockRes(), (err) => console.error('Next Error:', err));

        // 3. Test updateProfile
        console.log('\n3. Testing updateProfile...');
        const reqUpdate = {
            user: { id: userId },
            body: {
                fullname: 'Updated Name',
                bio: 'I am a test user',
                university: 'Test Uni',
                major: 'Computer Science'
            }
        };
        await userController.updateProfile(reqUpdate, mockRes(), (err) => console.error('Next Error:', err));

        // 4. Test createEvent
        console.log('\n4. Testing createEvent...');
        const reqCreateEvent = {
            user: { id: userId }, // though strict createEvent logic doesn't use user.id in insert currently, it's good to have
            body: {
                event_title: `Test Event ${rand}`,
                description: 'This is a test event',
                date: '2025-01-01',
                time: '12:00:00',
                location_type: 'Online',
                location: 'Zoom',
                orgnizer_name: 'Test Organizer',
                interest_id: null // optional
            }
        };
        await eventController.createEvent(reqCreateEvent, mockRes(), (err) => console.error('Next Error:', err));

        // 5. Test getAllEvents
        console.log('\n5. Testing getAllEvents...');
        await eventController.getAllEvents({}, mockRes(), (err) => console.error('Next Error:', err));

        console.log('\n--- VERIFICATION SUCCESSFUL ---');

    } catch (err) {
        console.error('\n!!! VERIFICATION FAILED !!!', err);
    } finally {
        console.log('\nCleaning up...');
        if (userId) {
            // Events do not cascade delete on user (organizer is a name string in events table currently, no FK to users for organizer per table def? 
            // Wait, schema says: orgnizer_name text NOT NULL. 
            // Schema doesn't enforce FK on event organizer unless I misread.
            // Let's check schema for events again:
            // CREATE TABLE public.events ( ... orgnizer_name text NOT NULL ... )
            // No FK to users for organizer.

            // Clean up user
            await pool.query('DELETE FROM users WHERE id = $1', [userId]);
            await pool.query('DELETE FROM academic WHERE id = $1', [userId]);
            // Clean up events (by title pattern)
            await pool.query('DELETE FROM events WHERE event_title LIKE $1', [`Test Event%`]);
        }
        await pool.end();
    }
}

runVerification();
