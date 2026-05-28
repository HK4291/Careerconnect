import { Router } from 'express'
import { authenticate, authorize } from '../middleware/auth.js'
import { listJobs, getJob, applyJob, createJob } from '../controllers/jobController.js'

const router = Router()

router.get('/',          listJobs)
router.get('/:id',       authenticate, getJob)
router.post('/:id/apply', authenticate, authorize('candidate'), applyJob)
router.post('/',          authenticate, authorize('admin'), createJob)

export default router
