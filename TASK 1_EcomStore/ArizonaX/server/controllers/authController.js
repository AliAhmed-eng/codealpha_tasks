const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { get, run } = require('../config/database');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

const sendAuthResponse = (user, res) => {
  const token = generateToken(user.id);
  res.cookie('arizonaxToken', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'Lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  return res.json({
    _id: user.id,
    username: user.name,
    email: user.email,
    token,
  });
};

const registerUser = async (req, res, next) => {
  console.log('[AUTH] register attempt', { body: req.body });
  const { username, name, email, password, confirmPassword } = req.body;
  const userName = (username || name || '').trim();

  if (!userName || !email || !password || !confirmPassword) {
    return res.status(400).json({ message: 'Please provide username, email, password, and confirm password.' });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({ message: 'Passwords do not match.' });
  }

  try {
    const existingEmail = await get('SELECT * FROM users WHERE email = ?', [email]);
    if (existingEmail) {
      return res.status(400).json({ message: 'Email already registered.' });
    }

    const existingUsername = await get('SELECT * FROM users WHERE name = ?', [userName]);
    if (existingUsername) {
      return res.status(400).json({ message: 'Username already taken.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const result = await run('INSERT INTO users (name, email, password) VALUES (?, ?, ?)', [userName, email, hashedPassword]);
    const user = await get('SELECT id, name, email FROM users WHERE id = ?', [result.lastID]);

    if (user) {
      return sendAuthResponse(user, res);
    }

    return res.status(400).json({ message: 'Invalid user data' });
  } catch (error) {
    console.error('[AUTH] register error', error.message);
    return res.status(500).json({ message: 'Registration failed. Please try again later.' });
  }
};

const loginUser = async (req, res, next) => {
  console.log('[AUTH] login attempt', { body: req.body });
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Please enter both email and password.' });
  }

  try {
    const user = await get('SELECT * FROM users WHERE email = ?', [email]);
    if (user && (await bcrypt.compare(password, user.password))) {
      return sendAuthResponse(user, res);
    }

    return res.status(401).json({ message: 'Invalid email or password' });
  } catch (error) {
    console.error('[AUTH] login error', error.message);
    return res.status(500).json({ message: 'Login failed. Please try again later.' });
  }
};

const logoutUser = async (req, res) => {
  res.clearCookie('arizonaxToken', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'Lax',
  });
  res.json({ message: 'Logged out successfully' });
};

const getProfile = async (req, res) => {
  try {
    const user = await get('SELECT id, name, email, phone, address, city, created_at FROM users WHERE id = ?', [req.user.id]);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    return res.json({ _id: user.id, username: user.name, email: user.email, phone: user.phone || '', address: user.address || '', city: user.city || '', createdAt: user.created_at });
  } catch (error) {
    console.error('[AUTH] profile error', error.message);
    res.status(500).json({ message: 'Failed to retrieve profile' });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { name, phone, address, city } = req.body;
    const updates = {};
    if (name !== undefined && name.trim()) updates.name = name.trim();
    if (phone !== undefined) updates.phone = phone;
    if (address !== undefined) updates.address = address;
    if (city !== undefined) updates.city = city;

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'No fields to update' });
    }

    const setClauses = Object.keys(updates).map(k => `${k} = ?`).join(', ');
    const values = Object.values(updates);
    values.push(req.user.id);

    await run(`UPDATE users SET ${setClauses} WHERE id = ?`, values);

    const user = await get('SELECT id, name, email, phone, address, city, created_at FROM users WHERE id = ?', [req.user.id]);
    return res.json({ _id: user.id, username: user.name, email: user.email, phone: user.phone || '', address: user.address || '', city: user.city || '', createdAt: user.created_at });
  } catch (error) {
    console.error('[AUTH] update profile error', error.message);
    res.status(500).json({ message: 'Failed to update profile' });
  }
};

module.exports = { registerUser, loginUser, logoutUser, getProfile, updateProfile };
