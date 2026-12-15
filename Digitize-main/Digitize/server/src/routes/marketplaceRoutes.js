import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import {
  listItems,
  createItem,
  updateItemStatus,
  createMeetupRequest,
  listMeetups,
  updateMeetupStatus,
  getItem
} from '../controllers/marketplaceController.js';

const router = Router();
const studentOnly = [requireAuth, requireRole('student')];

router.get('/items', ...studentOnly, listItems);
router.get('/items/:id', ...studentOnly, getItem);
router.post('/items', ...studentOnly, createItem);
router.patch('/items/:id/status', ...studentOnly, updateItemStatus);

router.post('/items/:id/meetups', ...studentOnly, createMeetupRequest);
router.get('/meetups', ...studentOnly, listMeetups);
router.patch('/meetups/:id', ...studentOnly, updateMeetupStatus);

export default router;
