const { Sequelize } = require('sequelize');
const config = require('../config/database');

const env = process.env.NODE_ENV || 'development';
const dbConfig = config[env];

const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  {
    host: dbConfig.host,
    port: dbConfig.port,
    dialect: dbConfig.dialect,
    logging: dbConfig.logging
  }
);

// Import models
const User = require('./User')(sequelize);
const Team = require('./Team')(sequelize);
const Task = require('./Task')(sequelize);
const Comment = require('./Comment')(sequelize);
const Notification = require('./Notification')(sequelize);

// Define associations
// User - Team associations
User.belongsTo(Team, { foreignKey: 'teamId', as: 'team' });
Team.hasMany(User, { foreignKey: 'teamId', as: 'members' });
Team.belongsTo(User, { foreignKey: 'managerId', as: 'manager' });

// Task associations
Task.belongsTo(User, { foreignKey: 'assigneeId', as: 'assignee' });
Task.belongsTo(User, { foreignKey: 'creatorId', as: 'creator' });
Task.belongsTo(Team, { foreignKey: 'teamId', as: 'team' });
User.hasMany(Task, { foreignKey: 'assigneeId', as: 'assignedTasks' });
User.hasMany(Task, { foreignKey: 'creatorId', as: 'createdTasks' });
Team.hasMany(Task, { foreignKey: 'teamId', as: 'tasks' });

// Comment associations
Comment.belongsTo(Task, { foreignKey: 'taskId', as: 'task' });
Comment.belongsTo(User, { foreignKey: 'userId', as: 'user' });
Task.hasMany(Comment, { foreignKey: 'taskId', as: 'comments' });
User.hasMany(Comment, { foreignKey: 'userId', as: 'comments' });

// Notification associations
Notification.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasMany(Notification, { foreignKey: 'userId', as: 'notifications' });

module.exports = {
  sequelize,
  Sequelize,
  User,
  Team,
  Task,
  Comment,
  Notification
};
