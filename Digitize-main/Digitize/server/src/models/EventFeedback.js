import mongoose from 'mongoose';

const authorSnapshotSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    role: { type: String, trim: true }
  },
  { _id: false }
);

const eventFeedbackSchema = new mongoose.Schema(
  {
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    authorSnapshot: authorSnapshotSchema,
    rating: { type: Number, min: 1, max: 5, required: true },
    comment: { type: String, maxlength: 1000, default: '' },
    status: {
      type: String,
      enum: ['active', 'deletedByAdmin', 'deletedByAuthor'],
      default: 'active',
      index: true
    },
    deletedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    deletedAt: { type: Date, default: null },
    warningEmailSent: { type: Boolean, default: false }
  },
  { timestamps: true }
);

eventFeedbackSchema.index({ event: 1, author: 1 }, { unique: true });
eventFeedbackSchema.index({ event: 1, status: 1 });

export const EventFeedback = mongoose.model('EventFeedback', eventFeedbackSchema);
