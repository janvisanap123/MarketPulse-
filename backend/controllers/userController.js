const asyncHandler = require('../utils/asyncHandler');
const userService = require('../services/userService');

const getUsers = asyncHandler(async (req, res) => {
  const users = await userService.listUsers(req.query, req.user);
  return res.status(200).json({
    success: true,
    count: users.length,
    users,
  });
});

const getUserById = asyncHandler(async (req, res) => {
  const user = await userService.getUserById(req.params.id);
  return res.status(200).json({
    success: true,
    user,
  });
});

const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;
  const user = await userService.createUserByAdmin({ name, email, password, role });

  return res.status(201).json({
    success: true,
    message: 'User created successfully.',
    user,
  });
});

const updateUser = asyncHandler(async (req, res) => {
  const { name, email, role, isActive } = req.body;
  const user = await userService.updateUserByAdmin(
    req.params.id,
    { name, email, role, isActive },
    req.user.id
  );

  return res.status(200).json({
    success: true,
    message: 'User updated successfully.',
    user,
  });
});

const deleteUser = asyncHandler(async (req, res) => {
  const user = await userService.deleteUserByAdmin(req.params.id, req.user.id);
  return res.status(200).json({
    success: true,
    message: 'User deleted successfully.',
    user,
  });
});

module.exports = {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
};
