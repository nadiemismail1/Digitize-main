import mongoose from 'mongoose';

const courtSessionSchema = new mongoose.Schema({
  court: {
    type: String,
    enum: ['basketball', 'football', 'tennis'],
    required: true
  },
  start: { type: Date, required: true }, // start datetime (top of the hour)
  durationMinutes: { type: Number, default: 60 },
  isBooked: { type: Boolean, default: false },
  bookedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  studentName: { type: String, trim: true }, // Automatically populated from user profile
  studentGucId: { type: String, trim: true }, // Automatically populated from user profile
  createdAt: { type: Date, default: Date.now }
});

// Unique slot per court per hour
courtSessionSchema.index({ court: 1, start: 1 }, { unique: true });

export default mongoose.model('CourtSession', courtSessionSchema);


