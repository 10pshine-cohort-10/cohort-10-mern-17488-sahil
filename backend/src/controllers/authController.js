import authService from '../services/authService.js';
import { AUTH_COOKIE_NAME } from '../middlewares/authMiddleware.js';

function getCookieOptions(maxAge) {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge,
  };
}

async function register(req, res) {
  const user = await authService.register(req.body);

  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    data: user,
  });
}

async function login(req, res) {
  const { user, token, maxAgeMs } = await authService.login(req.body);

  res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions(maxAgeMs));

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: user,
  });
}

async function me(req, res) {
  const user = await authService.getCurrentUser(req.user.id);

  res.status(200).json({
    success: true,
    data: user,
  });
}

function logout(req, res) {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });

  res.status(200).json({
    success: true,
    message: 'Logout successful',
  });
}

export default {
  register,
  login,
  me,
  logout,
};
