import express from 'express'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { registerWithWallet, createCheckoutSession, completeCheckout, cancelRegistration, vendorPayWithWallet, vendorCreateCheckoutSession, vendorCompleteCheckout } from '../controllers/paymentController.js'

const router = express.Router()

router.post('/wallet', requireAuth, requireRole('student', 'staff', 'ta', 'professor'), registerWithWallet)
router.post('/checkout-session', requireAuth, requireRole('student', 'staff', 'ta', 'professor'), createCheckoutSession)
router.post('/complete-checkout', requireAuth, requireRole('student', 'staff', 'ta', 'professor'), completeCheckout)
router.post('/registrations/:registrationId/cancel', requireAuth, requireRole('student', 'staff', 'ta', 'professor'), cancelRegistration)
router.post('/vendor/wallet', requireAuth, requireRole('vendor'), vendorPayWithWallet)
router.post('/vendor/checkout-session', requireAuth, requireRole('vendor'), vendorCreateCheckoutSession)
router.post('/vendor/complete-checkout', requireAuth, requireRole('vendor'), vendorCompleteCheckout)

export default router