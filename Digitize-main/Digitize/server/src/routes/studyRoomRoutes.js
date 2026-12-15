import { Router } from 'express';
import { ensureDailySessions, getSessions, bookSession, cancelSession, getAllActivity } from '../controllers/studyRoomController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

// Public (authenticated) routes
router.post('/ensure', requireAuth, ensureDailySessions); // Anyone can trigger generation for now, or restrict to admin? Let's keep it open or restrict. Ideally system triggers it.
router.get('/', requireAuth, getSessions);
router.post('/:id/book', requireAuth, requireRole('student'), bookSession);
router.post('/:id/cancel', requireAuth, cancelSession);

// Admin routes
router.get('/activity', requireAuth, requireRole('admin'), getAllActivity);

export default router;
