const { Task, User, Team, Comment } = require('../models');
const { Op } = require('sequelize');
const NotificationService = require('../services/notification.service');

// Get all tasks (filtered by role)
const getAllTasks = async (req, res) => {
  try {
    const { status, priority, assigneeId, teamId, deadline, search } = req.query;
    
    const where = {};
    
    // Role-based filtering
    if (req.user.role === 'user') {
      // Users see only their assigned tasks
      where.assigneeId = req.user.id;
    } else if (req.user.role === 'manager') {
      // Managers see their team's tasks and tasks they created
      where[Op.or] = [
        { teamId: req.user.teamId },
        { creatorId: req.user.id }
      ];
    }
    // Admins see all tasks

    // Apply filters
    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (assigneeId) where.assigneeId = assigneeId;
    if (teamId) where.teamId = teamId;
    if (search) {
      where.title = { [Op.iLike]: `%${search}%` };
    }
    if (deadline) {
      where.deadline = { [Op.lte]: new Date(deadline) };
    }

    const tasks = await Task.findAll({
      where,
      include: [
        { model: User, as: 'assignee', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'creator', attributes: ['id', 'name', 'email'] },
        { model: Team, as: 'team', attributes: ['id', 'name'] }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(tasks);
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ message: 'Error fetching tasks', error: error.message });
  }
};

// Get task by ID
const getTaskById = async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id, {
      include: [
        { model: User, as: 'assignee', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'creator', attributes: ['id', 'name', 'email'] },
        { model: Team, as: 'team', attributes: ['id', 'name'] },
        { 
          model: Comment, 
          as: 'comments',
          include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }],
          order: [['createdAt', 'ASC']]
        }
      ]
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check authorization
    if (req.user.role === 'user' && task.assigneeId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to view this task' });
    }

    res.json(task);
  } catch (error) {
    console.error('Get task error:', error);
    res.status(500).json({ message: 'Error fetching task', error: error.message });
  }
};

// Create task (Admin/Manager)
const createTask = async (req, res) => {
  try {
    const { title, description, status, priority, deadline, assigneeId, teamId } = req.body;

    // Validate assignee if provided
    if (assigneeId) {
      const assignee = await User.findByPk(assigneeId);
      if (!assignee) {
        return res.status(404).json({ message: 'Assignee not found' });
      }
    }

    // For managers, use their team if not specified
    let taskTeamId = teamId;
    if (req.user.role === 'manager' && !teamId) {
      taskTeamId = req.user.teamId;
    }

    const task = await Task.create({
      title,
      description,
      status: status || 'todo',
      priority: priority || 'medium',
      deadline,
      assigneeId,
      creatorId: req.user.id,
      teamId: taskTeamId
    });

    // Send notification to assignee
    if (assigneeId && assigneeId !== req.user.id) {
      const assignee = await User.findByPk(assigneeId);
      await NotificationService.notifyTaskAssigned(task, assignee, req.user);
    }

    const taskWithRelations = await Task.findByPk(task.id, {
      include: [
        { model: User, as: 'assignee', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'creator', attributes: ['id', 'name', 'email'] },
        { model: Team, as: 'team', attributes: ['id', 'name'] }
      ]
    });

    res.status(201).json({ message: 'Task created', task: taskWithRelations });
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ message: 'Error creating task', error: error.message });
  }
};

// Update task
const updateTask = async (req, res) => {
  try {
    const { title, description, status, priority, deadline, assigneeId, teamId } = req.body;
    const { id } = req.params;

    const task = await Task.findByPk(id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check authorization
    const canEdit = 
      req.user.role === 'admin' ||
      task.creatorId === req.user.id ||
      (req.user.role === 'manager' && task.teamId === req.user.teamId) ||
      task.assigneeId === req.user.id;

    if (!canEdit) {
      return res.status(403).json({ message: 'Not authorized to update this task' });
    }

    // Users can only update status
    if (req.user.role === 'user' && task.assigneeId === req.user.id) {
      if (title || description || priority || deadline || assigneeId || teamId) {
        return res.status(403).json({ message: 'Users can only update task status' });
      }
    }

    const oldStatus = task.status;

    // Update fields
    if (title) task.title = title;
    if (description !== undefined) task.description = description;
    if (status) task.status = status;
    if (priority) task.priority = priority;
    if (deadline !== undefined) task.deadline = deadline;
    
    // Handle assignee change (Admin/Manager only)
    if (assigneeId !== undefined && req.user.role !== 'user') {
      const oldAssigneeId = task.assigneeId;
      task.assigneeId = assigneeId;
      
      // Notify new assignee
      if (assigneeId && assigneeId !== oldAssigneeId && assigneeId !== req.user.id) {
        const assignee = await User.findByPk(assigneeId);
        await NotificationService.notifyTaskAssigned(task, assignee, req.user);
      }
    }

    if (teamId !== undefined && req.user.role !== 'user') {
      task.teamId = teamId;
    }

    await task.save();

    // Notify status change
    if (status && status !== oldStatus) {
      await NotificationService.notifyStatusChanged(task, req.user, oldStatus, status);
    }

    const updatedTask = await Task.findByPk(id, {
      include: [
        { model: User, as: 'assignee', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'creator', attributes: ['id', 'name', 'email'] },
        { model: Team, as: 'team', attributes: ['id', 'name'] }
      ]
    });

    res.json({ message: 'Task updated', task: updatedTask });
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ message: 'Error updating task', error: error.message });
  }
};

// Delete task (Admin/Manager/Creator)
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check authorization
    const canDelete = 
      req.user.role === 'admin' ||
      task.creatorId === req.user.id ||
      (req.user.role === 'manager' && task.teamId === req.user.teamId);

    if (!canDelete) {
      return res.status(403).json({ message: 'Not authorized to delete this task' });
    }

    await task.destroy();
    res.json({ message: 'Task deleted' });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ message: 'Error deleting task', error: error.message });
  }
};

module.exports = {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask
};
