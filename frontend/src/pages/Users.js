import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { usersAPI, teamsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './Users.css';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ role: '', search: '' });
  const { isAdmin, user: currentUser } = useAuth();

  useEffect(() => {
    fetchUsers();
    fetchTeams();
  }, [filters]);

  const fetchUsers = async () => {
    try {
      const params = {};
      if (filters.role) params.role = filters.role;
      if (filters.search) params.search = filters.search;
      
      const response = await usersAPI.getAll(params);
      setUsers(response.data);
    } catch (error) {
      toast.error('Error fetching users');
    } finally {
      setLoading(false);
    }
  };

  const fetchTeams = async () => {
    try {
      const response = await teamsAPI.getAll();
      setTeams(response.data);
    } catch (error) {
      console.error('Error fetching teams:', error);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await usersAPI.updateRole(userId, newRole);
      toast.success('Role updated');
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error updating role');
    }
  };

  const handleTeamChange = async (userId, teamId) => {
    try {
      await usersAPI.assignTeam(userId, teamId || null);
      toast.success('Team assignment updated');
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error updating team');
    }
  };

  const handleDelete = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await usersAPI.delete(userId);
        toast.success('User deleted');
        fetchUsers();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Error deleting user');
      }
    }
  };

  if (loading) {
    return <div className="loading">Loading users...</div>;
  }

  return (
    <div className="users-page">
      <div className="page-header">
        <div>
          <h1>Users</h1>
          <p>Manage users and their roles</p>
        </div>
      </div>

      {/* Filters */}
      <div className="filters card">
        <input
          type="text"
          placeholder="Search users..."
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
        />
        <select
          value={filters.role}
          onChange={(e) => setFilters({ ...filters, role: e.target.value })}
        >
          <option value="">All Roles</option>
          <option value="admin">Admin</option>
          <option value="manager">Manager</option>
          <option value="user">User</option>
        </select>
      </div>

      {/* Users Table */}
      <div className="card table-container">
        {users.length > 0 ? (
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Team</th>
                {isAdmin && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user.id}>
                  <td>
                    <div className="user-cell">
                      <div className="user-avatar">{user.name?.charAt(0).toUpperCase()}</div>
                      <div className="user-info">
                        <span className="user-name">{user.name}</span>
                        <span className="user-email">{user.email}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    {isAdmin && user.id !== currentUser.id ? (
                      <select
                        value={user.role}
                        onChange={(e) => handleRoleChange(user.id, e.target.value)}
                        className="role-select"
                      >
                        <option value="admin">Admin</option>
                        <option value="manager">Manager</option>
                        <option value="user">User</option>
                      </select>
                    ) : (
                      <span className={`badge badge-${user.role}`}>{user.role}</span>
                    )}
                  </td>
                  <td>
                    {isAdmin ? (
                      <select
                        value={user.teamId || ''}
                        onChange={(e) => handleTeamChange(user.id, e.target.value)}
                        className="team-select"
                      >
                        <option value="">No Team</option>
                        {teams.map(team => (
                          <option key={team.id} value={team.id}>{team.name}</option>
                        ))}
                      </select>
                    ) : (
                      <span>{user.team?.name || '-'}</span>
                    )}
                  </td>
                  {isAdmin && (
                    <td>
                      {user.id !== currentUser.id && (
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(user.id)}
                        >
                          Delete
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="no-data">No users found</div>
        )}
      </div>
    </div>
  );
};

export default Users;
