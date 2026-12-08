const User = require('../models/User');
const AppError = require('../utils/AppError');
const { ALL_ROLES, USER_ROLES } = require('../utils/constants');
const { validatePasswordStrength } = require('./authService');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const listUsers = async ({ role, isActive, search }, requester) => {
  const filter = {};

  if (requester.role === USER_ROLES.SALES_MANAGER) {
    filter.role = { $in: [USER_ROLES.SALES_MANAGER, USER_ROLES.SALES_REPRESENTATIVE] };
  } else if (role && ALL_ROLES.includes(role)) {
    filter.role = role;
  }

  if (isActive === 'true' || isActive === true) {
    filter.isActive = true;
  } else if (isActive === 'false' || isActive === false) {
    filter.isActive = false;
  }

  if (search && typeof search === 'string' && search.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    filter.$or = [{ name: regex }, { email: regex }];
  }

  const users = await User.find(filter).sort({ createdAt: -1 });
  return users.map((user) => user.toSafeJSON());
};

const getUserById = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found.', 404);
  }
  return user.toSafeJSON();
};

const createUserByAdmin = async ({ name, email, password, role }) => {
  const fieldErrors = {};

  const trimmedName = typeof name === 'string' ? name.trim() : '';
  if (!trimmedName || trimmedName.length < 2) {
    fieldErrors.name = 'Full name must be at least 2 characters.';
  }

  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (!normalizedEmail || !EMAIL_REGEX.test(normalizedEmail)) {
    fieldErrors.email = 'Please provide a valid email address.';
  }

  const passwordError = validatePasswordStrength(password);
  if (passwordError) {
    fieldErrors.password = passwordError;
  }

  if (!role || !ALL_ROLES.includes(role)) {
    fieldErrors.role = 'Please select a valid user role.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    throw new AppError('Validation failed.', 400, fieldErrors);
  }

  const existing = await User.findOne({ email: normalizedEmail }).lean();
  if (existing) {
    throw new AppError('An account with this email address already exists.', 409, {
      email: 'An account with this email address already exists.',
    });
  }

  const user = await User.create({
    name: trimmedName,
    email: normalizedEmail,
    password,
    role,
  });

  return user.toSafeJSON();
};

const updateUserByAdmin = async (targetUserId, { name, email, role, isActive }, requesterId) => {
  const user = await User.findById(targetUserId);
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  const fieldErrors = {};

  if (name !== undefined) {
    const trimmedName = typeof name === 'string' ? name.trim() : '';
    if (trimmedName.length < 2 || trimmedName.length > 80) {
      fieldErrors.name = 'Name must be between 2 and 80 characters.';
    } else {
      user.name = trimmedName;
    }
  }

  if (email !== undefined) {
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      fieldErrors.email = 'Please provide a valid email address.';
    } else {
      const duplicate = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: targetUserId },
      }).lean();
      if (duplicate) {
        fieldErrors.email = 'An account with this email address already exists.';
      } else {
        user.email = normalizedEmail;
      }
    }
  }

  if (role !== undefined) {
    if (!ALL_ROLES.includes(role)) {
      fieldErrors.role = 'Invalid role specified.';
    } else if (targetUserId === requesterId && role !== USER_ROLES.ADMIN) {
      throw new AppError('Administrators cannot remove their own admin role.', 400);
    } else {
      user.role = role;
    }
  }

  if (isActive !== undefined) {
    if (targetUserId === requesterId && isActive === false) {
      throw new AppError('Administrators cannot deactivate their own account.', 400);
    }
    user.isActive = Boolean(isActive);
  }

  if (Object.keys(fieldErrors).length > 0) {
    const hasEmailConflict = fieldErrors.email && fieldErrors.email.includes('already exists');
    throw new AppError('Validation failed.', hasEmailConflict ? 409 : 400, fieldErrors);
  }

  await user.save();
  return user.toSafeJSON();
};

const deleteUserByAdmin = async (targetUserId, requesterId) => {
  if (targetUserId === requesterId) {
    throw new AppError('Administrators cannot delete their own account.', 400);
  }

  const deleted = await User.findByIdAndDelete(targetUserId);
  if (!deleted) {
    throw new AppError('User not found.', 404);
  }

  return deleted.toSafeJSON();
};

module.exports = {
  listUsers,
  getUserById,
  createUserByAdmin,
  updateUserByAdmin,
  deleteUserByAdmin,
};
