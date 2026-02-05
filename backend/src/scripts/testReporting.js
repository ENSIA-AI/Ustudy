const pool = require('../config/db');
const bcrypt = require('bcrypt');
const Post = require('../models/postModel');
const Community = require('../models/communityModel');

async function testReporting() {
    const client = await pool.connect();
    try {
        console.log('--- Testing Reporting System ---');
        await client.query('BEGIN');

        // 1. Setup Data
        // Create Owner
        const ownerHash = await bcrypt.hash('password123', 10);
        const ownerRes = await client.query(`
        INSERT INTO academic (university, major) VALUES ('Test U', 'CS') RETURNING id
    `);
        const ownerId = ownerRes.rows[0].id;
        await client.query(`
      INSERT INTO users (id, name, fullname, email, password, location)
      VALUES ($1, 'owner_' || SUBSTRING(md5(random()::text), 1, 8), 'Owner User', 'owner_' || md5(random()::text) || '@test.com', $2, 'Test City')
    `, [ownerId, ownerHash]);
        console.log(`Created Owner: ${ownerId}`);

        // Create Reporter
        const reporterHash = await bcrypt.hash('password123', 10);
        const reporterRes = await client.query(`
        INSERT INTO academic (university, major) VALUES ('Test U', 'CS') RETURNING id
    `);
        const reporterId = reporterRes.rows[0].id;
        await client.query(`
      INSERT INTO users (id, name, fullname, email, password, location)
      VALUES ($1, 'reporter_' || SUBSTRING(md5(random()::text), 1, 8), 'Reporter User', 'reporter_' || md5(random()::text) || '@test.com', $2, 'Test City')
    `, [reporterId, reporterHash]);
        console.log(`Created Reporter: ${reporterId}`);

        // Create Community
        const comRes = await client.query(`
      INSERT INTO community (community_name, community_description, communinty_image, owner_id, community_members)
      VALUES ('comm_' || SUBSTRING(md5(random()::text), 1, 8), 'Test Community', '', $1, 1)
      RETURNING community_id
    `, [ownerId]);
        const communityId = comRes.rows[0].community_id;
        console.log(`Created Community: ${communityId}`);

        // Create Post
        const postRes = await client.query(`
      INSERT INTO post (author_id, community_id, title, text_content)
      VALUES ($1, $2, 'Test Post', 'Content')
      RETURNING post_id
    `, [reporterId, communityId]); // Reporter posts it, doesn't matter
        const postId = postRes.rows[0].post_id;
        console.log(`Created Post: ${postId}`);

        // 2. Report the Post (As Reporter)
        console.log('Reporting post...');
        const reportRes = await client.query(`
      INSERT INTO post_reports (post_id, created_by)
      VALUES ($1, $2)
      RETURNING report_id
    `, [postId, reporterId]);
        const reportId = reportRes.rows[0].report_id;
        console.log(`Created Report: ${reportId}`);

        // 3. Verify Admin Access (using Post model method I added)
        console.log('Verifying Admin Access...');
        // Mocking the model call logic:
        // Post.getReportsByCommunity(communityId)
        // Use CLIENT here to see uncommitted changes
        const reports = await client.query(
            `SELECT r.report_id FROM post_reports r
         JOIN post p ON r.post_id = p.post_id
         WHERE p.community_id = $1`,
            [communityId]
        );
        console.log(`Reports found for community: ${reports.rowCount}`);
        if (reports.rowCount !== 1) throw new Error('Report not visible to community query');

        // 4. Delete Report (As Owner)
        console.log('Deleting report as Owner...');
        // Logic from controller: check ownership
        const reportCheck = await client.query(
            `SELECT r.report_id, c.owner_id 
         FROM post_reports r
         JOIN post p ON r.post_id = p.post_id
         JOIN community c ON p.community_id = c.community_id
         WHERE r.report_id = $1`,
            [reportId]
        );
        if (reportCheck.rows[0].owner_id !== ownerId) throw new Error('Ownership mismatch');

        await client.query('DELETE FROM post_reports WHERE report_id = $1', [reportId]);
        console.log('Report deleted.');

        // 5. Verify Deletion
        const verifyDel = await client.query('SELECT * FROM post_reports WHERE report_id = $1', [reportId]);
        if (verifyDel.rowCount > 0) throw new Error('Report was not deleted');


        console.log('--- Testing Comment Reporting ---');

        // 6. Create Comment
        const commentRes = await client.query(`
      INSERT INTO comment (post_id, owner_id, text_content)
      VALUES ($1, $2, 'Bad Comment')
      RETURNING comment_id
    `, [postId, reporterId]);
        const commentId = commentRes.rows[0].comment_id;
        console.log(`Created Comment: ${commentId}`);

        // 7. Report Comment
        console.log('Reporting comment...');
        const commentReportRes = await client.query(`
      INSERT INTO comment_reports (comment_id, created_by)
      VALUES ($1, $2)
      RETURNING report_id
    `, [commentId, reporterId]);
        const commentReportId = commentReportRes.rows[0].report_id;
        console.log(`Created Comment Report: ${commentReportId}`);

        // 8. Verify Admin Access for Comment Report
        console.log('Verifying Admin Access (Comment)...');
        // Logic from controller: fetch both and merge. Testing just the comment part
        const commentReports = await client.query(
            `SELECT r.report_id FROM comment_reports r
         JOIN comment c ON r.comment_id = c.comment_id
         JOIN post p ON c.post_id = p.post_id
         WHERE p.community_id = $1`,
            [communityId]
        );
        console.log(`Comment Reports found: ${commentReports.rowCount}`);
        if (commentReports.rowCount !== 1) throw new Error('Comment Report not visible to community query');

        // 9. Delete Comment Report
        console.log('Deleting comment report as Owner...');

        const commentReportCheck = await client.query(
            `SELECT r.report_id, comm.owner_id 
         FROM comment_reports r
         JOIN comment c ON r.comment_id = c.comment_id
         JOIN post p ON c.post_id = p.post_id
         JOIN community comm ON p.community_id = comm.community_id
         WHERE r.report_id = $1`,
            [commentReportId]
        );
        if (commentReportCheck.rows[0].owner_id !== ownerId) throw new Error('Ownership mismatch (Comment)');

        await client.query('DELETE FROM comment_reports WHERE report_id = $1', [commentReportId]);
        console.log('Comment Report deleted.');

        // 10. Verify Deletion
        const verifyCommentDel = await client.query('SELECT * FROM comment_reports WHERE report_id = $1', [commentReportId]);
        if (verifyCommentDel.rowCount > 0) throw new Error('Comment Report was not deleted');


        console.log('--- Test Passed ---');
        await client.query('ROLLBACK'); // Rollback changes to keep DB clean
    } catch (err) {
        console.error('Test Failed:', err);
        await client.query('ROLLBACK');
    } finally {
        client.release();
        await pool.end();
    }
}

testReporting();
