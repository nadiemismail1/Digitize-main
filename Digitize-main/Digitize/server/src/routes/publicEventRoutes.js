import { Router } from 'express';
import { searchEvents, getEventSummary, registerForEvent, listMyRegistrations, requestEventEdit, listPendingEditRequests, decideEditRequest, applyApprovedEdit, listWorkshopEditRequestsForProfessor, reserveSeat, releaseSeat } from '../controllers/publicEventController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/events/search', searchEvents);
router.get('/events/:eventId/summary', getEventSummary);
router.post('/events/register', registerForEvent);
router.get('/events/my-registrations', listMyRegistrations);

// Seat Reservation
router.post('/events/reserve', requireAuth, requireRole('student', 'staff', 'ta', 'professor'), reserveSeat);
router.post('/events/release', requireAuth, requireRole('student', 'staff', 'ta', 'professor'), releaseSeat);

// Event edit workflow
router.post('/events/request-edit', requireAuth, requireRole('eventOffice'), requestEventEdit);
router.get('/events/edit-requests', requireAuth, requireRole('admin'), listPendingEditRequests);
router.get('/events/workshop-edit-requests/my', requireAuth, requireRole('professor'), listWorkshopEditRequestsForProfessor);
router.post('/events/edit-requests/:requestId/decide', requireAuth, requireRole('admin'), decideEditRequest);
router.post('/events/apply-approved-edit', requireAuth, requireRole('eventOffice'), applyApprovedEdit);

export default router;
