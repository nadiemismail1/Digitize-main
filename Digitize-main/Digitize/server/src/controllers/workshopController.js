import { Event } from '../models/Event.js';
import { User } from '../models/User.js';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Ensure upload directory exists
const uploadDir = path.join(process.cwd(), 'uploads', 'workshop_certificates');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer config
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const base = 'cert-' + req.user.id + '-' + Date.now();
    cb(null, base + ext);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname && mimetype) {
      return cb(null, true);
    }
    cb(new Error('Only images and PDFs are allowed'));
  }
});

// Propose Workshop
export const proposeWorkshop = [
  upload.single('certificate'),
  async (req, res, next) => {
    try {
      const { title, description, suggestedProctorId, startDate, endDate } = req.body;

      if (!req.file) {
        return res.status(400).json({ message: 'Certificate file is required' });
      }

      const certificateUrl = '/uploads/workshop_certificates/' + req.file.filename;

      const workshop = new Event({
        title,
        description,
        type: 'workshop',
        startDate: startDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // Default 1 week from now if not provided
        endDate: endDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000), // +2 hours
        proposer: req.user.id,
        suggestedProctor: suggestedProctorId,
        certificateUrl,
        proposalStatus: 'pending',
        status: 'draft', // Not visible to public yet
        createdBy: req.user.id
      });

      await workshop.save();
      res.status(201).json({ message: 'Workshop proposed successfully', workshop });
    } catch (err) {
      next(err);
    }
  }
];

// Get Pending Workshops (for Admin)
export const getPendingWorkshops = async (req, res, next) => {
  try {
    const workshops = await Event.find({
      type: 'workshop',
      proposalStatus: 'pending'
    })
      .populate('proposer', 'name email')
      .populate('suggestedProctor', 'name email')
      .sort({ createdAt: -1 });

    res.json(workshops);
  } catch (err) {
    next(err);
  }
};

// Approve Workshop
export const approveWorkshop = async (req, res, next) => {
  try {
    const { id } = req.params;
    const workshop = await Event.findById(id);

    if (!workshop) return res.status(404).json({ message: 'Workshop not found' });

    workshop.proposalStatus = 'approved';
    workshop.status = 'published'; // Make it live
    await workshop.save();

    res.json({ message: 'Workshop approved', workshop });
  } catch (err) {
    next(err);
  }
};

// Reject Workshop
export const rejectWorkshop = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const workshop = await Event.findById(id);

    if (!workshop) return res.status(404).json({ message: 'Workshop not found' });

    workshop.proposalStatus = 'rejected';
    workshop.rejectionReason = reason;
    await workshop.save();

    res.json({ message: 'Workshop rejected', workshop });
  } catch (err) {
    next(err);
  }
};

// Get Professors (for dropdown)
export const getProfessors = async (req, res, next) => {
  try {
    const professors = await User.find({ role: 'professor' }).select('name _id');
    res.json(professors);
  } catch (err) {
    next(err);
  }
};