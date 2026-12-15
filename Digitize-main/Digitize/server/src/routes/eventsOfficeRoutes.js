import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { getApprovedVendorApplications, sendVendorAccessQr } from '../controllers/eventsOfficeController.js';
import { archivePastEvents } from '../controllers/eventsOfficeController.js';
import { exportRegistrants, getAttendeeReport, getSalesReport } from '../controllers/reportController.js';

const router = express.Router();

router.get('/vendor-access', requireAuth, requireRole('eventOffice', 'admin'), getApprovedVendorApplications);
router.post('/vendor-access/send-qr', requireAuth, requireRole('eventOffice', 'admin'), sendVendorAccessQr);

// Export registrants for a specific event (exclude conferences)
router.get('/events/:eventId/registrants/export', requireAuth, requireRole('eventOffice', 'admin'), exportRegistrants);

// Reports: attendees and sales
router.get('/reports/attendees', requireAuth, requireRole('eventOffice', 'admin'), getAttendeeReport);
router.get('/reports/sales', requireAuth, requireRole('eventOffice', 'admin'), getSalesReport);

// Archive all past events (Events Office only)
router.post('/archive-past-events', requireAuth, requireRole('eventOffice'), archivePastEvents);

export default router;
