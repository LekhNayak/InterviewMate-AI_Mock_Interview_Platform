const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    type: {
        type: String,
        enum: ['Technical', 'Behavioral', 'Hybrid'],
        required: true,
    },
    interviewType: { type: String, default: '' },  // raw value: hr, dsa, technical_role, etc.
    role:     { type: String, default: '' },
    company:  { type: String, default: '' },
    level:    { type: String, default: '' },
    duration: { type: String, default: '' },
    jdId: {
        type: mongoose.Types.ObjectId,
        ref: 'JobDescription',
        required: false,
    },
    resumeId: {
        type: mongoose.Types.ObjectId,
        ref: 'ParsedResume',
        required: false,
    },
    video: { type: String, default: '' },
    transcript: [
        {
            question: { type: String, trim: true },
            answer:   { type: String, trim: true },
        }
    ],
    feedback: {
        overall_rating:         { type: String, default: '' },
        scores: {
            technical_accuracy: { type: Number, default: 0 },
            communication:      { type: Number, default: 0 },
            depth:              { type: Number, default: 0 },
            problem_solving:    { type: Number, default: 0 },
        },
        summary:                { type: String, default: '' },
        strengths:              [{ type: String }],
        areas_for_improvement:  [{ type: String }],
        recommended_next_steps: [{ type: String }],
        // Average of the recorded answers. Absent when nothing was recorded.
        emotion_analysis: {
            answers: { type: Number },
            speaking_style: { label: String, score: Number },
            emotions_3: { emotion: String, confidence: Number },
            emotions_6: { emotion: String, confidence: Number },
        },
    },
}, { timestamps: true });

interviewSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Interview', interviewSchema);
