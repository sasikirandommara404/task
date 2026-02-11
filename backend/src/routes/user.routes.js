const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

// All routes require authentication
router.use(authenticate);

// Get all users (Admin/Manager)
router.get('/', authorize('admin', 'manager'), userController.getAllUsers);

// Get user by ID
router.get('/:id', userController.getUserById);

// Update user role (Admin only)
router.put('/:id/role', authorize('admin'), userController.updateUserRole);

// Assign user to team (Admin/Manager)
router.put('/:id/team', authorize('admin', 'manager'), userController.assignUserToTeam);

// Delete user (Admin only)
router.delete('/:id', authorize('admin'), userController.deleteUser);

module.exports = router;
