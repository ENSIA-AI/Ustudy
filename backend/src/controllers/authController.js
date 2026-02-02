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

const signRefreshToken = (user, tokenFamily) => {
  return jwt.sign(
    { id: user.id, tokenFamily },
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
    const { name, fullname, email, password } = req.body;

    if (!name || !fullname || !email || !password) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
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
    const tokenFamily = crypto.randomBytes(16).toString('hex');

    const result = await client.query(
      `
      INSERT INTO users (name, fullname, email, password, avatar, "USER_TYPE")
      VALUES ($1, $2, $3, $4, $5, 'student')
      RETURNING id, name, fullname, email, avatar, "USER_TYPE"
      `,
      [name, fullname, email, hashed, defaultAvatar]
    );

    const user = result.rows[0];
    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user, tokenFamily);
    const hashedRefreshToken = crypto.createHash('sha256').update(refreshToken).digest('hex');

    await client.query(
      `INSERT INTO refresh_tokens (user_id, token_hash, token_family, expires_at) 
       VALUES ($1, $2, $3, NOW() + INTERVAL '7 days')`,
      [user.id, hashedRefreshToken, tokenFamily]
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

    const tokenFamily = crypto.randomBytes(16).toString('hex');
    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user, tokenFamily);
    const hashedRefreshToken = crypto.createHash('sha256').update(refreshToken).digest('hex');

    await pool.query(
      `INSERT INTO refresh_tokens (user_id, token_hash, token_family, expires_at) 
       VALUES ($1, $2, $3, NOW() + INTERVAL '7 days')`,
      [user.id, hashedRefreshToken, tokenFamily]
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

    const hashedRefreshToken = crypto.createHash('sha256').update(refreshToken).digest('hex');
    const storedTokenResult = await client.query(
      `SELECT id, token_family, user_id FROM refresh_tokens 
       WHERE token_hash = $1 AND user_id = $2 AND expires_at > NOW()`,
      [hashedRefreshToken, decoded.id]
    );

    if (storedTokenResult.rowCount === 0) {
      await client.query('ROLLBACK');
      await client.query(
        'DELETE FROM refresh_tokens WHERE user_id = $1',
        [decoded.id]
      );
      return res.status(403).json({ error: 'Token reuse detected - all tokens revoked' });
    }

    const storedToken = storedTokenResult.rows[0];
    if (storedToken.token_family !== decoded.tokenFamily) {
      await client.query('ROLLBACK');
      await client.query(
        'DELETE FROM refresh_tokens WHERE user_id = $1',
        [decoded.id]
      );
      return res.status(403).json({ error: 'Token family mismatch - all tokens revoked' });
    }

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
    const newTokenFamily = crypto.randomBytes(16).toString('hex');
    const newAccessToken = signAccessToken(user);
    const newRefreshToken = signRefreshToken(user, newTokenFamily);
    const newHashedRefreshToken = crypto.createHash('sha256').update(newRefreshToken).digest('hex');

    await client.query(
      `INSERT INTO refresh_tokens (user_id, token_hash, token_family, expires_at) 
       VALUES ($1, $2, $3, NOW() + INTERVAL '7 days')`,
      [user.id, newHashedRefreshToken, newTokenFamily]
    );

    await client.query('COMMIT');

    res.json({
      accessToken: newAccessToken,
      refreshToken: newRefreshToken
    });
  } catch (err) {
    try {
      await client.query('ROLLBACK');
    } catch (e) {}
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
      `UPDATE users SET avatar = $1, updated_at = NOW() WHERE id = $2 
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
      const hashedRefreshToken = crypto.createHash('sha256').update(refreshToken).digest('hex');
      await pool.query(
        'DELETE FROM refresh_tokens WHERE token_hash = $1 AND user_id = $2',
        [hashedRefreshToken, req.user.id]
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