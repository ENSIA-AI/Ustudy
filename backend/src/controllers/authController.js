const pool = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const signAccessToken = (user) => jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '15m' });
const signRefreshToken = (user) => jwt.sign({ id: user.id, email: user.email }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });

exports.protect = (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (!token) return res.status(401).json({ error: 'Not authenticated' });
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
};

exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const existingUser = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (existingUser.rows.length > 0) return res.status(400).json({ error: 'Email already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await pool.query('INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id, name, email', [name, email, hashedPassword]);
    const user = result.rows[0];

    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);

    await pool.query('INSERT INTO refresh_tokens (user_id, token) VALUES ($1, $2)', [user.id, refreshToken]);
    res.status(201).json({ user, accessToken, refreshToken });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];
    if (!user) return res.status(400).json({ error: 'Invalid email or password' });

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) return res.status(400).json({ error: 'Invalid email or password' });

    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);

    await pool.query('INSERT INTO refresh_tokens (user_id, token) VALUES ($1, $2)', [user.id, refreshToken]);
    res.status(200).json({ user: { id: user.id, name: user.name, email: user.email }, accessToken, refreshToken });
  } catch (err) {
    next(err);
  }
};

exports.refreshToken = async (req, res, next) => {
  try {
    const { token } = req.body;
    if (!token) return res.status(401).json({ error: 'No refresh token provided' });

    const stored = await pool.query('SELECT * FROM refresh_tokens WHERE token = $1', [token]);
    if (stored.rows.length === 0) return res.status(401).json({ error: 'Invalid refresh token' });

    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user = { id: decoded.id, email: decoded.email };
    const accessToken = signAccessToken(user);

    res.json({ accessToken });
  } catch (err) {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
};

exports.logout = async (req, res, next) => {
  try {
    const { token } = req.body;
    await pool.query('DELETE FROM refresh_tokens WHERE token = $1', [token]);
    res.json({ message: 'Logged out successfully' });
  } catch (err) {
    next(err);
  }
};
