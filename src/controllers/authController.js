const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query } = require('../config/db');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');

function signToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET || 'dev-secret',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

function sanitizeUser(user) {
  const { password_hash: passwordHash, ...safeUser } = user;
  return safeUser;
}

const register = asyncHandler(async (req, res) => {
  const { name, email, password, role = 'employee' } = req.body;
  const existing = await query('SELECT id FROM users WHERE email = :email LIMIT 1', { email });

  if (existing.length) {
    throw new ApiError(409, 'A user with this email already exists.');
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const result = await query(
    'INSERT INTO users (name, email, password_hash, role, status) VALUES (:name, :email, :passwordHash, :role, "active")',
    { name, email, passwordHash, role }
  );
  const users = await query('SELECT id, name, email, role, status, avatar_url FROM users WHERE id = :id', { id: result.insertId });

  res.status(201).json({ token: signToken(users[0]), user: users[0] });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const users = await query('SELECT * FROM users WHERE email = :email LIMIT 1', { email });

  if (!users.length || !(await bcrypt.compare(password, users[0].password_hash))) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (users[0].status !== 'active') {
    throw new ApiError(403, 'This account is not active.');
  }

  res.json({ token: signToken(users[0]), user: sanitizeUser(users[0]) });
});

const me = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});

const forgotPassword = asyncHandler(async (req, res) => {
  res.json({
    message: 'Password reset request received. Connect an email provider to send reset links in production.'
  });
});

module.exports = {
  register,
  login,
  me,
  forgotPassword
};
