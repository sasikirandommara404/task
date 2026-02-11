const { Task, User, Team, Sequelize } = require('../models');
const { Op } = require('sequelize');

// Get dashboard statistics
const getStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;
    const userTeamId = req.user.teamId;

    let taskWhere = {};
    
    // Role-based task filtering
    if (userRole === 'user') {
      taskWhere.assigneeId = userId;
    } else if (userRole === 'manager') {
      taskWhere[Op.or] = [
        { teamId: userTeamId },
        { creatorId: userId }
      ];
    }
    // Admins see all

    // Get task counts by status
    const tasksByStatus = await Task.findAll({
      where: taskWhere,
      attributes: [
        'status',
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'count']
      ],
      group: ['status']
    });

    // Get task counts by priority
    const tasksByPriority = await Task.findAll({
      where: taskWhere,
      attributes: [
        'priority',
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'count']
      ],
      group: ['priority']
    });

    // Get overdue tasks count
    const overdueCount = await Task.count({
      where: {
        ...taskWhere,
        deadline: { [Op.lt]: new Date() },
        status: { [Op.ne]: 'done' }
      }
    });

    // Get upcoming deadlines (next 7 days)
    const upcomingDeadlines = await Task.findAll({
      where: {
        ...taskWhere,
        deadline: {
          [Op.between]: [new Date(), new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)]
        },
        status: { [Op.ne]: 'done' }
      },
      include: [
        { model: User, as: 'assignee', attributes: ['id', 'name'] }
      ],
      order: [['deadline', 'ASC']],
      limit: 10
    });

    // Get recent tasks
    const recentTasks = await Task.findAll({
      where: taskWhere,
      include: [
        { model: User, as: 'assignee', attributes: ['id', 'name'] },
        { model: User, as: 'creator', attributes: ['id', 'name'] }
      ],
      order: [['createdAt', 'DESC']],
      limit: 5
    });

    // Admin-specific stats
    let adminStats = null;
    if (userRole === 'admin') {
      const totalUsers = await User.count();
      const totalTeams = await Team.count();
      const usersByRole = await User.findAll({
        attributes: [
          'role',
          [Sequelize.fn('COUNT', Sequelize.col('id')), 'count']
        ],
        group: ['role']
      });

      adminStats = {
        totalUsers,
        totalTeams,
        usersByRole: usersByRole.reduce((acc, item) => {
          acc[item.role] = parseInt(item.get('count'));
          return acc;
        }, {})
      };
    }

    // Format response
    const statusCounts = tasksByStatus.reduce((acc, item) => {
      acc[item.status] = parseInt(item.get('count'));
      return acc;
    }, { todo: 0, in_progress: 0, done: 0 });

    const priorityCounts = tasksByPriority.reduce((acc, item) => {
      acc[item.priority] = parseInt(item.get('count'));
      return acc;
    }, { low: 0, medium: 0, high: 0 });

    const totalTasks = Object.values(statusCounts).reduce((a, b) => a + b, 0);

    res.json({
      summary: {
        totalTasks,
        todoCount: statusCounts.todo,
        inProgressCount: statusCounts.in_progress,
        doneCount: statusCounts.done,
        overdueCount,
        completionRate: totalTasks > 0 
          ? Math.round((statusCounts.done / totalTasks) * 100) 
          : 0
      },
      tasksByStatus: statusCounts,
      tasksByPriority: priorityCounts,
      upcomingDeadlines,
      recentTasks,
      adminStats
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ message: 'Error fetching dashboard stats', error: error.message });
  }
};

// Get user-specific task summary
const getUserTaskSummary = async (req, res) => {
  try {
    const { userId } = req.params;

    // Only admin can view other users' summaries
    if (req.user.role !== 'admin' && req.user.id !== userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const user = await User.findByPk(userId, {
      attributes: ['id', 'name', 'email', 'role']
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const tasksByStatus = await Task.findAll({
      where: { assigneeId: userId },
      attributes: [
        'status',
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'count']
      ],
      group: ['status']
    });

    const statusCounts = tasksByStatus.reduce((acc, item) => {
      acc[item.status] = parseInt(item.get('count'));
      return acc;
    }, { todo: 0, in_progress: 0, done: 0 });

    res.json({
      user,
      taskSummary: statusCounts,
      totalAssigned: Object.values(statusCounts).reduce((a, b) => a + b, 0)
    });
  } catch (error) {
    console.error('User summary error:', error);
    res.status(500).json({ message: 'Error fetching user summary', error: error.message });
  }
};

module.exports = {
  getStats,
  getUserTaskSummary
};
