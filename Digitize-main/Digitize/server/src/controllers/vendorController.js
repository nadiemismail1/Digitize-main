import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { User } from '../models/User.js';

const uploadRoot = path.resolve('uploads');
const ensureDir = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let subDir = 'misc';
    if (file.fieldname === 'taxDocument') {
      subDir = 'tax-documents';
    } else if (file.fieldname === 'profilePhoto') {
      subDir = 'vendor-logos';
    }
    const uploadPath = path.join(uploadRoot, subDir);
    ensureDir(uploadPath);
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/\s+/g, '-');
    cb(null, `${req.user.id}-${file.fieldname}-${Date.now()}-${safeName}`);
  },
});

const allowedTaxMimeTypes = ['application/pdf', 'image/jpeg', 'image/png'];

const fileFilter = (req, file, cb) => {
  if (file.fieldname === 'profilePhoto') {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Logo must be an image file'), false);
    }
  }
  if (file.fieldname === 'taxDocument') {
    if (!allowedTaxMimeTypes.includes(file.mimetype)) {
      return cb(new Error('Tax card must be a PDF or image file'), false);
    }
  }
  cb(null, true);
};

const upload = multer({ storage, fileFilter });

const normalizePath = (filePath) =>
  filePath?.replace(/\\/g, '/').replace(/^\.\//, '');

const buildFilePayload = (filePath) => {
  if (!filePath) return null;
  const normalized = normalizePath(filePath);
  const baseUrl = process.env.API_BASE_URL || `http://localhost:${process.env.PORT || 4000}`;
  return {
    path: normalized,
    fileName: path.basename(normalized),
    url: `${baseUrl}/${normalized}`
  };
};

const buildVendorDocumentResponse = (user) => ({
  vendorId: user._id,
  companyName: user.companyName,
  contactName: user.name || `${user.firstName || ''} ${user.lastName || ''}`.trim(),
  email: user.email,
  taxCard: buildFilePayload(user.taxDocument),
  logo: buildFilePayload(user.profilePhoto)
});

export const uploadTaxDocument = upload.single('taxDocument');
export const uploadProfilePhoto = upload.single('profilePhoto');

export const updateTaxDocument = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.taxDocument = normalizePath(path.relative(process.cwd(), req.file.path));
    await user.save();

    res.json({
      message: 'Tax document uploaded successfully',
      document: buildFilePayload(user.taxDocument)
    });
  } catch (err) {
    next(err);
  }
};

export const updateProfilePhoto = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.profilePhoto = normalizePath(path.relative(process.cwd(), req.file.path));
    await user.save();

    res.json({
      message: 'Logo uploaded successfully',
      document: buildFilePayload(user.profilePhoto)
    });
  } catch (err) {
    next(err);
  }
};

export const getMyVendorDocuments = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(buildVendorDocumentResponse(user));
  } catch (err) {
    next(err);
  }
};

export const listVendorDocuments = async (req, res, next) => {
  try {
    const vendors = await User.find({ role: 'vendor' })
      .select('companyName email firstName lastName name taxDocument profilePhoto')
      .sort({ companyName: 1 });
    res.json(vendors.map(buildVendorDocumentResponse));
  } catch (err) {
    next(err);
  }
};
