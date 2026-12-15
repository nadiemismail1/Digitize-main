import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import {
  uploadTaxDocument,
  updateTaxDocument,
  uploadProfilePhoto,
  updateProfilePhoto,
  getMyVendorDocuments,
  listVendorDocuments
} from '../controllers/vendorController.js';

const router = express.Router();

router.get('/me', requireAuth, requireRole('vendor'), getMyVendorDocuments);
router.post('/tax-card', requireAuth, requireRole('vendor'), uploadTaxDocument, updateTaxDocument);
router.post('/logo', requireAuth, requireRole('vendor'), uploadProfilePhoto, updateProfilePhoto);
router.get('/', requireAuth, requireRole('eventOffice', 'admin'), listVendorDocuments);

export default router;
