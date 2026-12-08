const User = require('../models/User');
const AppError = require('../utils/AppError');
const { ALL_ROLES, PUBLIC_REGISTER_ROLE, USER_ROLES } = require('../utils/constants');
const { signAccessToken } = require('../utils/tokenUtils');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validatePasswordStrength = (password) => {
  if (!password || typeof password !== 'string') {
    return 'Password is required.';
  }
  if (password.length < 8) {
    return 'Password must be at least 8 characters long.';
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return 'Password must include at least one letter and one number.';
  }
  return null;
};

const normalizeEmail = (email) => (typeof email === 'string' ? email.trim().toLowerCase() : '');

const registerUser = async ({ name, email, password, role }) => {
  const fieldErrors = {};

  const trimmedName = typeof name === 'string' ? name.trim() : '';
  if (!trimmedName || trimmedName.length < 2) {
    fieldErrors.name = 'Full name must be at least 2 characters.';
  }

  const normalizedEmail = normalizeEmail(email);
  if (!normalizedEmail || !EMAIL_REGEX.test(normalizedEmail)) {
    fieldErrors.email = 'Please provide a valid email address.';
  }

  const passwordError = validatePasswordStrength(password);
  if (passwordError) {
    fieldErrors.password = passwordError;
  }

  if (Object.keys(fieldErrors).length > 0) {
    throw new AppError('Please fix the validation errors and try again.', 400, fieldErrors);
  }

  // Enforce strict role security on public registration
  let assignedRole = PUBLIC_REGISTER_ROLE;
  if (role !== undefined && role !== null && role !== '') {
    if (!ALL_ROLES.includes(role)) {
      throw new AppError('Invalid role specified.', 400, {
        role: 'Selected role is not recognized.',
      });
    }
    if (role !== PUBLIC_REGISTER_ROLE) {
      throw new AppError(
        'Public registration does not allow assigning privileged roles. Contact an administrator.',
        403,
        { role: 'Privileged roles can only be assigned by an administrator.' }
      );
    }
    assignedRole = role;
  }

  const existingUser = await User.findOne({ email: normalizedEmail }).lean();
  if (existingUser) {
    throw new AppError('An account with this email address already exists.', 409, {
      email: 'An account with this email address already exists.',
    });
  }

  const user = await User.create({
    name: trimmedName,
    email: normalizedEmail,
    password,
    role: assignedRole,
  });

  const token = signAccessToken(user);
  return {
    user: user.toSafeJSON(),
    token,
  };
};

const loginUser = async ({ email, password }) => {
  const normalizedEmail = normalizeEmail(email);

  if (!normalizedEmail || !EMAIL_REGEX.test(normalizedEmail) || !password || typeof password !== 'string') {
    throw new AppError('Please provide a valid email address and password.', 400);
  }

  const user = await User.findOne({ email: normalizedEmail }).select('+password +tokenVersion');
  if (!user || !user.isActive) {
    throw new AppError('Invalid email or password.', 401);
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new AppError('Invalid email or password.', 401);
  }

  const token = signAccessToken(user);
  return {
    user: user.toSafeJSON(),
    token,
  };
};

const getCurrentUser = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User account not found.', 404);
  }
  return user.toSafeJSON();
};

const updateProfile = async (userId, { name, email }) => {
  const fieldErrors = {};
  const updates = {};

  if (name !== undefined) {
    const trimmedName = typeof name === 'string' ? name.trim() : '';
    if (trimmedName.length < 2 || trimmedName.length > 80) {
      fieldErrors.name = 'Name must be between 2 and 80 characters.';
    } else {
      updates.name = trimmedName;
    }
  }

  if (email !== undefined) {
    const normalizedEmail = normalizeEmail(email);
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      fieldErrors.email = 'Please provide a valid email address.';
    } else {
      updates.email = normalizedEmail;
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    throw new AppError('Validation failed. Please review your profile details.', 400, fieldErrors);
  }

  if (Object.keys(updates).length === 0) {
    throw new AppError('Provide at least one field (name or email) to update.', 400);
  }

  if (updates.email) {
    const duplicate = await User.findOne({
      email: updates.email,
      _id: { $ne: userId },
    }).lean();
    if (duplicate) {
      throw new AppError('An account with this email address already exists.', 409, {
        email: 'This email address is already in use.',
      });
    }
  }

  const updatedUser = await User.findByIdAndUpdate(userId, updates, {
    new: true,
    runValidators: true,
  });

  if (!updatedUser) {
    throw new AppError('User account not found.', 404);
  }

  return updatedUser.toSafeJSON();
};

const changePassword = async (userId, { currentPassword, newPassword, confirmPassword }) => {
  const fieldErrors = {};

  if (!currentPassword || typeof currentPassword !== 'string') {
    fieldErrors.currentPassword = 'Current password is required.';
  }

  const strengthError = validatePasswordStrength(newPassword);
  if (strengthError) {
    fieldErrors.newPassword = strengthError;
  }

  if (confirmPassword !== undefined && newPassword !== confirmPassword) {
    fieldErrors.confirmPassword = 'New password and confirmation do not match.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    throw new AppError('Password validation failed.', 400, fieldErrors);
  }

  const user = await User.findById(userId).select('+password +tokenVersion');
  if (!user) {
    throw new AppError('User account not found.', 404);
  }

  const isCurrentValid = await user.comparePassword(currentPassword);
  if (!isCurrentValid) {
    throw new AppError('Current password is incorrect.', 401, {
      currentPassword: 'Current password is incorrect.',
    });
  }

  const isSameAsCurrent = await user.comparePassword(newPassword);
  if (isSameAsCurrent) {
    throw new AppError('New password must be different from your current password.', 400, {
      newPassword: 'New password must be different from your current password.',
    });
  }

  user.password = newPassword;
  await user.save();

  const refreshedToken = signAccessToken(user);
  return {
    user: user.toSafeJSON(),
    token: refreshedToken,
  };
};

/**
 * Safely creates an initial admin account if environment bootstrap variables are provided
 * and no admin user currently exists in the database.
 */
const bootstrapAdminIfConfigured = async ({ name, email, password }) => {
  const normalizedEmail = normalizeEmail(email);
  if (!normalizedEmail || !password) {
    return { created: false, reason: 'Bootstrap credentials not configured' };
  }

  const existingAdmin = await User.findOne({ role: USER_ROLES.ADMIN }).lean();
  if (existingAdmin) {
    return { created: false, reason: 'Admin user already exists' };
  }

  const existingByEmail = await User.findOne({ email: normalizedEmail }).lean();
  if (existingByEmail) {
    return { created: false, reason: 'Bootstrap email already registered' };
  }

  const passwordError = validatePasswordStrength(password);
  if (passwordError) {
    throw new AppError(`Invalid ADMIN_BOOTSTRAP_PASSWORD: ${passwordError}`, 400);
  }

  const adminUser = await User.create({
    name: (name || 'System Administrator').trim(),
    email: normalizedEmail,
    password,
    role: USER_ROLES.ADMIN,
  });

  return { created: true, user: adminUser.toSafeJSON() };
};

module.exports = {
  registerUser,
  loginUser,
  getCurrentUser,
  updateProfile,
  changePassword,
  bootstrapAdminIfConfigured,
  validatePasswordStrength,
};
