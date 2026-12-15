import mongoose from 'mongoose';

const VendorLoyaltySchema = new mongoose.Schema({
  vendor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  discountRate: {
    type: Number,
    min: 0,
    max: 100,
    required: true
  },
  promoCode: {
    type: String,
    trim: true,
    required: true
  },
  termsAndConditions: {
    type: String,
    trim: true,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'active', 'cancelled'],
    default: 'pending'
  },
  appliedAt: {
    type: Date,
    default: Date.now
  },
  activatedAt: {
    type: Date
  },
  cancelledAt: {
    type: Date
  }
}, { timestamps: true });

export default mongoose.model('VendorLoyalty', VendorLoyaltySchema);
