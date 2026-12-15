// List vendors with document URLs
export async function listVendorDocuments(req, res, next) {
  try {
    const vendors = await User.find({ role: 'vendor' })
      .select('companyName email taxDocument logo status')
      .lean();
    res.json({ vendors });
  } catch (err) {
    next(err);
  }
}
import multer from 'multer';
import path from 'path';
// Multer config for vendor uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(process.cwd(), 'uploads', 'vendor_docs'));
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const base = file.fieldname + '-' + req.user.id + '-' + Date.now();
    cb(null, base + ext);
  }
});
const upload = multer({ storage });

// Vendor: upload tax card and logo
export const uploadVendorDocs = [
  upload.fields([
    { name: 'taxCard', maxCount: 1 },
    { name: 'logo', maxCount: 1 }
  ]),
  async (req, res, next) => {
    try {
      const user = await User.findById(req.user.id);
      if (!user || user.role !== 'vendor') {
        return res.status(403).json({ message: 'Only vendors can upload documents' });
      }
      if (req.files?.taxCard?.[0]) {
        user.taxDocument = '/uploads/vendor_docs/' + req.files.taxCard[0].filename;
      }
      if (req.files?.logo?.[0]) {
        user.logo = '/uploads/vendor_docs/' + req.files.logo[0].filename;
      }
      await user.save();
      res.json({ message: 'Documents uploaded', taxDocument: user.taxDocument, logo: user.logo });
    } catch (err) {
      next(err);
    }
  }
];
import { User } from '../models/User.js';
import Joi from 'joi';

export async function listUsers(req, res, next) {
  try {
    const { q, role, status, page = 1, limit = 10, sort = '-createdAt' } = req.query;

    // Build filter object
    const filter = {};

    // Search by name or email
    if (q && q.trim()) {
      filter.$or = [
        { name: { $regex: q.trim(), $options: 'i' } },
        { email: { $regex: q.trim(), $options: 'i' } }
      ];
    }

    // Filter by role
    if (role) {
      filter.role = role;
    }

    // Filter by status
    if (status) {
      filter.status = status;
    }

    // Parse pagination parameters
    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.max(1, Math.min(100, parseInt(limit) || 10)); // Max 100 per page
    const skip = (pageNum - 1) * limitNum;

    // Parse sort parameter
    let sortObj = {};
    if (sort) {
      const sortField = sort.startsWith('-') ? sort.substring(1) : sort;
      const sortOrder = sort.startsWith('-') ? -1 : 1;
      sortObj[sortField] = sortOrder;
    }

    // Define projection fields
    const projection = {
      _id: 1,
      name: 1,
      email: 1,
      role: 1,
      status: 1,
      createdAt: 1,
      lastLoginAt: 1,
      studentOrStaffId: 1,
      companyName: 1,
      phone: 1
    };

    // Execute query with pagination
    const [users, total] = await Promise.all([
      User.find(filter)
        .select(projection)
        .sort(sortObj)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      User.countDocuments(filter)
    ]);

    const totalPages = Math.ceil(total / limitNum);

    res.json({
      data: users,
      page: pageNum,
      limit: limitNum,
      total,
      totalPages
    });

  } catch (err) {
    console.error('Error listing users:', err);
    res.status(500).json({ message: 'Failed to retrieve users' });
  }
}

export async function updateUserStatus(req, res, next) {
  try {
    const schema = Joi.object({
      userId: Joi.string().required(),
      status: Joi.string().valid('active', 'blocked').required()
    });
    
    const { value, error } = schema.validate(req.body);
    if (error) return res.status(400).json({ message: error.message });

    const user = await User.findById(value.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Don't allow blocking admin or eventOffice users
    if (['admin', 'eventOffice'].includes(user.role)) {
      return res.status(400).json({ message: 'Cannot block admin or events office users' });
    }

    user.status = value.status;
    await user.save();

    res.json({ 
      message: `User ${value.status === 'active' ? 'activated' : 'blocked'} successfully`,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        status: user.status
      }
    });
  } catch (err) {
    console.error('Error updating user status:', err);
    res.status(500).json({ message: 'Failed to update user status' });
  }
}
