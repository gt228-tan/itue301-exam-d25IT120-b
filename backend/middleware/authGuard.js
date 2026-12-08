const jwt = require('jsonwebtoken');

/**
 * Verifies Bearer JWT from the Authorization header and attaches
 * req.user = { id, role }. Returns 401 if missing, invalid, or expired.
 */
function authGuard(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required: missing Bearer token',
    });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required: empty Bearer token',
    });
  }

  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({
        success: false,
        message: 'Server configuration error',
      });
    }

    const decoded = jwt.verify(token, secret);
    req.user = {
      id: decoded.id,
      role: decoded.role,
    };
    return next();
  } catch (err) {
    const message =
      err.name === 'TokenExpiredError'
        ? 'Session expired: please log in again'
        : 'Invalid authentication token';
    return res.status(401).json({
      success: false,
      message,
    });
  }
}

module.exports = authGuard;
