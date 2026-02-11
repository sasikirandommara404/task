const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Task = sequelize.define('Task', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM('todo', 'in_progress', 'done'),
      defaultValue: 'todo',
      allowNull: false
    },
    priority: {
      type: DataTypes.ENUM('low', 'medium', 'high'),
      defaultValue: 'medium',
      allowNull: false
    },
    deadline: {
      type: DataTypes.DATE,
      allowNull: true
    },
    assigneeId: {
      type: DataTypes.UUID,
      allowNull: true
    },
    creatorId: {
      type: DataTypes.UUID,
      allowNull: false
    },
    teamId: {
      type: DataTypes.UUID,
      allowNull: true
    }
  }, {
    tableName: 'tasks',
    timestamps: true
  });

  return Task;
};
