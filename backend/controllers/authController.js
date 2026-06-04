const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// POST /api/auth/login
const login = async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ success: false, message: 'All fields required.' });
  }

  const isUsernameValid = username === process.env.ADMIN_USERNAME;

  // Always run bcrypt regardless of username validity — prevents timing attacks
  // that reveal whether a username exists based on response time.
  const hashToCompare =
    process.env.ADMIN_PASSWORD_HASH ||
    '$2a$12$invalidpaddinghashXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX';

  const isPasswordValid = await bcrypt.compare(password, hashToCompare);

  if (!isUsernameValid || !isPasswordValid) {
    return res.status(401).json({ success: false, message: 'Invalid credentials.' });
  }

  const token = jwt.sign(
    { username: process.env.ADMIN_USERNAME, role: 'admin' },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  res.cookie('nd_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  return res.status(200).json({ success: true, message: 'Login successful.' });
};

// POST /api/auth/logout
const logout = (_req, res) => {
  res.clearCookie('nd_token');
  return res.status(200).json({ success: true, message: 'Logged out.' });
};

// GET /api/auth/verify
const verify = (_req, res) => {
  return res.status(200).json({ success: true, message: 'Session valid.' });
};

module.exports = { login, logout, verify };
