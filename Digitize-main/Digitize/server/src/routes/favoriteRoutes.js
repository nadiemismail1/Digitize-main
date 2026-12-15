import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { addFavorite, listFavorites, removeFavorite } from '../controllers/favoriteController.js';

const router = Router();
const allowedRoles = ['student', 'staff', 'ta', 'professor'];
const roleGuard = requireRole(...allowedRoles);

router.use(requireAuth, roleGuard);

router.get('/', listFavorites);
router.post('/', addFavorite);
router.delete('/:eventId', removeFavorite);

export default router;
