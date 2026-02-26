const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please provide your name'],
        trim: true,
        maxlength: [50, 'Name cannot be more than 50 characters']
    },
    email: {
        type: String,
        required: [true, 'Please provide your email'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email']
    },
    password: {
        type: String,
        required: [true, 'Please provide a password'],
        minlength: [6, 'Password must be at least 6 characters'],
        select: false // Don't include password in queries by default
    },
    role: {
        type: String,
        enum: ['teacher', 'admin'],
        default: 'teacher'
    },
    subscriptionStatus: {
        type: String,
        enum: ['free', 'premium'],
        default: 'free'
    },
    subscriptionExpiry: {
        type: Date,
        default: null
    },
    stripeCustomerId: {
        type: String,
        default: null
    },
    // Daily usage tracking
    lessonCountToday: {
        type: Number,
        default: 0
    },
    lastLessonDate: {
        type: Date,
        default: null
    }
}, {
    timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

// Compare entered password with hashed password
userSchema.methods.comparePassword = async function (candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

// Check if subscription is still active
userSchema.methods.isPremium = function () {
    if (this.subscriptionStatus !== 'premium') return false;
    if (this.subscriptionExpiry && new Date() > this.subscriptionExpiry) {
        return false;
    }
    return true;
};

// Check and reset daily lesson count
userSchema.methods.checkDailyLimit = function () {
    const today = new Date().toDateString();
    const lastDate = this.lastLessonDate ? this.lastLessonDate.toDateString() : null;

    if (lastDate !== today) {
        this.lessonCountToday = 0;
        this.lastLessonDate = new Date();
    }
};

module.exports = mongoose.model('User', userSchema);
