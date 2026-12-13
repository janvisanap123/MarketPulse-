const User = require('../models/User');
const AppError = require('../utils/AppError');
const { ROLES } = require('../utils/constants');
const { signAccessToken } = require('../utils/tokenUtils');

const registerUser = async ({ name, email, password, phone }) => {
  if (!name || !email || !password) {
    throw new AppError('Name, email, and password are required.', 400);
  }

  if (String(password).length < 8) {
    throw new AppError('Password must be at least 8 characters long.', 400);
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const user = await User.create({
    name: String(name).trim(),
    email: normalizedEmail,
    password: String(password),
    phone: phone ? String(phone).trim() : '',
    role: ROLES.SALES_REP,
    isActive: true,
  });

  const token = signAccessToken(user);
  return { user, token };
};

const loginUser = async ({ email, password }) => {
  if (!email || !password) {
    throw new AppError('Email and password are required.', 400);
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+password');

  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }

  if (!user.isActive) {
    throw new AppError('Your account has been deactivated. Contact an administrator.', 403);
  }

  const isPasswordValid = await user.comparePassword(String(password));
  if (!isPasswordValid) {
    throw new AppError('Invalid email or password.', 401);
  }

  user.lastLoginAt = new Date();
  await user.save();

  const token = signAccessToken(user);
  const safeUser = user.toJSON();
  return { user: safeUser, token };
};

const logoutUser = async (userId) => {
  if (!userId) {
    return;
  }
  await User.findByIdAndUpdate(userId, { $inc: { tokenVersion: 1 } });
};

const getProfile = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User account not found.', 404);
  }
  return user;
};

const updateProfile = async (userId, { name, phone }) => {
  const updates = {};
  if (name !== undefined) {
    if (!String(name).trim()) {
      throw new AppError('Name cannot be empty.', 400);
    }
    updates.name = String(name).trim();
  }
  if (phone !== undefined) {
    updates.phone = String(phone).trim();
  }

  const user = await User.findByIdAndUpdate(userId, updates, {
    new: true,
    runValidators: true,
  });

  if (!user) {
    throw new AppError('User account not found.', 404);
  }

  return user;
};

const changePassword = async (userId, { currentPassword, newPassword }) => {
  if (!currentPassword || !newPassword) {
    throw new AppError('Current password and new password are required.', 400);
  }

  if (String(newPassword).length < 8) {
    throw new AppError('New password must be at least 8 characters long.', 400);
  }

  const user = await User.findById(userId).select('+password');
  if (!user) {
    throw new AppError('User account not found.', 404);
  }

  const matches = await user.comparePassword(String(currentPassword));
  if (!matches) {
    throw new AppError('Current password is incorrect.', 401);
  }

  user.password = String(newPassword);
  user.tokenVersion = (user.tokenVersion || 0) + 1;
  await user.save();

  const token = signAccessToken(user);
  return { user: user.toJSON(), token };
};

module.exports = {
  registerUser,
  loginUser,
  logoutUser,
  getProfile,
  updateProfile,
  changePassword,
};
