import { Router } from 'express'
import { authenticate, authorize } from '../middleware/auth.js'
import {
  getAdminDashboard, getPendingConsultants, approveConsultant,
  getRevenueReport, getAllUsers
} from '../controllers/adminController.js'

const router = Router()
router.use(authenticate, authorize('admin'))

router.get('/dashboard',                getAdminDashboard)
router.get('/consultants/pending',       getPendingConsultants)
router.put('/consultants/:id/approve',   approveConsultant)
router.get('/revenue',                   getRevenueReport)
router.get('/users',                     getAllUsers)

export default router
