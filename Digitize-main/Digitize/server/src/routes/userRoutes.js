import { Router } from 'express';
import { listUsers, updateUserStatus } from '../controllers/userController.js';  
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

// Admin: list users with filtering and pagination
router.get('/users', requireAuth, requireRole('admin'), listUsers);

// Admin: update user status (block/unblock)
router.patch('/users/status', requireAuth, requireRole('admin'), updateUserStatus);
import { uploadVendorDocs, listVendorDocuments } from '../controllers/userController.js';

// Get all professors
//router.get('/professors', requireAuth, listProfessors);
// Vendor: upload tax card and logo
router.post('/vendor/upload-docs', requireAuth, requireRole('vendor'), uploadVendorDocs);

// Admin/Events Office: list vendor documents
router.get('/vendors/documents', requireAuth, requireRole('admin', 'eventOffice'), listVendorDocuments);

export default router;
