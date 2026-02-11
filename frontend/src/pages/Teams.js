import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { teamsAPI, usersAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './Teams.css';

const Teams = () => {
  const [teams, setTeams] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingTeam, setEditingTeam] = useState(null);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const { isAdmin } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    managerId: ''
  });

  useEffect(() => {
    fetchTeams();
    if (isAdmin) {
      fetchUsers();
    }
  }, [isAdmin]);

  const fetchTeams = async () => {
    try {
      const response = await teamsAPI.getAll();
      setTeams(response.data);
    } catch (error) {
      toast.error('Error fetching teams');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await usersAPI.getAll();
      setUsers(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingTeam) {
        await teamsAPI.update(editingTeam.id, formData);
        toast.success('Team updated');
      } else {
        await teamsAPI.create(formData);
        toast.success('Team created');
      }
      setShowModal(false);
      resetForm();
      fetchTeams();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error saving team');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this team?')) {
      try {
        await teamsAPI.delete(id);
        toast.success('Team deleted');
        fetchTeams();
      } catch (error) {
        toast.error('Error deleting team');
      }
    }
  };

  const openEditModal = (team) => {
    setEditingTeam(team);
    setFormData({
      name: team.name,
      description: team.description || '',
      managerId: team.managerId || ''
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setEditingTeam(null);
    setFormData({
      name: '',
      description: '',
      managerId: ''
    });
  };

  if (loading) {
    return <div className="loading">Loading teams...</div>;
  }

  return (
    <div className="teams-page">
      <div className="page-header">
        <div>
          <h1>Teams</h1>
          <p>Manage your organization's teams</p>
        </div>
        {isAdmin && (
          <button className="btn btn-primary" onClick={() => { resetForm(); setShowModal(true); }}>
            + New Team
          </button>
        )}
      </div>

      <div className="teams-grid">
        {teams.length > 0 ? (
          teams.map(team => (
            <div 
              key={team.id} 
              className={`team-card card ${selectedTeam?.id === team.id ? 'selected' : ''}`}
              onClick={() => setSelectedTeam(team)}
            >
              <div className="team-header">
                <h3>{team.name}</h3>
                {isAdmin && (
                  <div className="team-actions">
                    <button className="btn btn-outline btn-sm" onClick={(e) => { e.stopPropagation(); openEditModal(team); }}>
                      Edit
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={(e) => { e.stopPropagation(); handleDelete(team.id); }}>
                      Delete
                    </button>
                  </div>
                )}
              </div>
              {team.description && (
                <p className="team-description">{team.description}</p>
              )}
              <div className="team-info">
                <div className="team-stat">
                  <span className="stat-value">{team.members?.length || 0}</span>
                  <span className="stat-label">Members</span>
                </div>
                <div className="team-manager">
                  <span className="manager-label">Manager:</span>
                  <span className="manager-name">{team.manager?.name || 'None'}</span>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="no-data card">No teams found</div>
        )}
      </div>

      {/* Team Members Panel */}
      {selectedTeam && (
        <div className="card members-panel">
          <h3>👥 {selectedTeam.name} Members</h3>
          <div className="members-list">
            {selectedTeam.members?.length > 0 ? (
              selectedTeam.members.map(member => (
                <div key={member.id} className="member-item">
                  <div className="member-avatar">{member.name?.charAt(0).toUpperCase()}</div>
                  <div className="member-info">
                    <span className="member-name">{member.name}</span>
                    <span className="member-email">{member.email}</span>
                  </div>
                  <span className={`badge badge-${member.role}`}>{member.role}</span>
                </div>
              ))
            ) : (
              <p className="no-members">No members in this team</p>
            )}
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingTeam ? 'Edit Team' : 'New Team'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Team Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows="3"
                />
              </div>
              <div className="form-group">
                <label>Manager</label>
                <select
                  value={formData.managerId}
                  onChange={(e) => setFormData({ ...formData, managerId: e.target.value })}
                >
                  <option value="">Select Manager</option>
                  {users.filter(u => u.role !== 'user').map(user => (
                    <option key={user.id} value={user.id}>{user.name} ({user.role})</option>
                  ))}
                </select>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingTeam ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Teams;
