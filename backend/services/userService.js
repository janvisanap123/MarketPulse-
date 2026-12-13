const User = require('../models/User');
const AppError = require('../utils/AppError');
const { ROLES, ROLE_LIST } = require('../utils/constants');
const { buildPagination, escapeRegex } = require('../utils/queryHelpers');

const listUsers = async (query = {}, currentUser) => {
  const { page, limit, skip } = buildPagination(query, 100);
  const filter = {};

  if (currentUser.role === ROLES.SALES_MANAGER) {
    filter.role = ROLES.SALES_REP;
  } else if (query.role && ROLE_LIST.includes(query.role)) {
    filter.role = query.role;
  }

  if (query.isActive !== undefined && query.isActive !== '') {
    filter.isActive = query.isActive === 'true' || query.isActive === true;
  }

  if (query.search) {
    const regex = new RegExp(escapeRegex(query.search.trim()), 'i');
    filter.$or = [{ name: regex }, { email: regex }];
  }

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  return {
    users,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit) || 1,
    },
  };
};

const createUser = async ({ name, email, password, role, phone }) => {
  if (!name || !email || !password) {
    throw new AppError('Name, email, and password are required.', 400);
  }

  if (String(password).length < 8) {
    throw new AppError('Password must be at least 8 characters long.', 400);
  }

  const targetRole = role || ROLES.SALES_REP;
  if (!ROLE_LIST.includes(targetRole)) {
    throw new AppError('Invalid role selected.', 400);
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new AppError('A user with this email already exists.', 409);
  }

  const user = await User.create({
    name: String(name).trim(),
    email: normalizedEmail,
    password: String(password),
    role: targetRole,
    phone: phone ? String(phone).trim() : '',
    isActive: true,
  });

  return user;
};

const updateUserRoleOrStatus = async (targetUserId, { role, isActive }, actingUserId) => {
  const user = await User.findById(targetUserId);
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  if (role !== undefined) {
    if (!ROLE_LIST.includes(role)) {
      throw new AppError('Invalid role specified.', 400);
    }
    if (String(targetUserId) === String(actingUserId) && role !== ROLES.ADMIN) {
      throw new AppError('You cannot downgrade your own administrator role.', 400);
    }
    user.role = role;
    user.tokenVersion = (user.tokenVersion || 0) + 1;
  }

  if (isActive !== undefined) {
    if (String(targetUserId) === String(actingUserId) && !isActive) {
      throw new AppError('You cannot deactivate your own account.', 400);
    }
    user.isActive = Boolean(isActive);
    if (!user.isActive) {
      user.tokenVersion = (user.tokenVersion || 0) + 1;
    }
  }

  await user.save();
  return user;
};

module.exports = {
  listUsers,
  createUser,
  updateUserRoleOrStatus,
};
