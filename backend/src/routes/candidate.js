import { Router } from 'express'
import { authenticate, authorize } from '../middleware/auth.js'
import {
  getDashboard, completeOnboarding, getProfile, updateProfile, getProgress, getCallStatus
} from '../controllers/candidateController.js'

const router = Router()
router.use(authenticate, authorize('candidate'))

router.get('/dashboard',   getDashboard)
router.post('/onboarding', completeOnboarding)
router.get('/profile',     getProfile)
router.put('/profile',     updateProfile)
router.get('/progress',    getProgress)
router.get('/call-status', getCallStatus)

export default router
