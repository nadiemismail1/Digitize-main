import express from 'express';
import {
  applyForBazaar,
  getVendorBazaarApplications,
  getBazaarApplication,
  getAllBazaarApplications,
  updateBazaarApplicationStatus,
  uploadIndividualId,
  uploadIdDocument
} from '../controllers/bazaarApplicationController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Vendor routes
router.post('/:id/apply', requireAuth, requireRole('vendor'), applyForBazaar);
router.get('/my-applications', requireAuth, requireRole('vendor'), getVendorBazaarApplications);
router.get('/application/:applicationId', requireAuth, getBazaarApplication);
router.post('/application/:applicationId/upload-id', requireAuth, requireRole('vendor'), uploadIdDocument.single('idDocument'), uploadIndividualId);

// Admin/Events Office routes
router.get('/applications', requireAuth, requireRole('admin', 'eventOffice'), getAllBazaarApplications);
router.put('/application/:applicationId/status', requireAuth, requireRole('admin', 'eventOffice'), updateBazaarApplicationStatus);

export default router;
