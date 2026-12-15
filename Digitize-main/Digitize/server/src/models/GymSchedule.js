import mongoose from 'mongoose';

const gymScheduleSchema = new mongoose.Schema({
  // Session details
  title: {
    type: String,
    required: true,
    trim: true
  },

  // Session type
  sessionType: {
    type: String,
    enum: ['yoga', 'pilates', 'aerobics', 'zumba', 'cross_circuit', 'kickboxing'],
    required: true
  },

  // Session description
  description: {
    type: String,
    trim: true
  },

  // Instructor information
  instructor: {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, trim: true }
  },

  // Session timing
  startTime: {
    type: Date,
    required: true
  },

  endTime: {
    type: Date,
    required: true
  },

  // Session duration in minutes (calculated automatically)
  duration: {
    type: Number,
    min: 15,
    max: 1440 // Maximum 24 hours
  },

  // Location
  location: {
    type: String,
    required: true,
    trim: true,
    default: 'Main Gym'
  },

  // Capacity and availability
  maxCapacity: {
    type: Number,
    required: true,
    min: 1,
    max: 50
  },

  currentBookings: {
    type: Number,
    default: 0,
    min: 0
  },

  // Session status
  status: {
    type: String,
    enum: ['scheduled', 'cancelled', 'completed', 'in_progress'],
    default: 'scheduled'
  },

  // Pricing (if applicable)
  price: {
    type: Number,
    default: 0,
    min: 0
  },

  // Requirements or notes
  requirements: {
    type: String,
    trim: true
  },

  // Equipment needed
  equipment: [{
    type: String,
    trim: true
  }],

  // Difficulty level
  difficultyLevel: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced', 'all_levels'],
    default: 'all_levels'
  },


  // Created and updated by
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  lastModifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true,
  collection: 'gymschedules'
});

// Indexes for efficient queries
gymScheduleSchema.index({ startTime: 1, sessionType: 1 });
gymScheduleSchema.index({ instructor: 1 });
gymScheduleSchema.index({ status: 1 });
gymScheduleSchema.index({ location: 1 });

// Virtual for availability
gymScheduleSchema.virtual('isAvailable').get(function () {
  return this.currentBookings < this.maxCapacity && this.status === 'scheduled';
});

// Virtual for spots remaining
gymScheduleSchema.virtual('spotsRemaining').get(function () {
  return Math.max(0, this.maxCapacity - this.currentBookings);
});

// Pre-save middleware to calculate duration
gymScheduleSchema.pre('save', function (next) {
  // Only recalculate duration if startTime or endTime are modified
  if (this.isModified('startTime') || this.isModified('endTime')) {
    if (this.startTime && this.endTime) {
      const durationMs = this.endTime.getTime() - this.startTime.getTime();
      this.duration = Math.round(durationMs / (1000 * 60)); // Convert to minutes
    }
  }
  next();
});

// Method to check if session is in the past
gymScheduleSchema.methods.isPast = function () {
  return this.endTime < new Date();
};

// Method to check if session is today
gymScheduleSchema.methods.isToday = function () {
  const today = new Date();
  const sessionDate = new Date(this.startTime);
  return sessionDate.toDateString() === today.toDateString();
};

// Method to check if session is upcoming
gymScheduleSchema.methods.isUpcoming = function () {
  return this.startTime > new Date();
};

export default mongoose.model('GymSchedule', gymScheduleSchema);
