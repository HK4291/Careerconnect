import { Router } from 'express'
import { authenticate } from '../middleware/auth.js'
import { verifyPayment, getPaymentHistory } from '../controllers/paymentController.js'

const router = Router()
router.use(authenticate)
router.post('/verify',  verifyPayment)
router.get('/history',  getPaymentHistory)
export default router
