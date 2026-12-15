import mongoose from 'mongoose';

const marketplaceItemSchema = new mongoose.Schema(
  {
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    price: { type: Number, required: true, min: 0 },
    condition: {
      type: String,
      enum: ['new', 'like-new', 'good', 'fair', 'as-is'],
      default: 'good'
    },
    category: { type: String, trim: true, default: 'General' },
    photoUrl: { type: String, trim: true },
    pickupLocation: { type: String, trim: true, required: true },
    status: {
      type: String,
      enum: ['available', 'reserved', 'sold', 'removed'],
      default: 'available',
      index: true
    }
  },
  { timestamps: true }
);

export const MarketplaceItem = mongoose.model('MarketplaceItem', marketplaceItemSchema);
