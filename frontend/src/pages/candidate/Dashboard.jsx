import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Zap, Briefcase, Phone, TrendingUp, ChevronRight, Star, Clock, Award, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import api from '../../utils/api'
import useAuthStore from '../../store/authStore'

export default function CandidateDashboard() {
  const { user } = useAuthStore()

  const { data: dashData } = useQuery({
    queryKey: ['candidate-dashboard'],
    queryFn: () => api.get('/candidate/dashboard').then((r) => r.data),
  })

  const { data: consultants } = useQuery({
    queryKey: ['featured-consultants'],
    queryFn: () => api.get('/consultants?limit=3&featured=true').then((r) => r.data),
  })

  const { data: jobs } = useQuery({
    queryKey: ['recommended-jobs'],
    queryFn: () => api.get('/jobs?limit=4&recommended=true').then((r) => r.data),
  })

  const stats = dashData?.stats || {}
  const readiness = dashData?.readiness_score || 0
  const streak = dashData?.streak || 0

  const card_anim = (i) => ({ initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { delay: i * 0.07 } })

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Greeting + streak (Trigger: re-engagement) */}
      <motion.div {...card_anim(0)} className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-display font-black text-brand-950">
            Good morning, {user?.first_name} 👋
          </h1>
          <p className="text-brand-500 mt-1">Your career dashboard is ready. Let's make progress today.</p>
        </div>
        {streak > 0 && (
          <div className="flex items-center gap-2 bg-orange-50 border border-orange-100 rounded-2xl px-4 py-2">
            <span className="text-xl">🔥</span>
            <div>
              <div className="font-display font-bold text-orange-700 text-sm">{streak} day streak</div>
              <div className="text-xs text-orange-500">Keep it up!</div>
            </div>
          </div>
        )}
      </motion.div>

      {/* Career Readiness Score (Variable Reward) */}
      <motion.div {...card_anim(1)} className="bg-gradient-to-br from-brand-700 to-brand-900 rounded-3xl p-6 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 rounded-full bg-brand-500/20 blur-2xl -translate-y-12 translate-x-12" />
        <div className="relative z-10 flex items-center gap-6">
          <div className="flex-shrink-0">
            <div className="relative w-24 h-24">
              <svg className="w-24 h-24 -rotate-90" viewBox="0 0 36 36">
                <path className="stroke-white/10" fill="none" strokeWidth="3" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                <path fill="none" strokeWidth="3" stroke="url(#grad)" strokeLinecap="round"
                  strokeDasharray={`${readiness}, 100`}
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                <defs>
                  <linearGradient id="grad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#fb923c" />
                    <stop offset="100%" stopColor="#f9a8d4" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display font-black text-2xl leading-none">{readiness}</span>
                <span className="text-xs text-brand-200">/ 100</span>
              </div>
            </div>
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <Zap size={16} className="text-yellow-300" />
              <span className="font-semibold text-sm text-brand-200 uppercase tracking-wide">Career Readiness</span>
            </div>
            <h3 className="text-2xl font-display font-black mb-2">
              {readiness >= 80 ? 'You\'re Job-Ready!' : readiness >= 50 ? 'Good Progress!' : 'Getting Started'}
            </h3>
            <p className="text-brand-200 text-sm mb-4">
              {readiness < 80 ? 'Book a consultant call to unlock personalised guidance and boost your score.' : 'Your profile stands out. Apply to top jobs now.'}
            </p>
            <Link to="/candidate/consultants" className="inline-flex items-center gap-2 bg-white text-brand-700 font-semibold text-sm px-4 py-2 rounded-xl hover:bg-brand-50 transition-colors">
              <Phone size={15} /> Book Free Consultant Call
            </Link>
          </div>
        </div>
      </motion.div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Jobs Applied', value: stats.applications || 0, icon: Briefcase, color: 'brand' },
          { label: 'Profile Views', value: stats.profile_views || 0, icon: TrendingUp, color: 'green' },
          { label: 'Calls Completed', value: stats.calls || 0, icon: Phone, color: 'orange' },
          { label: 'Achievements', value: stats.badges || 0, icon: Award, color: 'purple' },
        ].map(({ label, value, icon: Icon, color }, i) => (
          <motion.div key={label} {...card_anim(i + 2)} className="card">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${
              { brand: 'bg-brand-100', green: 'bg-green-100', orange: 'bg-orange-100', purple: 'bg-purple-100' }[color]
            }`}>
              <Icon size={20} className={
                { brand: 'text-brand-600', green: 'text-green-600', orange: 'text-orange-500', purple: 'text-purple-600' }[color]
              } />
            </div>
            <div className="font-display font-black text-2xl text-brand-950">{value}</div>
            <div className="text-brand-500 text-sm">{label}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recommended Jobs (Variable Reward) */}
        <motion.div {...card_anim(6)} className="card-lg">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title">Recommended Jobs</h3>
            <Link to="/candidate/jobs" className="btn-ghost text-xs gap-1 px-2 py-1">View all <ChevronRight size={14} /></Link>
          </div>
          <div className="space-y-3">
            {(jobs?.data || []).slice(0, 4).map((job) => (
              <Link key={job.job_id} to={`/candidate/jobs/${job.job_id}`}
                className="flex items-start gap-3 p-3 rounded-xl hover:bg-brand-50 transition-colors group">
                <div className="w-10 h-10 rounded-xl bg-brand-100 flex items-center justify-center flex-shrink-0 font-bold text-brand-600 text-sm">
                  {job.company_name?.[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-brand-900 text-sm truncate">{job.title}</div>
                  <div className="text-xs text-brand-400">{job.company_name} · {job.location}</div>
                  <div className="flex gap-2 mt-1">
                    <span className="badge-brand">{job.job_type}</span>
                    {job.salary_min && <span className="text-xs text-brand-500">₹{job.salary_min}–{job.salary_max}L</span>}
                  </div>
                </div>
                <ArrowRight size={16} className="text-brand-300 group-hover:text-brand-600 transition-colors mt-1 flex-shrink-0" />
              </Link>
            ))}
            {(!jobs?.data || jobs.data.length === 0) && (
              <div className="text-center py-8 text-brand-400 text-sm">Complete your profile to see recommendations</div>
            )}
          </div>
        </motion.div>

        {/* Featured Consultants (Action trigger) */}
        <motion.div {...card_anim(7)} className="card-lg">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title">Top Consultants</h3>
            <Link to="/candidate/consultants" className="btn-ghost text-xs gap-1 px-2 py-1">Browse all <ChevronRight size={14} /></Link>
          </div>
          <div className="space-y-3">
            {(consultants?.data || []).slice(0, 3).map((c) => (
              <Link key={c.consultant_id} to={`/candidate/consultants/${c.consultant_id}`}
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-brand-50 transition-colors group">
                <div className="w-11 h-11 rounded-full bg-brand-200 flex items-center justify-center flex-shrink-0 font-bold text-brand-700">
                  {c.first_name?.[0]}{c.last_name?.[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-brand-900 text-sm">{c.first_name} {c.last_name}</div>
                  <div className="text-xs text-brand-400 truncate">{c.headline}</div>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex items-center gap-0.5 text-yellow-500">
                      <Star size={11} fill="currentColor" />
                      <span className="text-xs font-semibold text-brand-700">{c.rating?.toFixed(1) || '–'}</span>
                    </div>
                    <span className="text-xs text-green-600 font-medium">
                      {c.first_call_free ? '🎁 1st call free' : `₹${c.rate_per_30_min}/30 min`}
                    </span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className={`w-2 h-2 rounded-full ${c.is_online ? 'bg-green-500' : 'bg-gray-300'}`} />
                </div>
              </Link>
            ))}
            {(!consultants?.data || consultants.data.length === 0) && (
              <div className="text-center py-8 text-brand-400 text-sm">No consultants found</div>
            )}
          </div>

          {/* Free call CTA - Scarcity trigger */}
          <div className="mt-4 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl border border-green-100">
            <div className="flex items-center gap-2 mb-1">
              <Clock size={14} className="text-green-600" />
              <span className="text-xs font-semibold text-green-700 uppercase tracking-wide">Limited Offer</span>
            </div>
            <p className="text-sm text-green-800 font-medium">Your first consultant call is completely FREE.</p>
            <p className="text-xs text-green-600 mt-0.5">Don't let this go unused – book yours today.</p>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
