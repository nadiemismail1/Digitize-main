import express from 'express';
import {
  deleteEvent,
  getEventRegistrationCount,
  getAllEventsWithRegistrationCounts,
  archiveEvent
  //getEventLocations
} from '../controllers/eventController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Events Office and Admin can delete any event (only if no registrations)
router.delete('/:id', requireAuth, requireRole('eventOffice', 'admin'), deleteEvent);

router.post('/:id/archive', requireAuth, requireRole('eventOffice', 'admin'), archiveEvent);

// Get registration count for an event
router.get('/:id/registrations', requireAuth, getEventRegistrationCount);

// Get all events with registration counts (for Events Office and Admin)
router.get('/all-with-counts', requireAuth, requireRole('eventOffice', 'admin'), getAllEventsWithRegistrationCounts);

// Get all unique event locations
//router.get('/locations', requireAuth, getEventLocations);

export default router;


