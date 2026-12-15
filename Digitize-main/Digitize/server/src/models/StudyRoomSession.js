import mongoose from 'mongoose';

const studyRoomSessionSchema = new mongoose.Schema({
    building: {
        type: String,
        enum: ['B', 'C', 'D'],
        required: true
    },
    room: {
        type: String,
        required: true // e.g., "101", "102", "Meeting Room A"
    },
    start: { type: Date, required: true }, // start datetime (top of the hour)
    durationMinutes: { type: Number, default: 60 },
    isBooked: { type: Boolean, default: false },
    bookedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    studentName: { type: String, trim: true },
    studentId: { type: String, trim: true },
    createdAt: { type: Date, default: Date.now }
});

// Unique slot per room per building per hour
studyRoomSessionSchema.index({ building: 1, room: 1, start: 1 }, { unique: true });

export default mongoose.model('StudyRoomSession', studyRoomSessionSchema);
