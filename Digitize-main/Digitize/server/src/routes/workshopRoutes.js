import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import {
  proposeWorkshop,
  getPendingWorkshops,
  approveWorkshop,
  rejectWorkshop,
  getProfessors
} from '../controllers/workshopController.js';

const router = express.Router();

// Public/Student routes
router.get('/professors', requireAuth, getProfessors);
router.post('/propose', requireAuth, requireRole('student'), proposeWorkshop);

// Admin routes
router.get('/pending', requireAuth, requireRole('admin'), getPendingWorkshops);
router.patch('/:id/approve', requireAuth, requireRole('admin'), approveWorkshop);
router.patch('/:id/reject', requireAuth, requireRole('admin'), rejectWorkshop);

export default router;
