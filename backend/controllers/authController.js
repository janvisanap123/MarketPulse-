const asyncHandler = require('../utils/asyncHandler');
const authService = require('../services/authService');
const { extractToken } = require('../middleware/authMiddleware');
const { clearAuthCookies, setAuthCookies, verifyAccessToken } = require('../utils/tokenUtils');

const register = asyncHandler(async (req, res) => {
  const { user, token } = await authService.registerUser(req.body);
  const csrfToken = setAuthCookies(res, token);

  res.status(201).json({
    status: 'success',
    message: 'Account registered successfully.',
    token,
    csrfToken,
    data: { user },
  });
});

const login = asyncHandler(async (req, res) => {
  const { user, token } = await authService.loginUser(req.body);
  const csrfToken = setAuthCookies(res, token);

  res.status(200).json({
    status: 'success',
    message: 'Logged in successfully.',
    token,
    csrfToken,
    data: { user },
  });
});

const logout = asyncHandler(async (req, res) => {
  const { token } = extractToken(req);
  if (token) {
    try {
      const decoded = verifyAccessToken(token);
      if (decoded?.sub) {
        await authService.logoutUser(decoded.sub);
      }
    } catch (_err) {
      // Clear cookies even if token is already expired or invalid.
    }
  }
  clearAuthCookies(res);

  res.status(200).json({
    status: 'success',
    message: 'Logged out successfully.',
  });
});

const getMe = asyncHandler(async (req, res) => {
  const user = await authService.getProfile(req.user._id);
  res.status(200).json({
    status: 'success',
    data: { user },
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const user = await authService.updateProfile(req.user._id, req.body);
  res.status(200).json({
    status: 'success',
    message: 'Profile updated successfully.',
    data: { user },
  });
});

const changePassword = asyncHandler(async (req, res) => {
  const { user, token } = await authService.changePassword(req.user._id, req.body);
  const csrfToken = setAuthCookies(res, token);

  res.status(200).json({
    status: 'success',
    message: 'Password updated successfully.',
    token,
    csrfToken,
    data: { user },
  });
});

module.exports = {
  register,
  login,
  logout,
  getMe,
  updateProfile,
  changePassword,
};
