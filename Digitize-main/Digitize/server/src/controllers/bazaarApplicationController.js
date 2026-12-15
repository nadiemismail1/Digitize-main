import BazaarApplication from '../models/BazaarApplication.js';
import { Event } from '../models/Event.js';
import { User } from '../models/User.js';
import Joi from 'joi';
import { createNotificationForRoles } from './notificationController.js';
import { sendMail } from '../config/mailer.js';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Multer configuration for ID document uploads
const uploadRoot = path.resolve('uploads');
const ensureDir = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

const idStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const subDir = 'vendor-ids';
    const uploadPath = path.join(uploadRoot, subDir);
    ensureDir(uploadPath);
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/\s+/g, '-');
    const applicationId = req.params.applicationId || req.params.id || 'unknown';
    const individualIndex = req.body.individualIndex || '0';
    cb(null, `${applicationId}-individual-${individualIndex}-${Date.now()}-${safeName}`);
  },
});

const allowedIdMimeTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];

const idFileFilter = (req, file, cb) => {
  if (allowedIdMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('ID document must be a PDF or image file (JPEG/PNG)'), false);
  }
};

export const uploadIdDocument = multer({ 
  storage: idStorage, 
  fileFilter: idFileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// Validation schema for bazaar application
const bazaarApplicationSchema = Joi.object({
  boothSize: Joi.string().valid('2x2', '4x4').required(),
  attendingIndividuals: Joi.array().items(
    Joi.object({
      name: Joi.string().min(1).max(100).required(),
      email: Joi.string().email().required()
    })
  ).min(1).max(5).required(),
  notes: Joi.string().max(500).allow('').optional()
});

// Apply for a bazaar
export const applyForBazaar = async (req, res, next) => {
  try {
    const bazaarId = req.params.id;
    const { value, error } = bazaarApplicationSchema.validate(req.body);
    
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const vendorId = req.user.id;

    // Check if bazaar exists and is still accepting applications
    const bazaar = await Event.findById(bazaarId);
    if (!bazaar) {
      return res.status(404).json({ message: 'Bazaar not found' });
    }

    // Check if registration deadline has passed
    const deadline = new Date(bazaar.registrationDeadline);
    if (new Date() > deadline) {
      return res.status(400).json({ 
        message: 'Registration deadline has passed for this bazaar' 
      });
    }

    // Check if vendor already applied for this bazaar
    const existingApplication = await BazaarApplication.findOne({
      bazaar: bazaarId,
      vendor: vendorId
    });

    if (existingApplication) {
      return res.status(409).json({ 
        message: 'You have already applied for this bazaar' 
      });
    }

    // Create the bazaar application
    const application = await BazaarApplication.create({
      bazaar: bazaarId,
      vendor: vendorId,
      boothSize: value.boothSize,
      attendingIndividuals: value.attendingIndividuals,
      notes: value.notes
    });

    // Populate the response
    await application.populate([
      { path: 'bazaar', select: 'title description location startDate endDate registrationDeadline' },
      { path: 'vendor', select: 'firstName lastName email companyName' }
    ]);

    // Create notifications for Events Office/Admin
    const vendorName = application.vendor.companyName || 
                       `${application.vendor.firstName || ''} ${application.vendor.lastName || ''}`.trim() || 
                       application.vendor.email;
    
    await createNotificationForRoles(
      ['eventOffice', 'admin'],
      {
        type: 'vendor_request',
        title: 'New Bazaar Application',
        message: `${vendorName} has submitted a new bazaar application for "${application.bazaar.title}"`,
        link: '/admin/vendor-requests',
        metadata: {
          applicationId: application._id,
          applicationType: 'bazaar',
          bazaarId: bazaarId,
          vendorId: vendorId
        }
      }
    );

    res.status(201).json(application);
  } catch (err) {
    next(err);
  }
};

// Get vendor's bazaar applications
export const getVendorBazaarApplications = async (req, res, next) => {
  try {
    const vendorId = req.user.id;
    
    const applications = await BazaarApplication.find({ vendor: vendorId })
      .populate('bazaar', 'title description location startDate endDate registrationDeadline')
      .sort({ appliedAt: -1 });

    res.json(applications);
  } catch (err) {
    next(err);
  }
};

// Get specific bazaar application details
export const getBazaarApplication = async (req, res, next) => {
  try {
    const applicationId = req.params.applicationId;
    const userId = req.user.id;
    const userRole = req.user.role;

    const application = await BazaarApplication.findById(applicationId)
      .populate('bazaar', 'title description location startDate endDate registrationDeadline')
      .populate('vendor', 'firstName lastName email companyName')
      .populate('reviewedBy', 'firstName lastName');

    if (!application) {
      return res.status(404).json({ message: 'Bazaar application not found' });
    }

    // Check if user can view this application
    if (application.vendor._id.toString() !== userId && !['admin', 'eventOffice'].includes(userRole)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(application);
  } catch (err) {
    next(err);
  }
};

// Admin/Events Office: Get all bazaar applications
export const getAllBazaarApplications = async (req, res, next) => {
  try {
    const { status, bazaarId, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (status) {
      query.status = status;
    }
    if (bazaarId) {
      query.bazaar = bazaarId;
    }

    const applications = await BazaarApplication.find(query)
      .populate('bazaar', 'title description location startDate endDate registrationDeadline')
      .populate('vendor', 'firstName lastName email companyName')
      .populate('reviewedBy', 'firstName lastName')
      .sort({ appliedAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await BazaarApplication.countDocuments(query);

    res.json({
      applications,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (err) {
    next(err);
  }
};

// Admin/Events Office: Update bazaar application status
export const updateBazaarApplicationStatus = async (req, res, next) => {
  try {
    const applicationId = req.params.applicationId;
    const { status, adminNotes } = req.body;

    // Validate status
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ 
        message: 'Invalid status. Must be approved or rejected' 
      });
    }

    const application = await BazaarApplication.findById(applicationId);
    if (!application) {
      return res.status(404).json({ message: 'Bazaar application not found' });
    }

    application.status = status;
    application.adminNotes = adminNotes;
    application.reviewedAt = new Date();
    application.reviewedBy = req.user.id;

    // Get vendor email
    const vendor = await User.findById(application.vendor).lean();
    const vendorEmail = vendor?.email;
    const vendorName = vendor?.companyName || `${vendor?.firstName || ''} ${vendor?.lastName || ''}`.trim() || vendorEmail;

    if (status === 'approved') {
      const bazaar = await Event.findById(application.bazaar).lean();
      let fee = Number(bazaar?.vendorFee || 0);
      if (!fee || fee <= 0) {
        const sizeBase = application.boothSize === '4x4' ? 1800 : 1000;
        const loc = (bazaar?.location || '').toLowerCase();
        const zoneMult = loc.includes('platform') || loc.includes('main') || loc.includes('plaza') ? 1.5 : loc.includes('garden') || loc.includes('b building') ? 1.2 : 1.0;
        fee = Math.round(sizeBase * zoneMult);
      }
      application.feeAmount = fee;
      application.paymentStatus = 'unpaid';
      application.paymentDueAt = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
      
      // Send email notification to vendor and mouradayman321@gmail.com
      const emailHtml = `
        <h2>Bazaar Application Approved</h2>
        <p>Dear ${vendorName},</p>
        <p>Your bazaar application has been <strong>approved</strong>.</p>
        <p><strong>Bazaar:</strong> ${bazaar?.title || 'N/A'}</p>
        <p><strong>Booth Size:</strong> ${application.boothSize}</p>
        <p><strong>Fee:</strong> ${fee.toLocaleString()} ${process.env.STRIPE_CURRENCY || 'EGP'}</p>
        <p><strong>Payment Deadline:</strong> ${application.paymentDueAt.toLocaleString()}</p>
        <p>Please pay within 3 days to confirm your participation.</p>
        ${application.adminNotes ? `<p><strong>Notes:</strong> ${application.adminNotes}</p>` : ''}
      `;
      
      try {
        if (vendorEmail) {
          await sendMail({
            to: vendorEmail,
            subject: `Bazaar Application Approved - Payment Required`,
            html: emailHtml
          });
        }
        // Also send to mouradayman321@gmail.com and testvendor@example.com
        const notificationEmails = ['mouradayman321@gmail.com', 'testvendor@example.com'];
        for (const email of notificationEmails) {
          try {
            await sendMail({
              to: email,
              subject: `Bazaar Application Approved - ${vendorName}`,
              html: emailHtml
            });
          } catch (emailErr) {
            console.error(`Failed to send email to ${email}:`, emailErr);
          }
        }
      } catch (err) {
        console.error('Failed to send approval email:', err);
      }
    } else if (status === 'rejected') {
      // Send rejection email notification
      const emailHtml = `
        <h2>Bazaar Application Rejected</h2>
        <p>Dear ${vendorName},</p>
        <p>We regret to inform you that your bazaar application has been <strong>rejected</strong>.</p>
        <p><strong>Bazaar:</strong> ${(await Event.findById(application.bazaar).lean())?.title || 'N/A'}</p>
        <p><strong>Booth Size:</strong> ${application.boothSize}</p>
        ${application.adminNotes ? `<p><strong>Reason:</strong> ${application.adminNotes}</p>` : '<p>Please contact the Events Office for more information.</p>'}
      `;
      
      try {
        if (vendorEmail) {
          await sendMail({
            to: vendorEmail,
            subject: `Bazaar Application Rejected`,
            html: emailHtml
          });
        }
        // Also send to mouradayman321@gmail.com and testvendor@example.com
        const notificationEmails = ['mouradayman321@gmail.com', 'testvendor@example.com'];
        for (const email of notificationEmails) {
          try {
            await sendMail({
              to: email,
              subject: `Bazaar Application Rejected - ${vendorName}`,
              html: emailHtml
            });
          } catch (emailErr) {
            console.error(`Failed to send email to ${email}:`, emailErr);
          }
        }
      } catch (err) {
        console.error('Failed to send rejection email:', err);
      }
    }

    await application.save();

    // Populate response
    await application.populate([
      { path: 'bazaar', select: 'title description location startDate endDate registrationDeadline' },
      { path: 'vendor', select: 'firstName lastName email companyName' },
      { path: 'reviewedBy', select: 'firstName lastName' }
    ]);

    res.json(application);
  } catch (err) {
    next(err);
  }
};

// Upload ID document for an attending individual
export const uploadIndividualId = async (req, res, next) => {
  try {
    console.log('[uploadIndividualId] Request received:', {
      applicationId: req.params.applicationId,
      individualIndex: req.body.individualIndex,
      hasFile: !!req.file,
      fileInfo: req.file ? { originalname: req.file.originalname, mimetype: req.file.mimetype, size: req.file.size } : null
    });

    const applicationId = req.params.applicationId;
    const individualIndex = parseInt(req.body.individualIndex);
    
    if (isNaN(individualIndex) || individualIndex < 0) {
      return res.status(400).json({ message: 'Invalid individual index' });
    }

    if (!req.file) {
      console.error('[uploadIndividualId] No file in request');
      return res.status(400).json({ message: 'No file uploaded. Please ensure you are sending a file with the field name "idDocument"' });
    }

    const application = await BazaarApplication.findById(applicationId);
    if (!application) {
      return res.status(404).json({ message: 'Bazaar application not found' });
    }

    // Check if vendor owns this application
    if (application.vendor.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Check if individual index is valid
    if (individualIndex >= application.attendingIndividuals.length) {
      return res.status(400).json({ message: 'Invalid individual index' });
    }

    // Normalize file path - store relative path from uploads directory
    let filePath = req.file.path.replace(/\\/g, '/');
    // Extract path relative to uploads directory
    const uploadsIndex = filePath.indexOf('uploads/');
    if (uploadsIndex !== -1) {
      filePath = filePath.substring(uploadsIndex);
    } else {
      // Fallback: use filename only
      filePath = `vendor-ids/${req.file.filename}`;
    }
    
    // Update the individual's ID document
    if (!application.attendingIndividuals[individualIndex]) {
      application.attendingIndividuals[individualIndex] = {};
    }
    application.attendingIndividuals[individualIndex].idDocument = filePath;
    
    await application.save();

    console.log('[uploadIndividualId] Success:', {
      applicationId,
      individualIndex,
      filePath,
      individualName: application.attendingIndividuals[individualIndex]?.name
    });

    res.json({ 
      message: 'ID document uploaded successfully',
      idDocument: `/${filePath}`,
      individualIndex,
      individual: application.attendingIndividuals[individualIndex]
    });
  } catch (err) {
    console.error('[uploadIndividualId] Error:', err);
    next(err);
  }
};
