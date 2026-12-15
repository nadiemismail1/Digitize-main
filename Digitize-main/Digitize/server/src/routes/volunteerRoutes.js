import { Router } from 'express';
import {
    applyForEvent,
    getMyApplications,
    getEventApplications,
    updateApplicationStatus,
    getVolunteerOpportunities,
    addVolunteerRole,
    toggleRoleStatus
} from '../controllers/volunteerController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

// Student routes
router.get('/opportunities', requireAuth, getVolunteerOpportunities);
router.post('/apply', requireAuth, requireRole('student'), applyForEvent);
router.get('/my-applications', requireAuth, requireRole('student'), getMyApplications);

// Admin/Event Office routes
router.get('/event/:eventId', requireAuth, requireRole('admin', 'eventOffice'), getEventApplications);
router.patch('/:id', requireAuth, requireRole('admin', 'eventOffice'), updateApplicationStatus);
router.post('/role', requireAuth, requireRole('admin', 'eventOffice'), addVolunteerRole);
router.patch('/role/toggle', requireAuth, requireRole('admin', 'eventOffice'), toggleRoleStatus);

export default router;
