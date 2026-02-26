const aiService = require('../services/aiService');
const Lesson = require('../models/Lesson');

const FREE_DAILY_LIMIT = 3;

/**
 * POST /api/generate-lesson
 * Generate a lesson plan using AI
 * Protected by authMiddleware — user must be logged in
 */
exports.generateLesson = async (req, res) => {
    try {
        const { subject, grade, term, week, topic, duration } = req.body;

        if (!subject || !grade || !topic) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields: subject, grade, and topic.'
            });
        }

        const user = req.user;
        const isPremium = user.isPremium();

        // Check daily usage for free users
        if (!isPremium) {
            user.checkDailyLimit();

            if (user.lessonCountToday >= FREE_DAILY_LIMIT) {
                return res.status(429).json({
                    success: false,
                    message: `Free plan limit reached (${FREE_DAILY_LIMIT} lessons/day). Upgrade to Premium for unlimited access!`,
                    upgradeRequired: true,
                    dailyLimit: FREE_DAILY_LIMIT,
                    used: user.lessonCountToday
                });
            }
        }

        // Generate the lesson plan
        const lessonPlan = await aiService.generateLessonPlan({
            subject, grade, term, week, topic, duration
        });

        // Increment daily counter
        user.checkDailyLimit();
        user.lessonCountToday += 1;
        user.lastLessonDate = new Date();
        await user.save();

        // Save to history if premium
        if (isPremium) {
            await Lesson.create({
                user: user._id,
                subject, grade, term, week, topic, duration,
                lessonPlan
            });
        }

        res.status(200).json({
            success: true,
            data: lessonPlan,
            usage: {
                used: user.lessonCountToday,
                limit: isPremium ? 'unlimited' : FREE_DAILY_LIMIT,
                isPremium
            }
        });
    } catch (error) {
        console.error('Lesson generation error:', error.message);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to generate lesson plan.'
        });
    }
};

/**
 * GET /api/lessons/history
 * Get lesson plan history (Premium only)
 */
exports.getLessonHistory = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const lessons = await Lesson.find({ user: req.user._id })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean();

        const total = await Lesson.countDocuments({ user: req.user._id });

        res.status(200).json({
            success: true,
            data: lessons,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error('Lesson history error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Could not fetch lesson history.'
        });
    }
};

/**
 * DELETE /api/lessons/:id
 * Delete a saved lesson (Premium only)
 */
exports.deleteLesson = async (req, res) => {
    try {
        const lesson = await Lesson.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        if (!lesson) {
            return res.status(404).json({
                success: false,
                message: 'Lesson not found.'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Lesson deleted successfully.'
        });
    } catch (error) {
        console.error('Delete lesson error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Could not delete lesson.'
        });
    }
};
