import { Router } from 'express';
import { register, login, me, verifyUser, listPending, verifyEmail, listAdmins, createAdmin, deleteAdmin } from '../controllers/authController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', requireAuth, me);

// Admin: verify and assign role to a pending user
router.post('/verify', requireAuth, requireRole('admin'), verifyUser);
router.get('/pending', requireAuth, requireRole('admin'), listPending);
router.get('/verify-email', verifyEmail);

// Admin: manage admin/events office accounts
router.get('/admins', requireAuth, requireRole('admin'), listAdmins);
router.post('/create-admin', requireAuth, requireRole('admin'), createAdmin);
router.delete('/delete-admin/:userId', requireAuth, requireRole('admin'), deleteAdmin);

export default router;
