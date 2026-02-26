const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { authMiddleware } = require('../middleware/authMiddleware');

router.post('/create-checkout-session', authMiddleware, paymentController.createCheckoutSession);
router.get('/status', authMiddleware, paymentController.getSubscriptionStatus);

// Webhook route — NOTE: This uses raw body (configured in server.js)
router.post('/webhook', express.raw({ type: 'application/json' }), paymentController.handleWebhook);

module.exports = router;
