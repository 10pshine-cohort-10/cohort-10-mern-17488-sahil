import jwt from 'jsonwebtoken';
import AppError from '../errors/AppError.js';

const AUTH_COOKIE_NAME = 'token';

function authMiddleware(req, res, next) {
  const token = req.cookies?.[AUTH_COOKIE_NAME];

  if (!token) {
    return next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.sub };
    next();
  } catch {
    next(new AppError('Invalid or expired token', 401, 'UNAUTHORIZED'));
  }
}

export { AUTH_COOKIE_NAME };
export default authMiddleware;
