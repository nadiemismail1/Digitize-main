import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { listSessions, ensureSessions, createSession, bookSession, cancelBooking } from '../controllers/courtController.js';

const router = express.Router();

// Students and staff etc. can view and book
router.get('/', requireAuth, listSessions);
router.post('/ensure', requireAuth, ensureSessions); // generate daily slots
router.post('/', requireAuth, requireRole('eventOffice', 'admin'), createSession);
router.post('/:id/book', requireAuth, requireRole('student'), bookSession);
router.post('/:id/cancel', requireAuth, cancelBooking);

export default router;


