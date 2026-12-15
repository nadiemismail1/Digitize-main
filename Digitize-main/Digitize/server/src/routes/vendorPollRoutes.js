import { Router } from 'express';
import { createVendorPoll, listVendorPolls, voteVendorPoll, closeVendorPoll } from '../controllers/vendorPollController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

// Events Office creates polls for overlapping booth durations
router.post('/', requireAuth, requireRole('eventOffice'), createVendorPoll);

// Students/Staff/TA/Professors/Admin/EventOffice can view polls
router.get('/', requireAuth, requireRole('student', 'staff', 'ta', 'professor', 'admin', 'eventOffice'), listVendorPolls);

// Voting is limited to academic roles (no vendors)
router.post('/:id/vote', requireAuth, requireRole('student', 'staff', 'ta', 'professor'), voteVendorPoll);

// Close a poll (Events Office/Admin)
router.post('/:id/close', requireAuth, requireRole('eventOffice', 'admin'), closeVendorPoll);

export default router;
