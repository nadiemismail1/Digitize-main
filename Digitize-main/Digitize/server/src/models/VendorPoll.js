import mongoose from 'mongoose';

const vendorOptionSchema = new mongoose.Schema(
  {
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    boothSize: { type: String, enum: ['2x2', '4x4', 'custom'], default: '2x2' },
    note: { type: String, trim: true },
    votes: { type: Number, default: 0 }
  },
  { _id: false }
);

const vendorVoteSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    votedAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const vendorPollSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    durationStart: { type: Date, required: true },
    durationEnd: { type: Date, required: true },
    vendors: [vendorOptionSchema],
    votes: [vendorVoteSchema],
    status: { type: String, enum: ['open', 'closed'], default: 'open', index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  { timestamps: true, collection: 'vendorpolls' }
);

vendorPollSchema.index({ status: 1, durationStart: 1 });
vendorPollSchema.index({ 'votes.user': 1 });

export const VendorPoll = mongoose.model('VendorPoll', vendorPollSchema);
