const { Notification, User } = require('../models');

class NotificationService {
  // Create a notification and log mock email
  static async createNotification(userId, type, message, metadata = {}) {
    try {
      const notification = await Notification.create({
        userId,
        type,
        message,
        metadata
      });

      // Mock email notification (log to console)
      const user = await User.findByPk(userId);
      if (user) {
        console.log('='.repeat(50));
        console.log('📧 MOCK EMAIL NOTIFICATION');
        console.log('='.repeat(50));
        console.log(`To: ${user.email}`);
        console.log(`Subject: Task Management - ${type.replace(/_/g, ' ').toUpperCase()}`);
        console.log(`Message: ${message}`);
        console.log('='.repeat(50));
      }

      return notification;
    } catch (error) {
      console.error('Error creating notification:', error);
      throw error;
    }
  }

  // Notify when task is assigned
  static async notifyTaskAssigned(task, assignee, assigner) {
    const message = `You have been assigned a new task: "${task.title}" by ${assigner.name}`;
    return this.createNotification(assignee.id, 'task_assigned', message, {
      taskId: task.id,
      assignerId: assigner.id
    });
  }

  // Notify when task status is updated
  static async notifyStatusChanged(task, user, oldStatus, newStatus) {
    const message = `Task "${task.title}" status changed from ${oldStatus} to ${newStatus} by ${user.name}`;
    
    // Notify task creator if different from updater
    if (task.creatorId !== user.id) {
      await this.createNotification(task.creatorId, 'status_changed', message, {
        taskId: task.id,
        oldStatus,
        newStatus
      });
    }

    // Notify assignee if different from updater and creator
    if (task.assigneeId && task.assigneeId !== user.id && task.assigneeId !== task.creatorId) {
      await this.createNotification(task.assigneeId, 'status_changed', message, {
        taskId: task.id,
        oldStatus,
        newStatus
      });
    }
  }

  // Notify when comment is added
  static async notifyCommentAdded(task, comment, commenter) {
    const message = `${commenter.name} commented on task "${task.title}"`;
    
    // Notify task creator if different from commenter
    if (task.creatorId !== commenter.id) {
      await this.createNotification(task.creatorId, 'comment_added', message, {
        taskId: task.id,
        commentId: comment.id
      });
    }

    // Notify assignee if different from commenter and creator
    if (task.assigneeId && task.assigneeId !== commenter.id && task.assigneeId !== task.creatorId) {
      await this.createNotification(task.assigneeId, 'comment_added', message, {
        taskId: task.id,
        commentId: comment.id
      });
    }
  }

  // Get user notifications
  static async getUserNotifications(userId, limit = 20) {
    return Notification.findAll({
      where: { userId },
      order: [['createdAt', 'DESC']],
      limit
    });
  }

  // Mark notification as read
  static async markAsRead(notificationId, userId) {
    const notification = await Notification.findOne({
      where: { id: notificationId, userId }
    });
    
    if (notification) {
      notification.read = true;
      await notification.save();
    }
    
    return notification;
  }

  // Mark all notifications as read
  static async markAllAsRead(userId) {
    return Notification.update(
      { read: true },
      { where: { userId, read: false } }
    );
  }
}

module.exports = NotificationService;
