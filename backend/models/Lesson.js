const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    subject: { type: String, required: true },
    grade: { type: String, required: true },
    term: { type: String },
    week: { type: String },
    topic: { type: String, required: true },
    duration: { type: String },
    // The generated lesson plan data
    lessonPlan: {
        strand: String,
        subStrand: String,
        objectives: [String],
        teachingLearningResources: [String],
        activities: {
            starter: String,
            main: String,
            plenary: String
        },
        assessment: String,
        reflection: String
    }
}, {
    timestamps: true
});

// Index for efficient querying
lessonSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Lesson', lessonSchema);
