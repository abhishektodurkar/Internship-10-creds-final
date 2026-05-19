const jwt = require('jsonwebtoken');
const { query } = require('../config/db');
const ApiError = require('../utils/apiError');

async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) {
      throw new ApiError(401, 'Authentication token is required.');
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret');
    const users = await query(
      'SELECT id, name, email, role, status, avatar_url FROM users WHERE id = :id LIMIT 1',
      { id: decoded.id }
    );

    if (!users.length || users[0].status !== 'active') {
      throw new ApiError(401, 'User account is not available.');
    }

    req.user = users[0];
    next();
  } catch (error) {
    next(error.name === 'JsonWebTokenError'
      ? new ApiError(401, 'Invalid or expired token.')
      : error);
  }
}

function authorize(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(new ApiError(403, 'You do not have permission to perform this action.'));
    }
    return next();
  };
}

module.exports = {
  protect,
  authorize
};
