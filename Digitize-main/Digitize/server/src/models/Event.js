import mongoose from 'mongoose';
import { USER_ROLES } from './User.js';

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['workshop', 'trip', 'bazaar', 'booth', 'conference'],
      required: true
    },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    location: { type: String, default: '' },
    description: { type: String },
    averageRating: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    professorName: { type: String, trim: true },
    registrationDeadline: { type: Date },
    price: { type: Number, default: 0 },
    vendorFee: { type: Number, default: 0 },
    capacity: { type: Number },

    // Workshop-specific fields
    shortDescription: { type: String, maxlength: 500 },
    fullAgenda: { type: String, maxlength: 2000 },
    facultyResponsible: {
      type: String,
      enum: ['MET', 'IET', 'BME', 'CS', 'Other'],
      default: 'Other'
    },
    participatingProfessors: [{ type: String, trim: true }],
    requiredBudget: { type: Number, min: 0 },
    fundingSource: {
      type: String,
      enum: ['GUC', 'External'],
      default: 'GUC'
    },
    extraResources: { type: String, maxlength: 1000 },

    // Conference-specific fields
    conferenceWebsite: { type: String, trim: true },

    // Workshop approval fields
    workshopStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending'
    },
    approvalNotes: { type: String },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    approvedAt: { type: Date },

    status: {
      type: String,
      enum: ['draft', 'published', 'cancelled'],
      default: 'published'
    },
    archived: {
      type: Boolean,
      default: false,
      index: true
    },
    archivedAt: { type: Date },
    archivedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    // Optional restriction: which user roles are allowed to register for this event
    allowedRoles: [{ type: String, enum: USER_ROLES }],
    bookedSeats: [{ type: String }], // For trips: list of booked seat numbers
    seatReservations: [{
      seatNumber: String,
      userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      expiresAt: Date
    }],
    // Workshop Proposal Fields
    proposer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Student who proposed it
    certificateUrl: { type: String }, // URL to uploaded certificate
    suggestedProctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Professor suggested as proctor
    proposalStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending'
    },
    rejectionReason: { type: String },
    acceptsVolunteers: { type: Boolean, default: false },
    volunteerRoles: [{
      title: { type: String, required: true },
      description: { type: String },
      isOpen: { type: Boolean, default: true }
    }],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdAt: { type: Date, default: Date.now }
  }
);

export const Event = mongoose.model('Event', eventSchema);
