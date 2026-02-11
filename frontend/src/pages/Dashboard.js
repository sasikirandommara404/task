import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { dashboardAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user, isAdmin } = useAuth();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await dashboardAPI.getStats();
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="dashboard">
      <div className="page-header">
        <h1>Welcome back, {user?.name}!</h1>
        <p>Here's what's happening with your tasks</p>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">📋</div>
          <div className="stat-info">
            <span className="stat-value">{stats?.summary?.totalTasks || 0}</span>
            <span className="stat-label">Total Tasks</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon yellow">⏳</div>
          <div className="stat-info">
            <span className="stat-value">{stats?.summary?.todoCount || 0}</span>
            <span className="stat-label">To Do</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon purple">🔄</div>
          <div className="stat-info">
            <span className="stat-value">{stats?.summary?.inProgressCount || 0}</span>
            <span className="stat-label">In Progress</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">✅</div>
          <div className="stat-info">
            <span className="stat-value">{stats?.summary?.doneCount || 0}</span>
            <span className="stat-label">Completed</span>
          </div>
        </div>
      </div>

      {/* Progress and Overdue */}
      <div className="dashboard-row">
        <div className="card progress-card">
          <h3>Completion Rate</h3>
          <div className="progress-circle">
            <svg viewBox="0 0 36 36">
              <path
                className="circle-bg"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className="circle-progress"
                strokeDasharray={`${stats?.summary?.completionRate || 0}, 100`}
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <span className="progress-value">{stats?.summary?.completionRate || 0}%</span>
          </div>
        </div>

        <div className="card overdue-card">
          <h3>⚠️ Overdue Tasks</h3>
          <div className="overdue-count">{stats?.summary?.overdueCount || 0}</div>
          <p>Tasks past their deadline</p>
        </div>
      </div>

      {/* Recent Tasks and Upcoming Deadlines */}
      <div className="dashboard-row">
        <div className="card">
          <div className="card-header">
            <h3>Recent Tasks</h3>
            <Link to="/tasks" className="btn btn-outline">View All</Link>
          </div>
          <div className="task-list">
            {stats?.recentTasks?.length > 0 ? (
              stats.recentTasks.map(task => (
                <Link to={`/tasks/${task.id}`} key={task.id} className="task-item">
                  <div className="task-info">
                    <span className="task-title">{task.title}</span>
                    <span className="task-assignee">{task.assignee?.name || 'Unassigned'}</span>
                  </div>
                  <span className={`badge badge-${task.status}`}>
                    {task.status.replace('_', ' ')}
                  </span>
                </Link>
              ))
            ) : (
              <p className="no-data">No tasks yet</p>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>📅 Upcoming Deadlines</h3>
          </div>
          <div className="deadline-list">
            {stats?.upcomingDeadlines?.length > 0 ? (
              stats.upcomingDeadlines.map(task => (
                <Link to={`/tasks/${task.id}`} key={task.id} className="deadline-item">
                  <div className="deadline-info">
                    <span className="task-title">{task.title}</span>
                    <span className="task-assignee">{task.assignee?.name || 'Unassigned'}</span>
                  </div>
                  <span className="deadline-date">{formatDate(task.deadline)}</span>
                </Link>
              ))
            ) : (
              <p className="no-data">No upcoming deadlines</p>
            )}
          </div>
        </div>
      </div>

      {/* Admin Stats */}
      {isAdmin && stats?.adminStats && (
        <div className="card admin-stats">
          <h3>📊 Admin Overview</h3>
          <div className="admin-stats-grid">
            <div className="admin-stat">
              <span className="admin-stat-value">{stats.adminStats.totalUsers}</span>
              <span className="admin-stat-label">Total Users</span>
            </div>
            <div className="admin-stat">
              <span className="admin-stat-value">{stats.adminStats.totalTeams}</span>
              <span className="admin-stat-label">Total Teams</span>
            </div>
            <div className="admin-stat">
              <span className="admin-stat-value">{stats.adminStats.usersByRole?.admin || 0}</span>
              <span className="admin-stat-label">Admins</span>
            </div>
            <div className="admin-stat">
              <span className="admin-stat-value">{stats.adminStats.usersByRole?.manager || 0}</span>
              <span className="admin-stat-label">Managers</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
