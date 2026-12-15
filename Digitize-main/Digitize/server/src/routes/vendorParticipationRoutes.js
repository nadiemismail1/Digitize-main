import express from 'express';
import {
  getVendorParticipations,
  getVendorStats,
  getVendorRequests,
  cancelVendorRequest
} from '../controllers/vendorParticipationController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Vendor routes for participation management
router.get('/participations', requireAuth, requireRole('vendor'), getVendorParticipations);
router.get('/stats', requireAuth, requireRole('vendor'), getVendorStats);
router.get('/requests', requireAuth, requireRole('vendor'), getVendorRequests);
router.post('/requests/:id/cancel', requireAuth, requireRole('vendor'), cancelVendorRequest);

export default router;
