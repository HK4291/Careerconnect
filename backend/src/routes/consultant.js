import { Router } from 'express'
import { authenticate, authorize } from '../middleware/auth.js'
import {
  listConsultants, getConsultant, updateConsultantProfile,
  getConsultantDashboard, getAvailability, setAvailability,
  getEarnings, setOnlineStatus
} from '../controllers/consultantController.js'

const router = Router()

router.get('/',                listConsultants)
router.get('/:id',             getConsultant)

// Consultant-only routes
router.get('/me/dashboard',    authenticate, authorize('consultant'), getConsultantDashboard)
router.put('/me/profile',      authenticate, authorize('consultant'), updateConsultantProfile)
router.get('/me/availability', authenticate, authorize('consultant'), getAvailability)
router.post('/me/availability',authenticate, authorize('consultant'), setAvailability)
router.get('/me/earnings',     authenticate, authorize('consultant'), getEarnings)
router.put('/me/status',       authenticate, authorize('consultant'), setOnlineStatus)

export default router
