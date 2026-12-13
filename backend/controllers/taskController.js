const asyncHandler = require('../utils/asyncHandler');
const taskService = require('../services/taskService');

const listTasks = asyncHandler(async (req, res) => {
  const result = await taskService.listTasks(req.query, req.user);
  res.status(200).json({
    status: 'success',
    data: result,
  });
});

const createTask = asyncHandler(async (req, res) => {
  const task = await taskService.createTask(req.body, req.user);
  res.status(201).json({
    status: 'success',
    message: 'Task created successfully.',
    data: { task },
  });
});

const updateTask = asyncHandler(async (req, res) => {
  const task = await taskService.updateTask(req.params.id, req.body, req.user);
  res.status(200).json({
    status: 'success',
    message: 'Task updated successfully.',
    data: { task },
  });
});

const deleteTask = asyncHandler(async (req, res) => {
  await taskService.deleteTask(req.params.id);
  res.status(200).json({
    status: 'success',
    message: 'Task deleted successfully.',
  });
});

module.exports = {
  listTasks,
  createTask,
  updateTask,
  deleteTask,
};
