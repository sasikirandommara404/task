require('dotenv').config();
const { sequelize, User, Team, Task, Comment } = require('../models');

const seedDatabase = async () => {
  try {
    // Sync database
    await sequelize.sync({ force: true });
    console.log('Database synced');

    // Create Admin user
    const admin = await User.create({
      email: 'admin@example.com',
      password: 'admin123',
      name: 'Admin User',
      role: 'admin'
    });
    console.log('Admin created:', admin.email);

    // Create Manager user
    const manager = await User.create({
      email: 'manager@example.com',
      password: 'manager123',
      name: 'Manager User',
      role: 'manager'
    });
    console.log('Manager created:', manager.email);

    // Create Regular users
    const user1 = await User.create({
      email: 'user1@example.com',
      password: 'user123',
      name: 'John Doe',
      role: 'user'
    });

    const user2 = await User.create({
      email: 'user2@example.com',
      password: 'user123',
      name: 'Jane Smith',
      role: 'user'
    });
    console.log('Users created');

    // Create Team
    const team = await Team.create({
      name: 'Development Team',
      description: 'Main development team',
      managerId: manager.id
    });
    console.log('Team created:', team.name);

    // Assign users to team
    await manager.update({ teamId: team.id });
    await user1.update({ teamId: team.id });
    await user2.update({ teamId: team.id });
    console.log('Users assigned to team');

    // Create Tasks
    const task1 = await Task.create({
      title: 'Setup Project Infrastructure',
      description: 'Setup the initial project infrastructure including CI/CD pipeline',
      status: 'done',
      priority: 'high',
      deadline: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      assigneeId: user1.id,
      creatorId: manager.id,
      teamId: team.id
    });

    const task2 = await Task.create({
      title: 'Implement User Authentication',
      description: 'Implement JWT-based authentication system',
      status: 'in_progress',
      priority: 'high',
      deadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      assigneeId: user1.id,
      creatorId: manager.id,
      teamId: team.id
    });

    const task3 = await Task.create({
      title: 'Design Database Schema',
      description: 'Design and implement the database schema for the application',
      status: 'todo',
      priority: 'medium',
      deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      assigneeId: user2.id,
      creatorId: manager.id,
      teamId: team.id
    });

    const task4 = await Task.create({
      title: 'Create API Documentation',
      description: 'Document all API endpoints using Swagger',
      status: 'todo',
      priority: 'low',
      deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      assigneeId: user2.id,
      creatorId: admin.id,
      teamId: team.id
    });

    const task5 = await Task.create({
      title: 'Write Unit Tests',
      description: 'Write unit tests for all core functionality',
      status: 'todo',
      priority: 'medium',
      deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      assigneeId: user1.id,
      creatorId: manager.id,
      teamId: team.id
    });
    console.log('Tasks created');

    // Create Comments
    await Comment.create({
      content: 'Great progress on this task!',
      taskId: task1.id,
      userId: manager.id
    });

    await Comment.create({
      content: 'Thanks! The infrastructure is now ready.',
      taskId: task1.id,
      userId: user1.id
    });

    await Comment.create({
      content: 'Working on the JWT implementation now.',
      taskId: task2.id,
      userId: user1.id
    });

    await Comment.create({
      content: 'Let me know if you need any help with this.',
      taskId: task2.id,
      userId: manager.id
    });
    console.log('Comments created');

    console.log('\n✅ Database seeded successfully!');
    console.log('\n📋 Sample Credentials:');
    console.log('========================');
    console.log('Admin:   admin@example.com / admin123');
    console.log('Manager: manager@example.com / manager123');
    console.log('User 1:  user1@example.com / user123');
    console.log('User 2:  user2@example.com / user123');
    console.log('========================\n');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
