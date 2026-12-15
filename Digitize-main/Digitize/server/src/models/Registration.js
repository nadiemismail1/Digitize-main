import mongoose from 'mongoose';

const registrationSchema = new mongoose.Schema(
  {
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
    role: { type: String, enum: ['student', 'staff', 'ta', 'professor'], required: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    universityId: { type: String, required: true, trim: true },
    paymentStatus: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending', index: true },
    paymentMethod: { type: String, enum: ['wallet', 'stripe'], index: true },
    amount: { type: Number, default: 0 },
    seatNumber: { type: String }, // For trips
    stripeCheckoutSessionId: { type: String },
    paidAt: { type: Date },
    receiptSentAt: { type: Date },
    refundedAt: { type: Date },
    refundAmount: { type: Number },
    certificateSentAt: { type: Date },
    certificateCode: { type: String, trim: true },
    createdAt: { type: Date, default: Date.now }
  }
);

// Prevent duplicate registrations for the same event using email or universityId
registrationSchema.index({ event: 1, email: 1 }, { unique: true });
registrationSchema.index({ event: 1, universityId: 1 }, { unique: true });
registrationSchema.index({ event: 1, certificateSentAt: 1 });

export const Registration = mongoose.model('Registration', registrationSchema);





