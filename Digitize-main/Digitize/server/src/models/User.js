import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// Supported roles for Campus Events Platform
export const USER_ROLES = [
  'student',
  'staff',
  'ta',
  'professor',
  'vendor',
  'admin',
  'eventOffice',
  'pendingVerification'
];

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, trim: true },
    lastName: { type: String, trim: true },
    // For legacy compatibility; some existing data may have a single name
    name: { type: String, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    // Student/Staff identifying fields
    studentOrStaffId: { type: String, trim: true },
    // Vendor specific
    companyName: { type: String, trim: true },
    taxDocument: { type: String }, // path to uploaded tax card
    logo: { type: String }, // path to uploaded company logo
    profilePhoto: { type: String },
    // Event favorites
    favoriteEvents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Event' }],
    // Role management
    role: {
      type: String,
      enum: USER_ROLES,
      default: 'student'
    }
    ,
    // Email verification
    isEmailVerified: { type: Boolean, default: false },
    emailVerificationToken: { type: String, index: true },
    emailVerificationTokenExpiresAt: { type: Date },
    // User status
    status: { type: String, enum: ['active', 'blocked'], default: 'active', index: true },
    lastLoginAt: { type: Date },
    walletBalance: { type: Number, default: 0 },
    communityHours: { type: Number, default: 0 }
  },
  { timestamps: true }
);

userSchema.methods.comparePassword = async function (password) {
  return bcrypt.compare(password, this.passwordHash);
};

export const User = mongoose.model('User', userSchema);
