import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import {
  getUserNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead
} from '../controllers/notificationController.js';
import { sseHandler } from '../lib/notificationSSE.js';

const router = express.Router();

router.get('/', requireAuth, getUserNotifications);
router.get('/unread-count', requireAuth, getUnreadCount);
// SSE stream for real-time notifications (accepts token in query param)
router.get('/stream', sseHandler);
router.patch('/:id/read', requireAuth, markAsRead);
router.patch('/read-all', requireAuth, markAllAsRead);

export default router;


