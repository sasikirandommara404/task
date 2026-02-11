const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const commentController = require('../controllers/comment.controller');
const { authenticate } = require('../middleware/auth.middleware');

// All routes require authentication
router.use(authenticate);

// Validation
const commentValidation = [
  body('content').notEmpty().withMessage('Comment content is required')
];

// Get comments for a task
router.get('/task/:taskId', commentController.getTaskComments);

// Add comment to task
router.post('/task/:taskId', commentValidation, commentController.addComment);

// Update comment
router.put('/:id', commentValidation, commentController.updateComment);

// Delete comment
router.delete('/:id', commentController.deleteComment);

module.exports = router;
