const { Team, User } = require('../models');

// Get all teams
const getAllTeams = async (req, res) => {
  try {
    const teams = await Team.findAll({
      include: [
        { model: User, as: 'manager', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'members', attributes: ['id', 'name', 'email', 'role'] }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(teams);
  } catch (error) {
    console.error('Get teams error:', error);
    res.status(500).json({ message: 'Error fetching teams', error: error.message });
  }
};

// Get team by ID
const getTeamById = async (req, res) => {
  try {
    const team = await Team.findByPk(req.params.id, {
      include: [
        { model: User, as: 'manager', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'members', attributes: ['id', 'name', 'email', 'role'] }
      ]
    });

    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    res.json(team);
  } catch (error) {
    console.error('Get team error:', error);
    res.status(500).json({ message: 'Error fetching team', error: error.message });
  }
};

// Create team (Admin only)
const createTeam = async (req, res) => {
  try {
    const { name, description, managerId } = req.body;

    // Check if team name exists
    const existingTeam = await Team.findOne({ where: { name } });
    if (existingTeam) {
      return res.status(400).json({ message: 'Team name already exists' });
    }

    // Validate manager if provided
    if (managerId) {
      const manager = await User.findByPk(managerId);
      if (!manager) {
        return res.status(404).json({ message: 'Manager not found' });
      }
      if (manager.role === 'user') {
        // Promote to manager
        manager.role = 'manager';
        await manager.save();
      }
    }

    const team = await Team.create({ name, description, managerId });

    // Assign manager to team
    if (managerId) {
      await User.update({ teamId: team.id }, { where: { id: managerId } });
    }

    const teamWithRelations = await Team.findByPk(team.id, {
      include: [
        { model: User, as: 'manager', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'members', attributes: ['id', 'name', 'email', 'role'] }
      ]
    });

    res.status(201).json({ message: 'Team created', team: teamWithRelations });
  } catch (error) {
    console.error('Create team error:', error);
    res.status(500).json({ message: 'Error creating team', error: error.message });
  }
};

// Update team
const updateTeam = async (req, res) => {
  try {
    const { name, description, managerId } = req.body;
    const { id } = req.params;

    const team = await Team.findByPk(id);
    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    // Check authorization - admin or team manager
    if (req.user.role !== 'admin' && team.managerId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this team' });
    }

    if (name && name !== team.name) {
      const existingTeam = await Team.findOne({ where: { name } });
      if (existingTeam) {
        return res.status(400).json({ message: 'Team name already exists' });
      }
      team.name = name;
    }

    if (description !== undefined) team.description = description;
    
    if (managerId !== undefined && req.user.role === 'admin') {
      if (managerId) {
        const manager = await User.findByPk(managerId);
        if (!manager) {
          return res.status(404).json({ message: 'Manager not found' });
        }
        if (manager.role === 'user') {
          manager.role = 'manager';
          await manager.save();
        }
        // Assign new manager to team
        manager.teamId = team.id;
        await manager.save();
      }
      team.managerId = managerId;
    }

    await team.save();

    const updatedTeam = await Team.findByPk(id, {
      include: [
        { model: User, as: 'manager', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'members', attributes: ['id', 'name', 'email', 'role'] }
      ]
    });

    res.json({ message: 'Team updated', team: updatedTeam });
  } catch (error) {
    console.error('Update team error:', error);
    res.status(500).json({ message: 'Error updating team', error: error.message });
  }
};

// Add member to team
const addMember = async (req, res) => {
  try {
    const { userId } = req.body;
    const { id } = req.params;

    const team = await Team.findByPk(id);
    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    // Check authorization
    if (req.user.role !== 'admin' && team.managerId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.teamId = team.id;
    await user.save();

    res.json({ message: 'Member added to team', user: user.toJSON() });
  } catch (error) {
    console.error('Add member error:', error);
    res.status(500).json({ message: 'Error adding member', error: error.message });
  }
};

// Remove member from team
const removeMember = async (req, res) => {
  try {
    const { userId } = req.params;
    const teamId = req.params.id;

    const team = await Team.findByPk(teamId);
    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    // Check authorization
    if (req.user.role !== 'admin' && team.managerId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const user = await User.findByPk(userId);
    if (!user || user.teamId !== teamId) {
      return res.status(404).json({ message: 'User not in this team' });
    }

    user.teamId = null;
    await user.save();

    res.json({ message: 'Member removed from team' });
  } catch (error) {
    console.error('Remove member error:', error);
    res.status(500).json({ message: 'Error removing member', error: error.message });
  }
};

// Delete team (Admin only)
const deleteTeam = async (req, res) => {
  try {
    const team = await Team.findByPk(req.params.id);
    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    // Remove team reference from all users
    await User.update({ teamId: null }, { where: { teamId: team.id } });

    await team.destroy();
    res.json({ message: 'Team deleted' });
  } catch (error) {
    console.error('Delete team error:', error);
    res.status(500).json({ message: 'Error deleting team', error: error.message });
  }
};

module.exports = {
  getAllTeams,
  getTeamById,
  createTeam,
  updateTeam,
  addMember,
  removeMember,
  deleteTeam
};
