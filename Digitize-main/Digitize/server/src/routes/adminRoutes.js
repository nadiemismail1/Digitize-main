import express from 'express';
import { getPendingVendorRequests, runCertificateJob, topUpWallet } from '../controllers/adminController.js';
import { getMarketplaceOverview, adminUpdateMarketplaceStatus, adminDeleteMarketplaceItem } from '../controllers/marketplaceAdminController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Get all pending vendor requests
router.get('/vendor-requests', requireAuth, requireRole('admin', 'eventOffice'), getPendingVendorRequests);

// Trigger certificate job (admin/eventOffice only) — useful for testing
router.post('/certificates/run', requireAuth, requireRole('admin', 'eventOffice'), runCertificateJob);

// Top up user wallet (admin/eventOffice)
router.post('/wallet/topup', requireAuth, requireRole('admin', 'eventOffice'), topUpWallet);

// Marketplace moderation
router.get('/marketplace/overview', requireAuth, requireRole('admin'), getMarketplaceOverview);
router.patch('/marketplace/items/:id/status', requireAuth, requireRole('admin'), adminUpdateMarketplaceStatus);
router.delete('/marketplace/items/:id', requireAuth, requireRole('admin'), adminDeleteMarketplaceItem);

export default router;
