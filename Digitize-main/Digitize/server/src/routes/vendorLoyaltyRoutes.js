import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { applyForLoyalty, cancelLoyaltyParticipation, getVendorLoyalty, getAllLoyaltyPartners, getPendingLoyaltyApplications, activateVendorLoyalty, rejectVendorLoyalty } from '../controllers/vendorLoyaltyController.js';

const router = express.Router();

router.get('/partners', requireAuth, requireRole('student', 'staff', 'ta', 'professor', 'eventOffice', 'admin'), getAllLoyaltyPartners);
router.get('/pending', requireAuth, requireRole('admin', 'eventOffice'), getPendingLoyaltyApplications);
router.patch('/:id/activate', requireAuth, requireRole('admin', 'eventOffice'), activateVendorLoyalty);
router.patch('/:id/reject', requireAuth, requireRole('admin', 'eventOffice'), rejectVendorLoyalty);
router.get('/', requireAuth, requireRole('vendor'), getVendorLoyalty);
router.post('/', requireAuth, requireRole('vendor'), applyForLoyalty);
router.post('/cancel', requireAuth, requireRole('vendor'), cancelLoyaltyParticipation);

export default router;
