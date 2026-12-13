const asyncHandler = require('../utils/asyncHandler');
const userService = require('../services/userService');

const listUsers = asyncHandler(async (req, res) => {
  const result = await userService.listUsers(req.query, req.user);
  res.status(200).json({
    status: 'success',
    data: result,
  });
});

const createUser = asyncHandler(async (req, res) => {
  const user = await userService.createUser(req.body);
  res.status(201).json({
    status: 'success',
    message: 'User created successfully.',
    data: { user },
  });
});

const updateUser = asyncHandler(async (req, res) => {
  const user = await userService.updateUserRoleOrStatus(req.params.id, req.body, req.user._id);
  res.status(200).json({
    status: 'success',
    message: 'User updated successfully.',
    data: { user },
  });
});

module.exports = {
  listUsers,
  createUser,
  updateUser,
};
