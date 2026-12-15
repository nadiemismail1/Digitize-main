import mongoose from 'mongoose';

const volunteerApplicationSchema = new mongoose.Schema({
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
    },
    requestedRole: { type: String, trim: true },
    statement: { type: String, trim: true, maxlength: 500 }, // Brief about why to choose them
    assignedRole: { type: String, trim: true }, // e.g., "Usher", "Tech Support"
    notes: { type: String, trim: true },
    createdAt: { type: Date, default: Date.now }
});

// Prevent duplicate applications for the same event
volunteerApplicationSchema.index({ event: 1, student: 1 }, { unique: true });

export default mongoose.model('VolunteerApplication', volunteerApplicationSchema);
