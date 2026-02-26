const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const User = require('../models/User');

// Premium plan price in GHS pesewas (GHS 29.00 = 2900 pesewas)
const PREMIUM_PRICE_PESEWAS = 2900;
const PREMIUM_DURATION_DAYS = 30;

/**
 * POST /api/payments/create-checkout-session
 * Create a Stripe Checkout session for premium subscription
 */
exports.createCheckoutSession = async (req, res) => {
    try {
        const user = req.user;

        if (user.isPremium()) {
            return res.status(400).json({
                success: false,
                message: 'You already have an active Premium subscription.'
            });
        }

        // Create or retrieve Stripe customer
        let customerId = user.stripeCustomerId;
        if (!customerId) {
            const customer = await stripe.customers.create({
                email: user.email,
                name: user.name,
                metadata: { userId: user._id.toString() }
            });
            customerId = customer.id;
            user.stripeCustomerId = customerId;
            await user.save();
        }

        // Create Checkout Session
        const session = await stripe.checkout.sessions.create({
            customer: customerId,
            payment_method_types: ['card'],
            mode: 'payment',
            line_items: [
                {
                    price_data: {
                        currency: 'ghs',
                        product_data: {
                            name: 'EduStrand AI Premium',
                            description: '30-day Premium subscription – Unlimited lessons, PDF export, lesson history'
                        },
                        unit_amount: PREMIUM_PRICE_PESEWAS
                    },
                    quantity: 1
                }
            ],
            success_url: `${process.env.FRONTEND_URL}/dashboard?payment=success`,
            cancel_url: `${process.env.FRONTEND_URL}/dashboard?payment=cancelled`,
            metadata: {
                userId: user._id.toString()
            }
        });

        res.status(200).json({
            success: true,
            sessionId: session.id,
            url: session.url
        });
    } catch (error) {
        console.error('Stripe session error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Could not create payment session. Please try again.'
        });
    }
};

/**
 * POST /api/payments/webhook
 * Handle Stripe webhook events
 */
exports.handleWebhook = async (req, res) => {
    const sig = req.headers['stripe-signature'];
    let event;

    try {
        event = stripe.webhooks.constructEvent(
            req.body,
            sig,
            process.env.STRIPE_WEBHOOK_SECRET
        );
    } catch (err) {
        console.error('Webhook signature verification failed:', err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle the event
    switch (event.type) {
        case 'checkout.session.completed': {
            const session = event.data.object;
            const userId = session.metadata.userId;

            if (userId) {
                try {
                    const user = await User.findById(userId);
                    if (user) {
                        user.subscriptionStatus = 'premium';
                        user.subscriptionExpiry = new Date(Date.now() + PREMIUM_DURATION_DAYS * 24 * 60 * 60 * 1000);
                        await user.save();
                        console.log(`✅ User ${user.email} upgraded to Premium until ${user.subscriptionExpiry}`);
                    }
                } catch (err) {
                    console.error('Error updating user subscription:', err.message);
                }
            }
            break;
        }

        case 'payment_intent.payment_failed': {
            const paymentIntent = event.data.object;
            console.log(`❌ Payment failed for: ${paymentIntent.id}`);
            break;
        }

        default:
            console.log(`Unhandled event type: ${event.type}`);
    }

    res.status(200).json({ received: true });
};

/**
 * GET /api/payments/status
 * Get current user's subscription status
 */
exports.getSubscriptionStatus = async (req, res) => {
    try {
        const user = req.user;
        const isPremium = user.isPremium();

        // Auto-downgrade in DB if expired
        if (!isPremium && user.subscriptionStatus === 'premium') {
            user.subscriptionStatus = 'free';
            user.subscriptionExpiry = null;
            await user.save();
        }

        res.status(200).json({
            success: true,
            subscription: {
                status: isPremium ? 'premium' : 'free',
                expiry: isPremium ? user.subscriptionExpiry : null,
                daysRemaining: isPremium
                    ? Math.ceil((user.subscriptionExpiry - new Date()) / (1000 * 60 * 60 * 24))
                    : 0
            }
        });
    } catch (error) {
        console.error('Subscription status error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Could not fetch subscription status.'
        });
    }
};
