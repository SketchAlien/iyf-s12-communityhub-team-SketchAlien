const jwt = require('jsonwebtoken');
const User = require('../models/User');

function unauthorized(res) {
  return res.status(401).json({
    success: false,
    message: 'Authentication required',
  });
}

function authenticate(optional) {
  return async (req, res, next) => {
    const authorization = req.get('Authorization');
    if (!authorization) {
      return optional ? next() : unauthorized(res);
    }

    const match = /^Bearer\s+(\S+)$/i.exec(authorization);
    if (!match) {
      return unauthorized(res);
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      const error = new Error('JWT_SECRET is not configured');
      error.statusCode = 500;
      return next(error);
    }

    let payload;
    try {
      payload = jwt.verify(match[1], secret);
    } catch {
      return unauthorized(res);
    }

    if (!payload || typeof payload.id !== 'string') {
      return unauthorized(res);
    }

    try {
      const user = await User.findById(payload.id).select('_id name email role');
      if (!user) {
        return unauthorized(res);
      }

      req.user = {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
      };
      return next();
    } catch (error) {
      return next(error);
    }
  };
}

function requireRole(role) {
  return (req, res, next) => {
    if (!req.user || req.user.role !== role) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to perform this action',
      });
    }
    return next();
  };
}

module.exports = {
  optionalAuth: authenticate(true),
  requireAuth: authenticate(false),
  requireRole,
};
