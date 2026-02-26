const express = require('express');
const router = express.Router();
const lessonController = require('../controllers/lessonController');
const { authMiddleware, premiumMiddleware } = require('../middleware/authMiddleware');

// Protected: requires login
router.post('/generate-lesson', authMiddleware, lessonController.generateLesson);

// Premium only: lesson history
router.get('/lessons/history', authMiddleware, premiumMiddleware, lessonController.getLessonHistory);
router.delete('/lessons/:id', authMiddleware, premiumMiddleware, lessonController.deleteLesson);

module.exports = router;
