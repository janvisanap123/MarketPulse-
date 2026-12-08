const asyncHandler = require('../utils/asyncHandler');
const authService = require('../services/authService');
const { COOKIE_NAMES } = require('../utils/constants');
const { getAuthCookieOptions, getClearAuthCookieOptions } = require('../utils/tokenUtils');
const { issueCsrfToken } = require('../middleware/csrfMiddleware');

const getCsrfToken = (req, res) => {
  const csrfToken = issueCsrfToken(req, res);
  return res.status(200).json({
    success: true,
    csrfToken,
  });
};

const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;
  const { user, token } = await authService.registerUser({ name, email, password, role });

  res.cookie(COOKIE_NAMES.AUTH, token, getAuthCookieOptions());
  issueCsrfToken(req, res);

  return res.status(201).json({
    success: true,
    message: 'Account registered successfully.',
    user,
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const { user, token } = await authService.loginUser({ email, password });

  res.cookie(COOKIE_NAMES.AUTH, token, getAuthCookieOptions());
  issueCsrfToken(req, res);

  return res.status(200).json({
    success: true,
    message: 'Signed in successfully.',
    user,
  });
});

const logout = (req, res) => {
  res.clearCookie(COOKIE_NAMES.AUTH, getClearAuthCookieOptions());
  return res.status(200).json({
    success: true,
    message: 'Signed out successfully.',
  });
};

const getMe = asyncHandler(async (req, res) => {
  const user = await authService.getCurrentUser(req.user.id);
  return res.status(200).json({
    success: true,
    user,
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const { name, email } = req.body;
  const user = await authService.updateProfile(req.user.id, { name, email });

  return res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    user,
  });
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;
  const { user, token } = await authService.changePassword(req.user.id, {
    currentPassword,
    newPassword,
    confirmPassword,
  });

  // Issue a fresh HTTP-only session cookie so current client remains signed in while older sessions are rejected
  res.cookie(COOKIE_NAMES.AUTH, token, getAuthCookieOptions());

  return res.status(200).json({
    success: true,
    message: 'Password changed successfully. Earlier sessions have been invalidated.',
    user,
  });
});

module.exports = {
  getCsrfToken,
  register,
  login,
  logout,
  getMe,
  updateProfile,
  changePassword,
};
