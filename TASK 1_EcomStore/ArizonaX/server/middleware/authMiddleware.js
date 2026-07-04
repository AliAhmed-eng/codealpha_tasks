const jwt = require('jsonwebtoken');
const { get } = require('../config/database');

const protect = async (req, res, next) => {
  let token;

  if (req.cookies && req.cookies.arizonaxToken) {
    token = req.cookies.arizonaxToken;
    console.log('[AUTH] Token found in cookie');
  }

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
    console.log('[AUTH] Token found in Authorization header');
  }

  if (!token) {
    console.log('[AUTH] No token found in cookie or header');
    res.status(401);
    return next(new Error('Not authorized, no token'));
  }

  console.log('[AUTH] Token received (first 50 chars):', token.substring(0, 50) + '...');

  if (!process.env.JWT_SECRET) {
    console.error('[AUTH] JWT_SECRET is not defined in environment!');
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('[AUTH] Decoded payload:', JSON.stringify(decoded));
    console.log('[AUTH] Looking up user by id:', decoded.id, '(type:', typeof decoded.id + ')');

    const user = await get('SELECT id, name, email FROM users WHERE id = ?', [decoded.id]);
    console.log('[AUTH] User lookup result:', user ? `found (id=${user.id}, email=${user.email})` : 'NOT FOUND');

    if (!user) {
      console.log('[AUTH] FAILURE: User with id', decoded.id, 'not found in database');
      res.status(401);
      return next(new Error('Not authorized, user not found'));
    }
    req.user = user;
    console.log('[AUTH] SUCCESS: User authenticated:', user.email);
    return next();
  } catch (error) {
    console.error('[AUTH] Token verification error:', error.message);
    res.status(401);
    return next(new Error('Not authorized, token failed'));
  }
};

module.exports = { protect };
