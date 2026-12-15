import mongoose from "mongoose";

const BoothApplicationSchema = new mongoose.Schema({
  // Reference to the vendor applying
  vendor: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User", 
    required: true 
  },
  
  // Booth details
  boothSize: {
    type: String,
    enum: ["2x2", "4x4"],
    required: true
  },
  
  // Duration of booth setup (1-4 weeks)
  duration: {
    type: Number,
    min: 1,
    max: 4,
    required: true
  },
  
  // Location on platform (coordinates or zone identifier)
  location: {
    zone: { type: String, required: true }, // e.g., "Zone A", "Main Plaza", "Food Court"
    coordinates: {
      x: { type: Number, required: true },
      y: { type: Number, required: true }
    },
    description: { type: String } // Additional location description
  },
  
  // Array of attending individuals (max 5)
  attendingIndividuals: [{
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    idDocument: { type: String, trim: true } // Path to uploaded ID document
  }],
  
  // Application status
  status: {
    type: String,
    enum: ["pending", "approved", "rejected", "active", "completed", "cancelled"],
    default: "pending"
  },
  
  // Booth setup and operational dates
  setupDate: { type: Date },
  endDate: { type: Date },
  
  // Additional notes from vendor
  notes: {
    type: String,
    trim: true
  },
  
  // Admin notes (for approval/rejection)
  adminNotes: {
    type: String,
    trim: true
  },
  
  // Timestamps
  appliedAt: { type: Date, default: Date.now },
  reviewedAt: { type: Date },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  
  // Booth operational status
  isActive: { type: Boolean, default: false },
  activatedAt: { type: Date },
  deactivatedAt: { type: Date },
  cancelledAt: { type: Date }
  ,
  feeAmount: { type: Number },
  paymentStatus: { type: String, enum: ['unpaid','paid','expired'], default: 'unpaid' },
  paymentMethod: { type: String, enum: ['wallet','stripe'], default: undefined },
  paymentDueAt: { type: Date },
  paidAt: { type: Date },
  receiptSentAt: { type: Date },
  stripeCheckoutSessionId: { type: String }
}, { timestamps: true });

// Validation: max 5 attending individuals
BoothApplicationSchema.pre('validate', function(next) {
  if (this.attendingIndividuals && this.attendingIndividuals.length > 5) {
    return next(new Error('Maximum 5 individuals allowed'));
  }
  next();
});

// Calculate end date based on setup date and duration
BoothApplicationSchema.pre('save', function(next) {
  if (this.setupDate && this.duration && !this.endDate) {
    this.endDate = new Date(this.setupDate);
    this.endDate.setDate(this.endDate.getDate() + (this.duration * 7)); // Add weeks
  }
  next();
});

// Index for efficient queries
BoothApplicationSchema.index({ vendor: 1, status: 1 });
BoothApplicationSchema.index({ location: 1, status: 1 });
BoothApplicationSchema.index({ setupDate: 1, endDate: 1 });

export default mongoose.model("BoothApplication", BoothApplicationSchema);
