import mongoose from 'mongoose';

const gymSessionRegistrationSchema = new mongoose.Schema({
  session: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'GymSchedule',
    required: true,
    index: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  // Automatically populated from user profile
  attendeeName: {
    type: String,
    required: true,
    trim: true
  },
  attendeeGucId: {
    type: String,
    required: true,
    trim: true
  },
  registeredAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

// Prevent duplicate registrations for the same session
gymSessionRegistrationSchema.index({ session: 1, user: 1 }, { unique: true });

export default mongoose.model('GymSessionRegistration', gymSessionRegistrationSchema);


