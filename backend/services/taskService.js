const Task = require('../models/Task');
const User = require('../models/User');
const Company = require('../models/Company');
const Lead = require('../models/Lead');
const AppError = require('../utils/AppError');
const { ROLES, TASK_PRIORITIES, TASK_STATUSES } = require('../utils/constants');
const { buildPagination, isValidObjectId } = require('../utils/queryHelpers');
const { createNotification } = require('./notificationService');

const syncOverdueTasks = async (scopedUserId = null) => {
  const now = new Date();
  const overdueFilter = {
    dueDate: { $lt: now },
    status: { $in: ['Pending', 'In Progress'] },
  };

  if (scopedUserId) {
    overdueFilter.assignedTo = scopedUserId;
  }

  const overdueTasks = await Task.find(overdueFilter);
  if (overdueTasks.length === 0) {
    return 0;
  }

  const ids = overdueTasks.map((t) => t._id);
  await Task.updateMany(
    { _id: { $in: ids } },
    { $set: { status: 'Overdue' } }
  );

  for (const task of overdueTasks) {
    if (!task.dueNotifiedAt) {
      await createNotification({
        user: task.assignedTo,
        type: 'task_due',
        title: 'Task Overdue',
        message: `Task "${task.title}" passed its due date and is now Overdue.`,
        relatedModel: 'Task',
        relatedId: task._id,
      });
      await Task.findByIdAndUpdate(task._id, { dueNotifiedAt: now });
    }
  }

  return overdueTasks.length;
};

const listTasks = async (query = {}, currentUser) => {
  const scopedUser = currentUser.role === ROLES.SALES_REP ? currentUser._id : null;
  await syncOverdueTasks(scopedUser);

  const { page, limit, skip } = buildPagination(query, 100);
  const filter = {};

  if (currentUser.role === ROLES.SALES_REP) {
    filter.assignedTo = currentUser._id;
  } else if (query.assignedTo && isValidObjectId(query.assignedTo)) {
    filter.assignedTo = query.assignedTo;
  }

  if (query.status && TASK_STATUSES.includes(query.status)) {
    filter.status = query.status;
  }

  if (query.priority && TASK_PRIORITIES.includes(query.priority)) {
    filter.priority = query.priority;
  }

  const [tasks, total] = await Promise.all([
    Task.find(filter)
      .populate('assignedTo', 'name email role')
      .populate('assignedBy', 'name email')
      .populate('company', 'name intentLevel intentScore')
      .populate('lead', 'title stage')
      .sort({ dueDate: 1, createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Task.countDocuments(filter),
  ]);

  return {
    tasks,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit) || 1,
    },
  };
};

const createTask = async (payload, currentUser) => {
  const assignedToId =
    currentUser.role === ROLES.SALES_REP ? currentUser._id : payload.assignedTo || currentUser._id;

  if (!isValidObjectId(assignedToId)) {
    throw new AppError('Invalid assignee ID.', 400);
  }
  const assignee = await User.findById(assignedToId).select('_id isActive');
  if (!assignee || !assignee.isActive) {
    throw new AppError('Task assignee not found or inactive.', 404);
  }

  if (payload.company) {
    if (!isValidObjectId(payload.company)) {
      throw new AppError('Invalid company ID.', 400);
    }
    const companyExists = await Company.exists({ _id: payload.company });
    if (!companyExists) {
      throw new AppError('Referenced company not found.', 404);
    }
  }

  if (payload.lead) {
    if (!isValidObjectId(payload.lead)) {
      throw new AppError('Invalid lead ID.', 400);
    }
    const leadExists = await Lead.exists({ _id: payload.lead });
    if (!leadExists) {
      throw new AppError('Referenced lead not found.', 404);
    }
  }

  const dueDate = new Date(payload.dueDate);
  if (Number.isNaN(dueDate.getTime())) {
    throw new AppError('Valid due date is required.', 400);
  }

  let initialStatus = payload.status || 'Pending';
  if (initialStatus !== 'Completed' && dueDate < new Date()) {
    initialStatus = 'Overdue';
  }

  const task = await Task.create({
    title: payload.title,
    description: payload.description || '',
    assignedTo: assignedToId,
    assignedBy: currentUser._id,
    company: payload.company || null,
    lead: payload.lead || null,
    dueDate,
    priority: payload.priority || 'Medium',
    status: initialStatus,
    completedAt: initialStatus === 'Completed' ? new Date() : null,
  });

  if (String(assignedToId) !== String(currentUser._id)) {
    await createNotification({
      user: assignedToId,
      type: 'task_assigned',
      title: 'New Follow-Up Task Assigned',
      message: `You were assigned "${task.title}" due on ${dueDate.toISOString().slice(0, 10)}.`,
      relatedModel: 'Task',
      relatedId: task._id,
    });
  }

  return Task.findById(task._id)
    .populate('assignedTo', 'name email role')
    .populate('assignedBy', 'name email')
    .populate('company', 'name intentLevel intentScore')
    .populate('lead', 'title stage');
};

const updateTask = async (taskId, payload, currentUser) => {
  const task = await Task.findById(taskId);
  if (!task) {
    throw new AppError('Task not found.', 404);
  }

  const isRep = currentUser.role === ROLES.SALES_REP;
  if (isRep && String(task.assignedTo) !== String(currentUser._id)) {
    throw new AppError('You can only update tasks assigned to you.', 403);
  }

  if (!isRep && payload.assignedTo && String(payload.assignedTo) !== String(task.assignedTo)) {
    if (!isValidObjectId(payload.assignedTo)) {
      throw new AppError('Invalid assignee ID.', 400);
    }
    const assignee = await User.findById(payload.assignedTo).select('_id isActive');
    if (!assignee || !assignee.isActive) {
      throw new AppError('Assignee not found or inactive.', 404);
    }
    task.assignedTo = payload.assignedTo;
    await createNotification({
      user: payload.assignedTo,
      type: 'task_assigned',
      title: 'Task Assigned to You',
      message: `Task "${task.title}" was assigned to you.`,
      relatedModel: 'Task',
      relatedId: task._id,
    });
  }

  if (payload.title !== undefined && !isRep) task.title = payload.title;
  if (payload.description !== undefined) task.description = payload.description;
  if (payload.priority !== undefined && !isRep) task.priority = payload.priority;
  if (payload.dueDate !== undefined && !isRep) {
    const parsedDue = new Date(payload.dueDate);
    if (Number.isNaN(parsedDue.getTime())) {
      throw new AppError('Invalid due date.', 400);
    }
    task.dueDate = parsedDue;
  }

  if (payload.status !== undefined) {
    if (!TASK_STATUSES.includes(payload.status)) {
      throw new AppError('Invalid task status.', 400);
    }
    task.status = payload.status;
    task.completedAt = payload.status === 'Completed' ? new Date() : null;
  }

  await task.save();

  return Task.findById(task._id)
    .populate('assignedTo', 'name email role')
    .populate('assignedBy', 'name email')
    .populate('company', 'name intentLevel intentScore')
    .populate('lead', 'title stage');
};

const deleteTask = async (taskId) => {
  const task = await Task.findById(taskId);
  if (!task) {
    throw new AppError('Task not found.', 404);
  }
  await task.deleteOne();
  return { deleted: true };
};

module.exports = {
  syncOverdueTasks,
  listTasks,
  createTask,
  updateTask,
  deleteTask,
};
