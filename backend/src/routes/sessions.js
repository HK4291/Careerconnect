import { Router } from 'express'
import { authenticate } from '../middleware/auth.js'
import { bookSession, getSession, getSessionSummary, submitReview, listMySessions } from '../controllers/sessionController.js'

const router = Router()
router.use(authenticate)

router.post('/book',              bookSession)
router.get('/my',                 listMySessions)
router.get('/:id',                getSession)
router.get('/:id/summary',        getSessionSummary)
router.post('/:id/review',        submitReview)

export default router
