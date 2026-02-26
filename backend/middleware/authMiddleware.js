const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Verify JWT token and attach user to request.
 * Used to protect routes that require authentication.
 */
const authMiddleware = async (req, res, next) => {
    try {
        let token;

        // Check for token in Authorization header
        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized. Please log in.'
            });
        }

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Fetch user (exclude password)
        const user = await User.findById(decoded.id);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'User no longer exists.'
            });
        }

        // Auto-downgrade expired premium subscriptions
        if (user.subscriptionStatus === 'premium' && user.subscriptionExpiry && new Date() > user.subscriptionExpiry) {
            user.subscriptionStatus = 'free';
            user.subscriptionExpiry = null;
            await user.save();
        }

        req.user = user;
        next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ success: false, message: 'Invalid token.' });
        }
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ success: false, message: 'Token expired. Please log in again.' });
        }
        return res.status(500).json({ success: false, message: 'Authentication error.' });
    }
};

/**
 * Check if user has premium subscription.
 * Must be used AFTER authMiddleware.
 */
const premiumMiddleware = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({ success: false, message: 'Not authorized.' });
    }

    if (!req.user.isPremium()) {
        return res.status(403).json({
            success: false,
            message: 'This feature requires a Premium subscription.',
            upgradeRequired: true
        });
    }

    next();
};

module.exports = { authMiddleware, premiumMiddleware };
