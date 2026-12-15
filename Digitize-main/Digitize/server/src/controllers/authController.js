import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import Joi from 'joi';
import crypto from 'crypto';
import { User } from '../models/User.js';
import { sendMail } from '../config/mailer.js';

const anyEmail = Joi.string().email();
const gucEmail = Joi.string().email().pattern(/@student\.guc\.edu\.eg$|@guc\.edu\.eg$/).messages({
  'string.pattern.base': 'Email must end with @student.guc.edu.eg or @guc.edu.eg'
});

const registerSchema = Joi.object({
  // role hint (optional client-provided intent)
  role: Joi.string().valid('student', 'staff', 'ta', 'professor', 'vendor').optional().default('student'),
  // common (email rule depends on role)
  email: Joi.alternatives().conditional('role', {
    is: 'vendor',
    then: anyEmail.required(),
    otherwise: gucEmail.required()
  }),
  password: Joi.string().min(6).required(),
  // student/staff/ta/professor
  firstName: Joi.string().min(1).max(60).when('role', { is: Joi.valid('student', 'staff', 'ta', 'professor'), then: Joi.required(), otherwise: Joi.optional() }),
  lastName: Joi.string().min(1).max(60).when('role', { is: Joi.valid('student', 'staff', 'ta', 'professor'), then: Joi.required(), otherwise: Joi.optional() }),
  studentOrStaffId: Joi.string().min(3).max(64).when('role', { is: Joi.valid('student', 'staff', 'ta', 'professor'), then: Joi.required(), otherwise: Joi.optional() }),
  // vendor
  companyName: Joi.string().min(2).max(120).when('role', { is: 'vendor', then: Joi.required(), otherwise: Joi.optional() })
});

export async function register(req, res, next) {
  try {
    const { value, error } = registerSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.message });

    const existing = await User.findOne({ email: value.email });
    if (existing) return res.status(409).json({ message: 'Email already used' });

    const passwordHash = await bcrypt.hash(value.password, 10);

    let roleToAssign = value.role; // Start with the role hint from the client

    // If the role is student or inferred as student, assign directly and send verification
    if (roleToAssign === 'student' || value.email.endsWith('@student.guc.edu.eg')) {
      roleToAssign = 'student';
    } else if (value.email.endsWith('@guc.edu.eg')) {
      // For staff/TA/professor, still require admin verification initially
      roleToAssign = 'pendingVerification';
    } else {
      // For vendors, also require admin verification initially
      roleToAssign = 'pendingVerification';
    }

    // Build user document
    const userDoc = {
      firstName: value.firstName,
      lastName: value.lastName,
      name: value.firstName && value.lastName ? `${value.firstName} ${value.lastName}` : undefined,
      email: value.email,
      passwordHash,
      studentOrStaffId: value.studentOrStaffId,
      companyName: value.companyName,
      role: roleToAssign
    };

    const user = await User.create(userDoc);

    // If the user is a student, send email verification immediately
    if (roleToAssign === 'student') {
      const token = crypto.randomBytes(32).toString('hex');
      user.emailVerificationToken = token;
      user.emailVerificationTokenExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
      await user.save();

      const apiBase = process.env.API_BASE_URL || `http://localhost:${process.env.PORT || 4000}`;
      const verifyUrl = `${apiBase}/api/auth/verify-email?token=${encodeURIComponent(token)}`;
      try {
        await sendMail({
          to: user.email,
          subject: 'Verify your account',
          html: `<p>Welcome! Please verify your email to activate your account.</p>
                 <p><a href="${verifyUrl}">Click here to verify</a></p>`
        });
      } catch (mailErr) {
        console.error('Failed to send verification email:', mailErr);
      }
    }

    res.status(201).json({ user: publicUser(user) });
  } catch (err) { next(err); }
}

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

export async function login(req, res, next) {
  try {
    const { value, error } = loginSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.message });

    const user = await User.findOne({ email: value.email });
    if (!user) return res.status(401).json({ message: 'Invalid email or password' });

    const valid = await bcrypt.compare(value.password, user.passwordHash);
    if (!valid) return res.status(401).json({ message: 'Invalid email or password' });

    // Check if user is blocked
    if (user.status === 'blocked') {
      return res.status(403).json({ message: 'Account has been blocked. Please contact an administrator.' });
    }

    // Only verified users or admins/eventOffice can login
    const allowedRoles = ['student', 'staff', 'ta', 'professor', 'vendor', 'admin', 'eventOffice'];
    if (!allowedRoles.includes(user.role)) {
      return res.status(403).json({ message: 'Account requires admin verification' });
    }

    // Specific checks based on role
    if (user.role === 'pendingVerification') {
      return res.status(403).json({ message: 'Account requires admin verification' });
    }

    if (!user.isEmailVerified && !['admin', 'eventOffice', 'vendor'].includes(user.role)) {
      return res.status(403).json({ message: 'Email not verified. Please check your inbox.' });
    }

    const token = signToken(user);
    res.json({ token, user: publicUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function me(req, res) {

  const user = await User.findById(req.user.id).lean();

  res.json({ user: user && publicUser(user) });

}



export async function verifyUser(req, res, next) {

  try {

    const schema = Joi.object({ userId: Joi.string().required(), role: Joi.string().valid('student', 'staff', 'ta', 'professor', 'vendor').required() });

    const { value, error } = schema.validate(req.body);

    if (error) return res.status(400).json({ message: error.message });



    const user = await User.findById(value.userId);

    if (!user) return res.status(404).json({ message: 'User not found' });



    user.role = value.role;

    

    if (value.role === 'vendor') {

      // Vendors don't need email verification - they can login immediately

      user.isEmailVerified = true;

      user.status = 'active';

      await user.save();

    } else {

      // Other roles need email verification

      // Generate email verification token valid for 24 hours

      const token = crypto.randomBytes(32).toString('hex');

      user.emailVerificationToken = token;

      user.emailVerificationTokenExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

      await user.save();



      // Send verification email with link that redirects to login upon success

      const apiBase = process.env.API_BASE_URL || `http://localhost:${process.env.PORT || 4000}`;

      const verifyUrl = `${apiBase}/api/auth/verify-email?token=${encodeURIComponent(token)}`;

      try {

        await sendMail({

          to: user.email,

          subject: 'Verify your account',

          html: `<p>Your role has been approved. Please verify your email to activate your account.</p>

                 <p><a href="${verifyUrl}">Click here to verify and proceed to login</a></p>`

        });

      } catch (mailErr) {

        // Do not block the API; surface the issue to admins if needed

        console.error('Failed to send verification email:', mailErr);

      }

    }



    res.json({ user: publicUser(user) });

  } catch (err) { next(err); }

}



export async function verifyEmail(req, res, next) {
  try {
    const schema = Joi.object({ token: Joi.string().required() });
    const { value, error } = schema.validate(req.query);
    if (error) return res.status(400).send('Invalid verification link');

    const user = await User.findOne({ emailVerificationToken: value.token });
    if (!user) return res.status(400).send('Invalid or expired verification link');
    if (!user.emailVerificationTokenExpiresAt || user.emailVerificationTokenExpiresAt < new Date()) {
      return res.status(400).send('Verification link has expired');
    }

    // Set user as verified and active
    user.isEmailVerified = true;
    user.status = 'active';
    user.emailVerificationToken = undefined;
    user.emailVerificationTokenExpiresAt = undefined;
    await user.save();

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5001';
    return res.redirect(`${clientUrl}/login?verified=1`);
  } catch (err) {
    next(err);
  }
}

export async function listPending(req, res, next) {
  try {
    const users = await User.find({ role: 'pendingVerification' }).lean();
    res.json({ users: users.map(publicUser) });
  } catch (err) { next(err); }
}

export async function listAdmins(req, res, next) {
  try {
    const users = await User.find({ role: { $in: ['admin', 'eventOffice'] } }).lean();
    res.json({ users: users.map(publicUser) });
  } catch (err) { next(err); }
}

export async function createAdmin(req, res, next) {
  try {
    const schema = Joi.object({
      firstName: Joi.string().min(1).max(60).required(),
      lastName: Joi.string().min(1).max(60).required(),
      email: Joi.string().email().required(),
      password: Joi.string().min(6).required(),
      role: Joi.string().valid('admin', 'eventOffice').required()
    });
    
    const { value, error } = schema.validate(req.body);
    if (error) return res.status(400).json({ message: error.message });

    const existing = await User.findOne({ email: value.email });
    if (existing) return res.status(409).json({ message: 'Email already used' });

    const passwordHash = await bcrypt.hash(value.password, 10);
    const user = await User.create({
      firstName: value.firstName,
      lastName: value.lastName,
      name: `${value.firstName} ${value.lastName}`,
      email: value.email,
      passwordHash,
      role: value.role,
      isEmailVerified: true // Admin accounts don't need email verification
    });

    res.status(201).json({ user: publicUser(user) });
  } catch (err) { next(err); }
}

export async function deleteAdmin(req, res, next) {
  try {
    const { userId } = req.params;
    const user = await User.findById(userId);
    
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (!['admin', 'eventOffice'].includes(user.role)) {
      return res.status(400).json({ message: 'Can only delete admin or events office accounts' });
    }

    await User.findByIdAndDelete(userId);
    res.json({ message: 'Account deleted successfully' });
  } catch (err) { next(err); }
}

function signToken(user) {
  const payload = { id: user._id.toString(), role: user.role };
  const secret = process.env.JWT_SECRET || 'dev_jwt_secret_do_not_use_in_prod';
  return jwt.sign(payload, secret, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
}

function publicUser(u) {
  return {
    id: u._id?.toString() || u.id,
    firstName: u.firstName,
    lastName: u.lastName,
    name: u.name,
    email: u.email,
    role: u.role,
    studentOrStaffId: u.studentOrStaffId,
    companyName: u.companyName,
    walletBalance: u.walletBalance
  };
}
