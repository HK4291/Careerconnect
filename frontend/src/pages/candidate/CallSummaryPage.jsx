import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Star, ChevronRight, Award, TrendingUp, Calendar, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../../utils/api'

export default function CallSummaryPage() {
  const { sessionId } = useParams()
  const navigate = useNavigate()
  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [review, setReview] = useState('')
  const [nextSteps, setNextSteps] = useState([])
  const [submitted, setSubmitted] = useState(false)

  const { data: session } = useQuery({
    queryKey: ['session-summary', sessionId],
    queryFn: () => api.get(`/sessions/${sessionId}/summary`).then((r) => r.data),
  })

  const reviewMutation = useMutation({
    mutationFn: (payload) => api.post(`/sessions/${sessionId}/review`, payload),
    onSuccess: () => {
      setSubmitted(true)
      toast.success('Review submitted! +10 Career Points 🏆')
    },
  })

  const s = session?.data
  const scoreGain = s?.score_gain || 0

  const NEXT_STEP_OPTIONS = [
    'Update my resume',
    'Apply to 5 jobs this week',
    'Complete a skill assessment',
    'Book next session',
    'Read recommended resources',
    'Practice mock interviews',
  ]

  return (
    <div className="max-w-xl mx-auto py-8 px-4">
      {/* Celebration header */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="text-center mb-8"
      >
        <div className="text-6xl mb-4">🎉</div>
        <h1 className="text-3xl font-display font-black text-brand-950 mb-2">Great Session!</h1>
        <p className="text-brand-500">You just invested {s?.duration_minutes || 30} minutes in your career.</p>
      </motion.div>

      {/* Score boost (Variable Reward) */}
      {scoreGain > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-brand-600 to-brand-800 rounded-3xl p-6 text-white text-center mb-5"
        >
          <div className="flex items-center justify-center gap-2 mb-2">
            <Zap size={20} className="text-yellow-300" />
            <span className="font-semibold text-brand-200">Career Readiness Score</span>
          </div>
          <div className="text-5xl font-display font-black text-white mb-1">+{scoreGain}</div>
          <p className="text-brand-200 text-sm">Your score is now {s?.new_score || 0}/100</p>
          <div className="mt-4 bg-white/10 rounded-xl p-3">
            <div className="progress-bar bg-white/20">
              <motion.div
                className="h-full rounded-full bg-white"
                initial={{ width: `${(s?.old_score || 0)}%` }}
                animate={{ width: `${(s?.new_score || 0)}%` }}
                transition={{ delay: 0.5, duration: 1 }}
              />
            </div>
            <div className="flex justify-between text-xs text-brand-300 mt-1">
              <span>Before: {s?.old_score || 0}</span>
              <span>After: {s?.new_score || 0}</span>
            </div>
          </div>
        </motion.div>
      )}

      {/* Session details */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card mb-5">
        <h3 className="font-display font-bold text-brand-950 mb-3">Session Summary</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-brand-500">Consultant</span>
            <span className="font-medium text-brand-900">{s?.consultant_name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-brand-500">Duration</span>
            <span className="font-medium text-brand-900">{s?.duration_minutes} minutes</span>
          </div>
          <div className="flex justify-between">
            <span className="text-brand-500">Topic</span>
            <span className="font-medium text-brand-900 max-w-[200px] text-right">{s?.topic || 'General guidance'}</span>
          </div>
          {s?.amount_paid > 0 && (
            <div className="flex justify-between">
              <span className="text-brand-500">Amount Paid</span>
              <span className="font-medium text-green-600">₹{s.amount_paid}</span>
            </div>
          )}
        </div>
      </motion.div>

      {/* Rating (Investment step) */}
      {!submitted && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="card mb-5">
          <h3 className="font-display font-bold text-brand-950 mb-1">Rate your session</h3>
          <p className="text-sm text-brand-500 mb-4">Your rating helps other candidates find the best consultants.</p>
          <div className="flex gap-2 justify-center mb-4">
            {[1, 2, 3, 4, 5].map((s) => (
              <button key={s}
                onMouseEnter={() => setHoverRating(s)}
                onMouseLeave={() => setHoverRating(0)}
                onClick={() => setRating(s)}
                className="transition-transform hover:scale-110"
              >
                <Star size={36} fill={(hoverRating || rating) >= s ? '#facc15' : 'none'}
                  stroke={(hoverRating || rating) >= s ? '#facc15' : '#cbd5e1'} />
              </button>
            ))}
          </div>
          <textarea value={review} onChange={(e) => setReview(e.target.value)}
            className="input resize-none" rows={3}
            placeholder="Share your experience to help others… (optional)" />

          <div className="mt-4">
            <p className="text-sm font-semibold text-brand-700 mb-2">What will you do next? (select all that apply)</p>
            <div className="flex flex-wrap gap-2">
              {NEXT_STEP_OPTIONS.map((opt) => (
                <button key={opt} onClick={() => setNextSteps((prev) => prev.includes(opt) ? prev.filter((x) => x !== opt) : [...prev, opt])}
                  className={`px-3 py-1.5 rounded-xl border text-sm font-medium transition-all ${
                    nextSteps.includes(opt) ? 'border-brand-500 bg-brand-600 text-white' : 'border-brand-100 bg-white text-brand-600 hover:border-brand-300'
                  }`}>
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <button onClick={() => reviewMutation.mutate({ rating, review, next_steps: nextSteps })}
            disabled={rating === 0 || reviewMutation.isPending}
            className="btn-primary w-full justify-center mt-4">
            Submit Review & Earn +10 Points
          </button>
        </motion.div>
      )}

      {submitted && (
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="card mb-5 text-center">
          <Award size={40} className="mx-auto text-brand-500 mb-2" />
          <h3 className="font-display font-bold text-brand-950 mb-1">Thank you for your review!</h3>
          <p className="text-brand-500 text-sm">You've earned 10 Career Points 🏆</p>
        </motion.div>
      )}

      {/* Next actions */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="space-y-3">
        <Link to="/candidate/consultants" className="card flex items-center gap-3 hover:shadow-card-lg transition-all group">
          <div className="w-10 h-10 rounded-xl bg-brand-100 flex items-center justify-center">
            <Calendar size={18} className="text-brand-600" />
          </div>
          <div className="flex-1">
            <div className="font-semibold text-brand-900 text-sm">Book your next session</div>
            <div className="text-xs text-brand-500">Continue your momentum with {s?.consultant_name}</div>
          </div>
          <ChevronRight size={18} className="text-brand-300 group-hover:text-brand-500 transition-colors" />
        </Link>

        <Link to="/candidate/jobs" className="card flex items-center gap-3 hover:shadow-card-lg transition-all group">
          <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center">
            <TrendingUp size={18} className="text-orange-600" />
          </div>
          <div className="flex-1">
            <div className="font-semibold text-brand-900 text-sm">Apply to recommended jobs</div>
            <div className="text-xs text-brand-500">Your profile is now stronger – strike while it's hot</div>
          </div>
          <ChevronRight size={18} className="text-brand-300 group-hover:text-brand-500 transition-colors" />
        </Link>

        <button onClick={() => navigate('/candidate')} className="btn-secondary w-full justify-center">
          Back to Dashboard
        </button>
      </motion.div>
    </div>
  )
}
