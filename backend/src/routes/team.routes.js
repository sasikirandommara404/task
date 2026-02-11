const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const teamController = require('../controllers/team.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

// All routes require authentication
router.use(authenticate);

// Validation
const teamValidation = [
  body('name').notEmpty().withMessage('Team name is required')
];

// Get all teams
router.get('/', teamController.getAllTeams);

// Get team by ID
router.get('/:id', teamController.getTeamById);

// Create team (Admin only)
router.post('/', authorize('admin'), teamValidation, teamController.createTeam);

// Update team (Admin/Manager)
router.put('/:id', authorize('admin', 'manager'), teamController.updateTeam);

// Add member to team (Admin/Manager)
router.post('/:id/members', authorize('admin', 'manager'), teamController.addMember);

// Remove member from team (Admin/Manager)
router.delete('/:id/members/:userId', authorize('admin', 'manager'), teamController.removeMember);

// Delete team (Admin only)
router.delete('/:id', authorize('admin'), teamController.deleteTeam);

module.exports = router;
