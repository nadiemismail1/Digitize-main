import Joi from 'joi';
import VendorLoyalty from '../models/VendorLoyalty.js';
import { createNotificationForRoles, createNotification } from './notificationController.js';

const loyaltySchema = Joi.object({
  discountRate: Joi.number().min(0).max(100).required(),
  promoCode: Joi.string().max(50).required(),
  termsAndConditions: Joi.string().max(2000).required()
});

export const getVendorLoyalty = async (req, res, next) => {
  try {
    const record = await VendorLoyalty.findOne({ vendor: req.user.id });
    res.json(record || null);
  } catch (err) {
    next(err);
  }
};

export const applyForLoyalty = async (req, res, next) => {
  try {
    const { value, error } = loyaltySchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const existing = await VendorLoyalty.findOne({ vendor: req.user.id });
    if (existing && existing.status !== 'cancelled') {
      return res.status(400).json({ message: 'You already have an active or pending loyalty application.' });
    }

    const payload = {
      vendor: req.user.id,
      discountRate: value.discountRate,
      promoCode: value.promoCode,
      termsAndConditions: value.termsAndConditions,
      status: 'pending',
      appliedAt: new Date(),
      cancelledAt: null
    };

    let record;
    if (existing) {
      existing.set(payload);
      record = await existing.save();
    } else {
      record = await VendorLoyalty.create(payload);
    }

    res.status(201).json(record);
  } catch (err) {
    next(err);
  }
};

export const cancelLoyaltyParticipation = async (req, res, next) => {
  try {
    const record = await VendorLoyalty.findOne({ vendor: req.user.id });
    if (!record) {
      return res.status(404).json({ message: 'No loyalty participation found.' });
    }
    if (!['pending', 'active'].includes(record.status)) {
      return res.status(400).json({ message: 'Only pending or active participations can be cancelled.' });
    }

    record.status = 'cancelled';
    record.cancelledAt = new Date();
    await record.save();

    res.json({ message: 'Loyalty participation cancelled successfully.' });
  } catch (err) {
    next(err);
  }
};

export const getAllLoyaltyPartners = async (req, res, next) => {
  try {
    const partners = await VendorLoyalty.find({ status: 'active' })
      .populate('vendor', 'companyName email firstName lastName')
      .select('vendor discountRate promoCode termsAndConditions activatedAt')
      .sort({ activatedAt: -1 });
    
    res.json(partners);
  } catch (err) {
    next(err);
  }
};

// Get all pending loyalty applications (for admin/events office)
export const getPendingLoyaltyApplications = async (req, res, next) => {
  try {
    const applications = await VendorLoyalty.find({ status: 'pending' })
      .populate('vendor', 'companyName email firstName lastName')
      .select('vendor discountRate promoCode termsAndConditions appliedAt')
      .sort({ appliedAt: -1 });
    
    res.json(applications);
  } catch (err) {
    next(err);
  }
};

// Activate vendor loyalty (admin/events office)
export const activateVendorLoyalty = async (req, res, next) => {
  try {
    const { id } = req.params;
    const record = await VendorLoyalty.findById(id).populate('vendor', 'companyName email firstName lastName');
    
    if (!record) {
      return res.status(404).json({ message: 'Loyalty application not found.' });
    }
    
    if (record.status !== 'pending') {
      return res.status(400).json({ message: 'Only pending applications can be activated.' });
    }
    
    record.status = 'active';
    record.activatedAt = new Date();
    await record.save();
    
    // Create notifications for Student/Staff/TA/Professor
    const vendorName = record.vendor.companyName || 
                       `${record.vendor.firstName || ''} ${record.vendor.lastName || ''}`.trim() || 
                       record.vendor.email;
    
    await createNotificationForRoles(
      ['student', 'staff', 'ta', 'professor'],
      {
        type: 'loyalty_partner_added',
        title: 'New Loyalty Partner Added',
        message: `${vendorName} has joined the GUC Loyalty Program with a ${record.discountRate}% discount! Use promo code: ${record.promoCode}`,
        link: '/loyalty-partners',
        metadata: {
          vendorId: record.vendor._id,
          discountRate: record.discountRate,
          promoCode: record.promoCode
        }
      }
    );
    
    res.json(record);
  } catch (err) {
    next(err);
  }
};

// Reject loyalty application (admin/events office)
export const rejectVendorLoyalty = async (req, res, next) => {
  try {
    const { id } = req.params;
    const record = await VendorLoyalty.findById(id).populate('vendor', 'companyName email firstName lastName');

    if (!record) {
      return res.status(404).json({ message: 'Loyalty application not found.' });
    }

    if (record.status !== 'pending') {
      return res.status(400).json({ message: 'Only pending applications can be rejected.' });
    }

    record.status = 'cancelled';
    record.cancelledAt = new Date();
    await record.save();

    // Notify vendor about rejection
    const vendorName = record.vendor.companyName || `${record.vendor.firstName || ''} ${record.vendor.lastName || ''}`.trim() || record.vendor.email;
    try {
      await createNotification([record.vendor._id], {
        type: 'other',
        title: 'Loyalty Application Rejected',
        message: `Your application to join the GUC Loyalty Program has been rejected. Please contact support for details.`,
        metadata: { vendorId: record.vendor._id, applicationId: record._id }
      });
    } catch (e) {
      console.error('Failed to notify vendor about loyalty rejection', e);
    }

    res.json({ message: 'Application rejected', record });
  } catch (err) {
    next(err);
  }
};
