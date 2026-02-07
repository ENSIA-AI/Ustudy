const pool = require('../config/db');
const supabaseService = require('../services/supabaseService');

exports.getProfile = async (req, res, next) => {
    try {
        const userId = req.user.id;

        const query = `
      SELECT 
        u.id, u.name, u.fullname, u.email, u.phone, u.bio, u.location, u.country, u.avatar, u.rating, u."USER_TYPE",
        a.university, a.major, a.graduation_year, a.interest_id
      FROM users u
      LEFT JOIN academic a ON u.id = a.id
      WHERE u.id = $1
    `;

        const result = await pool.query(query, [userId]);

        if (result.rowCount === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({ user: result.rows[0] });
    } catch (err) {
        next(err);
    }
};

exports.updateProfile = async (req, res, next) => {
    const client = await pool.connect();
    try {
        const userId = req.user.id;
        const {
            fullname, phone, bio, location, country,
            university, major, graduation_year
        } = req.body;

        await client.query('BEGIN');

        // Handle avatar upload if file is provided
        let avatarUrl = undefined;
        if (req.file) {
            avatarUrl = await supabaseService.uploadFile(req.file);
        }

        // Update users table
        const updateUserQuery = `
      UPDATE users 
      SET fullname = Coalesce($2, fullname),
          phone = Coalesce($3, phone),
          bio = Coalesce($4, bio),
          location = Coalesce($5, location),
          country = Coalesce($6, country),
          avatar = Coalesce($7, avatar)
      WHERE id = $1
      RETURNING *
    `;
        const userValues = [userId, fullname, phone, bio, location, country, avatarUrl];
        await client.query(updateUserQuery, userValues);

        // Update academic table
        // Note: academic record should exist because of referencing constraints, 
        // but we use UPDATE to be safe.
        const updateAcademicQuery = `
      UPDATE academic
      SET university = Coalesce($2, university),
          major = Coalesce($3, major),
          graduation_year = Coalesce($4, graduation_year)
      WHERE id = $1
      RETURNING *
    `;
        const academicValues = [userId, university, major, graduation_year];
        await client.query(updateAcademicQuery, academicValues);

        await client.query('COMMIT');

        // Fetch updated profile to return
        const query = `
      SELECT 
        u.id, u.name, u.fullname, u.email, u.phone, u.bio, u.location, u.country, u.avatar, u.rating, u."USER_TYPE",
        a.university, a.major, a.graduation_year, a.interest_id
      FROM users u
      LEFT JOIN academic a ON u.id = a.id
      WHERE u.id = $1
    `;
        const result = await client.query(query, [userId]);

        res.json({
            message: 'Profile updated successfully',
            user: result.rows[0]
        });

    } catch (err) {
        await client.query('ROLLBACK');
        next(err);
    } finally {
        client.release();
    }
};
