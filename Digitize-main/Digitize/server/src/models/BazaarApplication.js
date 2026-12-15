import mongoose from "mongoose";

const BazaarApplicationSchema = new mongoose.Schema({
  // Reference to the bazaar
  bazaar: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Event", 
    required: true 
  },
  
  // Reference to the vendor applying
  vendor: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User", 
    required: true 
  },
  
  // Booth size - either 2x2 or 4x4
  boothSize: {
    type: String,
    enum: ["2x2", "4x4"],
    required: true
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
    enum: ["pending", "approved", "rejected", "cancelled"],
    default: "pending"
  },
  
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
BazaarApplicationSchema.pre('validate', function(next) {
  if (this.attendingIndividuals && this.attendingIndividuals.length > 5) {
    return next(new Error('Maximum 5 individuals allowed'));
  }
  next();
});

// Index for efficient queries
BazaarApplicationSchema.index({ bazaar: 1, vendor: 1 }, { unique: true });

export default mongoose.model("BazaarApplication", BazaarApplicationSchema);
