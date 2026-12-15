import express from 'express';
import {
  applyForBooth,
  getVendorBoothApplications,
  getBoothApplication,
  getAllBoothApplications,
  updateBoothApplicationStatus,
  getPlatformMap,
  uploadIndividualId,
  uploadIdDocument
} from '../controllers/boothApplicationController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Public route to get platform map
router.get('/platform-map', getPlatformMap);

// Vendor routes
router.post('/apply', requireAuth, requireRole('vendor'), applyForBooth);
router.get('/my-applications', requireAuth, requireRole('vendor'), getVendorBoothApplications);
router.get('/application/:applicationId', requireAuth, getBoothApplication);
router.post('/application/:applicationId/upload-id', requireAuth, requireRole('vendor'), uploadIdDocument.single('idDocument'), uploadIndividualId);

// Admin/Events Office routes
router.get('/applications', requireAuth, requireRole('admin', 'eventOffice'), getAllBoothApplications);
router.put('/application/:applicationId/status', requireAuth, requireRole('admin', 'eventOffice'), updateBoothApplicationStatus);

export default router;

