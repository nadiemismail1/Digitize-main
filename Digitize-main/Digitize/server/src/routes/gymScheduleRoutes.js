import express from 'express';
import {
  getGymSchedule,
  getGymScheduleByDateRange,
  getSessionTypes,
  getGymLocations,
  getSessionStats,
  getAllSessions,
  createGymSession,
  updateGymSession,
  deleteGymSession,
  cancelGymSession,
  rescheduleGymSession,
  registerForSession,
  unregisterFromSession,
  getMySessionRegistrations
} from '../controllers/gymScheduleController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Public routes (accessible to all authenticated users)
router.get('/schedule', requireAuth, getGymSchedule);
router.get('/schedule/date-range', requireAuth, getGymScheduleByDateRange);
router.get('/session-types', requireAuth, getSessionTypes);
router.get('/locations', requireAuth, getGymLocations);
router.get('/stats', requireAuth, getSessionStats);
router.get('/all-sessions', requireAuth, getAllSessions); // Test endpoint

// Registration routes (for students, staff, TA, professors)
router.post('/sessions/:id/register', requireAuth, requireRole('student', 'staff', 'ta', 'professor'), registerForSession);
router.post('/sessions/:id/unregister', requireAuth, requireRole('student', 'staff', 'ta', 'professor'), unregisterFromSession);
router.get('/my-registrations', requireAuth, requireRole('student', 'staff', 'ta', 'professor'), getMySessionRegistrations);

// Admin/Events Office routes (for managing gym sessions)
router.post('/sessions', requireAuth, requireRole('admin', 'eventOffice'), createGymSession);
router.put('/sessions/:id', requireAuth, requireRole('admin', 'eventOffice'), updateGymSession);
router.delete('/sessions/:id', requireAuth, requireRole('admin', 'eventOffice'), deleteGymSession);
router.put('/sessions/:id/cancel', requireAuth, requireRole('admin', 'eventOffice'), cancelGymSession);
router.put('/sessions/:id/reschedule', requireAuth, requireRole('admin', 'eventOffice'), rescheduleGymSession);

export default router;
