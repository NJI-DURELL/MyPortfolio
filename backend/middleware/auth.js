const jwt = require('jsonwebtoken');

const protect = (req, res, next) => {
  const token = req.cookies?.nd_token;

  if (!token) {
    return res.status(401).json({ success: false, message: 'Access denied. No session found.' });
  }

  try {
    req.admin = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.clearCookie('nd_token');
    return res.status(401).json({ success: false, message: 'Session invalid or expired.' });
  }
};

module.exports = { protect };
