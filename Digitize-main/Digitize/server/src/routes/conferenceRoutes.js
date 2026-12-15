import express from 'express';
import {
  createConference,
  editConference,
  getConference,
  getMyConferences,
  getAllConferences,
  deleteConference
} from '../controllers/conferenceController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Professor and Events Office can create conferences
router.post('/', requireAuth, requireRole('professor', 'eventOffice'), createConference);

// Professor can edit their own conferences, Events Office can edit any (only if not started)
router.put('/:id', requireAuth, requireRole('professor', 'eventOffice'), editConference);

// Professor can view their own conferences
router.get('/my', requireAuth, requireRole('professor'), getMyConferences);

// Events Office can view all conferences
router.get('/all', requireAuth, requireRole('eventOffice'), getAllConferences);

// Get single conference (for edit page)
router.get('/:id', requireAuth, getConference);

// Professor can delete their own conferences, Events Office and Admin can delete any (only if not started and no registrations)
router.delete('/:id', requireAuth, requireRole('professor', 'eventOffice', 'admin'), deleteConference);

export default router;
