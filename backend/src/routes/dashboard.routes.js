const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboard.controller');
const { authenticate } = require('../middleware/auth.middleware');

// All routes require authentication
router.use(authenticate);

// Get dashboard stats
router.get('/stats', dashboardController.getStats);

// Get user task summary
router.get('/user/:userId', dashboardController.getUserTaskSummary);

module.exports = router;
