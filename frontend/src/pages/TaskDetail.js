import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { tasksAPI, commentsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './TaskDetail.css';

const TaskDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin, isManager } = useAuth();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchTask();
  }, [id]);

  const fetchTask = async () => {
    try {
      const response = await tasksAPI.getById(id);
      setTask(response.data);
    } catch (error) {
      toast.error('Error loading task');
      navigate('/tasks');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    try {
      await tasksAPI.update(id, { status: newStatus });
      setTask({ ...task, status: newStatus });
      toast.success('Status updated');
    } catch (error) {
      toast.error('Error updating status');
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;

    setSubmitting(true);
    try {
      const response = await commentsAPI.create(id, comment);
      setTask({
        ...task,
        comments: [...(task.comments || []), response.data.comment]
      });
      setComment('');
      toast.success('Comment added');
    } catch (error) {
      toast.error('Error adding comment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await commentsAPI.delete(commentId);
      setTask({
        ...task,
        comments: task.comments.filter(c => c.id !== commentId)
      });
      toast.success('Comment deleted');
    } catch (error) {
      toast.error('Error deleting comment');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return <div className="loading">Loading task...</div>;
  }

  if (!task) {
    return <div className="loading">Task not found</div>;
  }

  return (
    <div className="task-detail">
      <button className="btn btn-outline back-btn" onClick={() => navigate('/tasks')}>
        ← Back to Tasks
      </button>

      <div className="task-header">
        <div className="task-title-section">
          <h1>{task.title}</h1>
          <div className="task-badges">
            <span className={`badge badge-${task.status}`}>
              {task.status.replace('_', ' ')}
            </span>
            <span className={`badge badge-${task.priority}`}>
              {task.priority} priority
            </span>
          </div>
        </div>
      </div>

      <div className="task-content">
        <div className="task-main">
          <div className="card">
            <h3>Description</h3>
            <p className="task-description">
              {task.description || 'No description provided'}
            </p>
          </div>

          {/* Comments Section */}
          <div className="card comments-section">
            <h3>Comments ({task.comments?.length || 0})</h3>
            
            <form onSubmit={handleAddComment} className="comment-form">
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Add a comment..."
                rows="3"
              />
              <button 
                type="submit" 
                className="btn btn-primary"
                disabled={submitting || !comment.trim()}
              >
                {submitting ? 'Adding...' : 'Add Comment'}
              </button>
            </form>

            <div className="comments-list">
              {task.comments?.length > 0 ? (
                task.comments.map(c => (
                  <div key={c.id} className="comment-item">
                    <div className="comment-header">
                      <div className="comment-avatar">
                        {c.user?.name?.charAt(0).toUpperCase()}
                      </div>
                      <div className="comment-meta">
                        <span className="comment-author">{c.user?.name}</span>
                        <span className="comment-date">{formatDate(c.createdAt)}</span>
                      </div>
                      {(c.userId === user.id || isAdmin) && (
                        <button 
                          className="comment-delete"
                          onClick={() => handleDeleteComment(c.id)}
                        >
                          ×
                        </button>
                      )}
                    </div>
                    <p className="comment-content">{c.content}</p>
                  </div>
                ))
              ) : (
                <p className="no-comments">No comments yet</p>
              )}
            </div>
          </div>
        </div>

        <div className="task-sidebar">
          <div className="card">
            <h3>Details</h3>
            
            <div className="detail-item">
              <label>Status</label>
              <select
                value={task.status}
                onChange={(e) => handleStatusChange(e.target.value)}
                className="status-select"
              >
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </div>

            <div className="detail-item">
              <label>Assignee</label>
              <span>{task.assignee?.name || 'Unassigned'}</span>
            </div>

            <div className="detail-item">
              <label>Creator</label>
              <span>{task.creator?.name || '-'}</span>
            </div>

            <div className="detail-item">
              <label>Team</label>
              <span>{task.team?.name || '-'}</span>
            </div>

            <div className="detail-item">
              <label>Deadline</label>
              <span className={task.deadline && new Date(task.deadline) < new Date() ? 'overdue' : ''}>
                {task.deadline ? formatDate(task.deadline).split(',')[0] : '-'}
              </span>
            </div>

            <div className="detail-item">
              <label>Created</label>
              <span>{formatDate(task.createdAt)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskDetail;
