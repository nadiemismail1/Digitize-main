import { Router } from 'express';
import {
  getEventFeedback,
  createOrUpdateFeedback,
  deleteOwnFeedback,
  adminListAllFeedback,
  adminDeleteFeedback
} from '../controllers/feedbackController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/feedback/events/:eventId', requireAuth, getEventFeedback);
router.post(
  '/feedback/events/:eventId',
  requireAuth,
  requireRole('student', 'staff', 'ta', 'professor'),
  createOrUpdateFeedback
);
router.delete('/feedback/:feedbackId', requireAuth, deleteOwnFeedback);
router.get('/feedback', requireAuth, requireRole('admin', 'eventOffice'), adminListAllFeedback);
router.post('/feedback/:feedbackId/delete', requireAuth, requireRole('admin'), adminDeleteFeedback);

export default router;
