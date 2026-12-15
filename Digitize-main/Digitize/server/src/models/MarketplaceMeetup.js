import mongoose from 'mongoose';

const marketplaceMeetupSchema = new mongoose.Schema(
  {
    item: { type: mongoose.Schema.Types.ObjectId, ref: 'MarketplaceItem', required: true, index: true },
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    proposedTime: { type: Date, required: true },
    location: { type: String, trim: true, required: true },
    message: { type: String, trim: true },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'declined', 'completed', 'cancelled'],
      default: 'pending',
      index: true
    }
  },
  { timestamps: true }
);

export const MarketplaceMeetup = mongoose.model('MarketplaceMeetup', marketplaceMeetupSchema);
