import BoothApplication from '../models/BoothApplication.js';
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
    const applicationId = req.params.applicationId || 'unknown';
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

// Validation schema for booth application
const boothApplicationSchema = Joi.object({
  boothSize: Joi.string().valid('2x2', '4x4').required(),
  duration: Joi.number().integer().min(1).max(4).required(),
  location: Joi.object({
    zone: Joi.string().required(),
    coordinates: Joi.object({
      x: Joi.number().required(),
      y: Joi.number().required()
    }).required(),
    description: Joi.string().optional()
  }).required(),
  attendingIndividuals: Joi.array().items(
    Joi.object({
      name: Joi.string().min(1).max(100).required(),
      email: Joi.string().email().required()
    })
  ).min(1).max(5).required(),
  setupDate: Joi.date().min('now').required(),
  notes: Joi.string().max(500).allow('').optional()
});

// Apply for a booth on the platform
export const applyForBooth = async (req, res, next) => {
  try {
    const { value, error } = boothApplicationSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const vendorId = req.user.id;

    // Check if vendor has an active booth application
    const existingActiveApplication = await BoothApplication.findOne({
      vendor: vendorId,
      status: { $in: ['pending', 'approved', 'active'] }
    });

    if (existingActiveApplication) {
      return res.status(409).json({ 
        message: 'You already have an active booth application. Please wait for it to be processed or completed.' 
      });
    }

    // Check if the requested location is available
    const conflictingApplication = await BoothApplication.findOne({
      'location.zone': value.location.zone,
      'location.coordinates.x': value.location.coordinates.x,
      'location.coordinates.y': value.location.coordinates.y,
      status: { $in: ['approved', 'active'] },
      $or: [
        {
          setupDate: { $lte: value.setupDate },
          endDate: { $gte: value.setupDate }
        },
        {
          setupDate: { $lte: new Date(value.setupDate.getTime() + (value.duration * 7 * 24 * 60 * 60 * 1000)) },
          endDate: { $gte: new Date(value.setupDate.getTime() + (value.duration * 7 * 24 * 60 * 60 * 1000)) }
        },
        {
          setupDate: { $gte: value.setupDate },
          endDate: { $lte: new Date(value.setupDate.getTime() + (value.duration * 7 * 24 * 60 * 60 * 1000)) }
        }
      ]
    });

    if (conflictingApplication) {
      return res.status(409).json({ 
        message: 'This location is not available for the requested duration. Please choose a different location or time.' 
      });
    }

    // Create the booth application
    const application = await BoothApplication.create({
      vendor: vendorId,
      boothSize: value.boothSize,
      duration: value.duration,
      location: value.location,
      attendingIndividuals: value.attendingIndividuals,
      setupDate: value.setupDate,
      notes: value.notes
    });

    // Populate the response
    await application.populate([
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
        title: 'New Booth Application',
        message: `${vendorName} has submitted a new booth application for ${value.location.zone}`,
        link: '/admin/vendor-requests',
        metadata: {
          applicationId: application._id,
          applicationType: 'booth',
          vendorId: vendorId,
          location: value.location
        }
      }
    );

    res.status(201).json(application);
  } catch (err) {
    next(err);
  }
};

// Get vendor's booth applications
export const getVendorBoothApplications = async (req, res, next) => {
  try {
    const vendorId = req.user.id;
    
    const applications = await BoothApplication.find({ vendor: vendorId })
      .sort({ appliedAt: -1 });

    res.json(applications);
  } catch (err) {
    next(err);
  }
};

// Get specific booth application details
export const getBoothApplication = async (req, res, next) => {
  try {
    const applicationId = req.params.applicationId;
    const userId = req.user.id;
    const userRole = req.user.role;

    const application = await BoothApplication.findById(applicationId)
      .populate('vendor', 'firstName lastName email companyName')
      .populate('reviewedBy', 'firstName lastName');

    if (!application) {
      return res.status(404).json({ message: 'Booth application not found' });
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

// Admin/Events Office: Get all booth applications
export const getAllBoothApplications = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (status) {
      query.status = status;
    }

    const applications = await BoothApplication.find(query)
      .populate('vendor', 'firstName lastName email companyName')
      .populate('reviewedBy', 'firstName lastName')
      .sort({ appliedAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await BoothApplication.countDocuments(query);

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

// Admin/Events Office: Update booth application status
export const updateBoothApplicationStatus = async (req, res, next) => {
  try {
    const applicationId = req.params.applicationId;
    const { status, adminNotes, setupDate } = req.body;

    // Validate status
    if (!['approved', 'rejected', 'active', 'completed', 'cancelled'].includes(status)) {
      return res.status(400).json({ 
        message: 'Invalid status. Must be approved, rejected, active, completed, or cancelled' 
      });
    }

    const application = await BoothApplication.findById(applicationId);
    if (!application) {
      return res.status(404).json({ message: 'Booth application not found' });
    }

    application.status = status;
    application.adminNotes = adminNotes;
    application.reviewedAt = new Date();
    application.reviewedBy = req.user.id;

    if (setupDate && status === 'approved') {
      application.setupDate = new Date(setupDate);
    }

    if (status === 'active') {
      application.isActive = true;
      application.activatedAt = new Date();
    }

    if (status === 'completed' || status === 'cancelled') {
      application.isActive = false;
      application.deactivatedAt = new Date();
    }

    // Get vendor email
    const vendor = await User.findById(application.vendor).lean();
    const vendorEmail = vendor?.email;
    const vendorName = vendor?.companyName || `${vendor?.firstName || ''} ${vendor?.lastName || ''}`.trim() || vendorEmail;

    if (status === 'approved') {
      const sizeBase = application.boothSize === '4x4' ? 1500 : 900;
      const zone = (application.location?.zone || '').toLowerCase();
      const zoneMult = zone.includes('platform') || zone.includes('main') ? 1.5 : zone.includes('garden') || zone.includes('building') ? 1.2 : zone.includes('basketball') ? 1.1 : 1.0;
      const weeks = Number(application.duration || 1);
      const fee = Math.round(sizeBase * zoneMult * weeks);
      application.feeAmount = fee;
      application.paymentStatus = 'unpaid';
      application.paymentDueAt = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
      
      // Send email notification to vendor and mouradayman321@gmail.com
      const emailHtml = `
        <h2>Booth Application Approved</h2>
        <p>Dear ${vendorName},</p>
        <p>Your booth application has been <strong>approved</strong>.</p>
        <p><strong>Location:</strong> ${application.location?.zone || 'N/A'}</p>
        <p><strong>Booth Size:</strong> ${application.boothSize}</p>
        <p><strong>Duration:</strong> ${application.duration} week(s)</p>
        <p><strong>Fee:</strong> ${fee.toLocaleString()} ${process.env.STRIPE_CURRENCY || 'EGP'}</p>
        <p><strong>Payment Deadline:</strong> ${application.paymentDueAt.toLocaleString()}</p>
        <p>Please pay within 3 days to activate your booth.</p>
        ${application.adminNotes ? `<p><strong>Notes:</strong> ${application.adminNotes}</p>` : ''}
      `;
      
      try {
        if (vendorEmail) {
          await sendMail({
            to: vendorEmail,
            subject: `Booth Application Approved - Payment Required`,
            html: emailHtml
          });
        }
        // Also send to mouradayman321@gmail.com and testvendor@example.com
        const notificationEmails = ['mouradayman321@gmail.com', 'testvendor@example.com'];
        for (const email of notificationEmails) {
          try {
            await sendMail({
              to: email,
              subject: `Booth Application Approved - ${vendorName}`,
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
        <h2>Booth Application Rejected</h2>
        <p>Dear ${vendorName},</p>
        <p>We regret to inform you that your booth application has been <strong>rejected</strong>.</p>
        <p><strong>Location:</strong> ${application.location?.zone || 'N/A'}</p>
        <p><strong>Booth Size:</strong> ${application.boothSize}</p>
        <p><strong>Duration:</strong> ${application.duration} week(s)</p>
        ${application.adminNotes ? `<p><strong>Reason:</strong> ${application.adminNotes}</p>` : '<p>Please contact the Events Office for more information.</p>'}
      `;
      
      try {
        if (vendorEmail) {
          await sendMail({
            to: vendorEmail,
            subject: `Booth Application Rejected`,
            html: emailHtml
          });
        }
        // Also send to mouradayman321@gmail.com and testvendor@example.com
        const notificationEmails = ['mouradayman321@gmail.com', 'testvendor@example.com'];
        for (const email of notificationEmails) {
          try {
            await sendMail({
              to: email,
              subject: `Booth Application Rejected - ${vendorName}`,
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
      { path: 'vendor', select: 'firstName lastName email companyName' },
      { path: 'reviewedBy', select: 'firstName lastName' }
    ]);

    res.json(application);
  } catch (err) {
    next(err);
  }
};

// Get platform map with available locations
export const getPlatformMap = async (req, res, next) => {
  try {
    // This would typically come from a database or configuration
    // For now, we'll return a sample map structure
    const platformMap = {
      zones: [
        {
          id: 'zone-a',
          name: 'Platform - Main Area',
          description: 'Central platform location with high foot traffic',
          coordinates: { x: 0, y: 0, width: 100, height: 50 },
          boothSpots: [
            { id: 'a1', x: 10, y: 10, available: true },
            { id: 'a2', x: 30, y: 10, available: true },
            { id: 'a3', x: 50, y: 10, available: true },
            { id: 'a4', x: 70, y: 10, available: true },
            { id: 'a5', x: 10, y: 30, available: true },
            { id: 'a6', x: 30, y: 30, available: true },
            { id: 'a7', x: 50, y: 30, available: true },
            { id: 'a8', x: 70, y: 30, available: true }
          ]
        },
        {
          id: 'zone-b',
          name: 'Garden in B Building',
          description: 'Beautiful garden area in B building with natural surroundings',
          coordinates: { x: 100, y: 0, width: 80, height: 60 },
          boothSpots: [
            { id: 'b1', x: 110, y: 10, available: true },
            { id: 'b2', x: 130, y: 10, available: true },
            { id: 'b3', x: 150, y: 10, available: true },
            { id: 'b4', x: 170, y: 10, available: true },
            { id: 'b5', x: 110, y: 30, available: true },
            { id: 'b6', x: 130, y: 30, available: true },
            { id: 'b7', x: 150, y: 30, available: true },
            { id: 'b8', x: 170, y: 30, available: true }
          ]
        },
        {
          id: 'zone-c',
          name: 'Basketball Court Area',
          description: 'Active sports area near basketball court with high student traffic',
          coordinates: { x: 0, y: 50, width: 90, height: 40 },
          boothSpots: [
            { id: 'c1', x: 10, y: 60, available: true },
            { id: 'c2', x: 30, y: 60, available: true },
            { id: 'c3', x: 50, y: 60, available: true },
            { id: 'c4', x: 70, y: 60, available: true },
            { id: 'c5', x: 10, y: 80, available: true },
            { id: 'c6', x: 30, y: 80, available: true },
            { id: 'c7', x: 50, y: 80, available: true },
            { id: 'c8', x: 70, y: 80, available: true }
          ]
        }
      ]
    };

    // Check availability for each spot based on existing applications
    const activeApplications = await BoothApplication.find({
      status: { $in: ['approved', 'active'] }
    });

    // Mark occupied spots as unavailable
    platformMap.zones.forEach(zone => {
      zone.boothSpots.forEach(spot => {
        const isOccupied = activeApplications.some(app => 
          app.location.zone === zone.name &&
          app.location.coordinates.x === spot.x &&
          app.location.coordinates.y === spot.y
        );
        spot.available = !isOccupied;
      });
    });

    res.json(platformMap);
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

    const application = await BoothApplication.findById(applicationId);
    if (!application) {
      return res.status(404).json({ message: 'Booth application not found' });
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

