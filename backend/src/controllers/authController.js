const pool = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const signAccessToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      name: user.name,
      fullname: user.fullname,
      email: user.email,
      avatar: user.avatar,
      userType: user.USER_TYPE || user.user_type,
      tokenType: 'access'
    },
    process.env.JWT_SECRET,
    { expiresIn: '15m', issuer: 'ustudy', subject: user.id.toString() }
  );
};

const signRefreshToken = (user) => {
  return jwt.sign(
    { id: user.id },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: '7d', issuer: 'ustudy', subject: user.id.toString() }
  );
};

exports.protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const token = header.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
      issuer: 'ustudy',
      algorithms: ['HS256']
    });

    if (decoded.tokenType !== 'access') {
      return res.status(401).json({ error: 'Invalid token type' });
    }

    req.user = decoded;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired', code: 'TOKEN_EXPIRED' });
    }
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};

exports.register = async (req, res, next) => {
  const client = await pool.connect();
  try {
    const { name, fullname, email, password, role } = req.body;

    if (!name || !fullname || !email || !password) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(password)) {
      return res.status(400).json({
        error: 'Password must contain at least one uppercase letter, one lowercase letter, one number and one special character'
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    const exists = await client.query(
      'SELECT id FROM users WHERE LOWER(email) = LOWER($1)',
      [email]
    );

    if (exists.rowCount > 0) {
      return res.status(409).json({ error: 'Email already exists' });
    }

    await client.query('BEGIN');

    const hashed = await bcrypt.hash(password, 12);
    const defaultAvatar = 'https://cdn.yourapp.com/avatars/default.png';
    const userRole = role === 'instructor' ? 'instructor' : 'student';

    // 1. Insert into academic first to satisfy FK constraint fk_users_academic
    const academicResult = await client.query(
      `INSERT INTO academic DEFAULT VALUES RETURNING id`
    );
    const userId = academicResult.rows[0].id;

    // 2. Insert into users using the same ID
    const result = await client.query(
      `
      INSERT INTO users (id, name, fullname, email, password, avatar, "USER_TYPE")
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id, name, fullname, email, avatar, "USER_TYPE"
      `,
      [userId, name, fullname, email, hashed, defaultAvatar, userRole]
    );

    const user = result.rows[0];
    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);

    // Schema: id, user_id, token, created_at
    await client.query(
      `INSERT INTO refresh_tokens (user_id, token) 
       VALUES ($1, $2)`,
      [user.id, refreshToken]
    );

    await client.query('COMMIT');

    res.status(201).json({
      user: sanitizeUser(user),
      accessToken,
      refreshToken
    });
  } catch (err) {
    await client.query('ROLLBACK');
    next(err);
  } finally {
    client.release();
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    const result = await pool.query(
      'SELECT * FROM users WHERE LOWER(email) = LOWER($1)',
      [email]
    );

    const user = result.rows[0];
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);

    await pool.query(
      `INSERT INTO refresh_tokens (user_id, token) 
       VALUES ($1, $2)`,
      [user.id, refreshToken]
    );

    res.json({
      user: sanitizeUser(user),
      accessToken,
      refreshToken
    });
  } catch (err) {
    next(err);
  }
};

exports.refreshToken = async (req, res) => {
  const client = await pool.connect();
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(401).json({ error: 'No refresh token provided' });

    let decoded;
    try {
      decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET, {
        issuer: 'ustudy',
        algorithms: ['HS256']
      });
    } catch (err) {
      return res.status(401).json({ error: 'Invalid or expired refresh token' });
    }

    await client.query('BEGIN');

    const storedTokenResult = await client.query(
      `SELECT id, user_id FROM refresh_tokens 
       WHERE token = $1 AND user_id = $2`,
      [refreshToken, decoded.id]
    );

    if (storedTokenResult.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.status(403).json({ error: 'Token not found or invalid' });
    }

    const storedToken = storedTokenResult.rows[0];

    // Remove old token (basic rotation: replace used token)
    await client.query(
      'DELETE FROM refresh_tokens WHERE id = $1',
      [storedToken.id]
    );

    const userResult = await client.query(
      'SELECT id, name, fullname, email, avatar, "USER_TYPE" FROM users WHERE id = $1',
      [decoded.id]
    );

    if (userResult.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.status(401).json({ error: 'User not found' });
    }

    const user = userResult.rows[0];
    const newAccessToken = signAccessToken(user);
    const newRefreshToken = signRefreshToken(user);

    await client.query(
      `INSERT INTO refresh_tokens (user_id, token) 
       VALUES ($1, $2)`,
      [user.id, newRefreshToken]
    );

    await client.query('COMMIT');

    res.json({
      accessToken: newAccessToken,
      refreshToken: newRefreshToken
    });
  } catch (err) {
    try {
      await client.query('ROLLBACK');
    } catch (e) { }
    console.error("Refresh Token Error:", err);
    res.status(500).json({ error: 'Internal server error' });
  } finally {
    client.release();
  }
};

exports.updateAvatar = async (req, res, next) => {
  try {
    const { avatar } = req.body;

    if (!avatar || typeof avatar !== 'string' || avatar.length > 2048) {
      return res.status(400).json({ error: 'Invalid avatar URL' });
    }

    const result = await pool.query(
      `UPDATE users SET avatar = $1 WHERE id = $2 
       RETURNING id, name, fullname, email, avatar, "USER_TYPE"`,
      [avatar, req.user.id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const updatedUser = result.rows[0];
    const newAccessToken = signAccessToken(updatedUser);

    res.json({
      message: 'Avatar updated successfully',
      user: sanitizeUser(updatedUser),
      accessToken: newAccessToken
    });
  } catch (err) {
    next(err);
  }
};

exports.logout = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (refreshToken && req.user?.id) {
      await pool.query(
        'DELETE FROM refresh_tokens WHERE token = $1 AND user_id = $2',
        [refreshToken, req.user.id]
      );
    }
    res.json({ message: 'Logged out successfully' });
  } catch (err) {
    next(err);
  }
};

exports.logoutAll = async (req, res, next) => {
  try {
    await pool.query(
      'DELETE FROM refresh_tokens WHERE user_id = $1',
      [req.user.id]
    );
    res.json({ message: 'Logged out from all devices' });
  } catch (err) {
    next(err);
  }
};

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    fullname: user.fullname,
    email: user.email,
    avatar: user.avatar,
    bio: user.bio,
    location: user.location,
    country: user.country,
    rating: user.rating,
    userType: user.USER_TYPE || user.user_type
  };
}