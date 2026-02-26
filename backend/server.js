const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

// Load env vars
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ─── CORS ────────────────────────────────────────────
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true
}));

// ─── Stripe Webhook (needs raw body — must come BEFORE express.json) ───
const paymentRoutes = require('./routes/paymentRoutes');
app.use('/api/payments', paymentRoutes);

// ─── Body Parser ─────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Routes ──────────────────────────────────────────
const authRoutes = require('./routes/authRoutes');
const lessonRoutes = require('./routes/lessonRoutes');

app.use('/api/auth', authRoutes);
app.use('/api', lessonRoutes);

// ─── Health Check ────────────────────────────────────
app.get('/', (req, res) => {
    res.json({
        status: 'running',
        app: 'EduStrand AI API',
        version: '2.0.0'
    });
});

// ─── Global Error Handler ────────────────────────────
app.use((err, req, res, next) => {
    console.error('Global Error:', err.stack);
    res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || 'Something went wrong!',
    });
});

// ─── Database Connection & Server Start ──────────────
const startServer = async () => {
    try {
        const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/edustrand';
        await mongoose.connect(mongoURI);
        console.log('✅ MongoDB connected successfully');

        app.listen(PORT, () => {
            console.log(`🚀 Server is running on port ${PORT}`);
            console.log(`📡 API: http://localhost:${PORT}/api`);
        });
    } catch (error) {
        console.error('❌ MongoDB connection failed:', error.message);
        console.log('⚠️  Starting server without database...');
        console.log('   Make sure MongoDB is running or set MONGODB_URI in .env');

        // Start server anyway for health check
        app.listen(PORT, () => {
            console.log(`🚀 Server running on port ${PORT} (NO DATABASE)`);
        });
    }
};

startServer();
