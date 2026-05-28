import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Star, DollarSign, Phone, Calendar, ToggleLeft, ToggleRight, Clock, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../../utils/api'

export default function ConsultantDashboard() {
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({
    queryKey: ['consultant-dashboard'],
    queryFn: () => api.get('/consultants/me/dashboard').then(r => r.data),
  })

  const toggleMutation = useMutation({
    mutationFn: (is_online) => api.put('/consultants/me/status', { is_online }),
    onSuccess: (_, v) => {
      toast.success(v ? 'You\'re now online' : 'You\'re offline')
      qc.invalidateQueries(['consultant-dashboard'])
    },
  })

  const p = data?.profile || {}
  const earnings = data?.earnings || {}
  const upcoming = data?.upcoming_sessions || []

  const stats = [
    { label: 'This Month', value: `₹${earnings.this_month || 0}`, icon: DollarSign, color: 'green' },
    { label: 'Total Earned', value: `₹${earnings.total || 0}`, icon: DollarSign, color: 'brand' },
    { label: 'Total Sessions', value: earnings.total_sessions || 0, icon: Phone, color: 'orange' },
    { label: 'Avg Rating', value: p.rating?.toFixed(1) || '–', icon: Star, color: 'yellow' },
  ]

  if (isLoading) return <div className="space-y-4">{Array.from({length:4}).map((_,i)=><div key={i} className="card animate-pulse h-24"/>)}</div>

  return (
    <div className="max-w-4xl space-y-6">
      {/* Header + online toggle */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-display font-black text-brand-950">Welcome, {p.first_name} 👋</h1>
          <p className="text-brand-500 mt-1">Manage your sessions and grow your practice.</p>
        </div>
        <button onClick={() => toggleMutation.mutate(!p.is_online)}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl border-2 font-semibold text-sm transition-all ${
            p.is_online ? 'border-green-200 bg-green-50 text-green-700' : 'border-brand-100 bg-white text-brand-500'
          }`}>
          {p.is_online ? <ToggleRight size={20} className="text-green-500" /> : <ToggleLeft size={20} />}
          {p.is_online ? 'Online' : 'Go Online'}
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color }, i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }} className="card">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${
              { green: 'bg-green-100', brand: 'bg-brand-100', orange: 'bg-orange-100', yellow: 'bg-yellow-100' }[color]
            }`}>
              <Icon size={18} className={
                { green: 'text-green-600', brand: 'text-brand-600', orange: 'text-orange-500', yellow: 'text-yellow-600' }[color]
              } />
            </div>
            <div className="font-display font-black text-2xl text-brand-950">{value}</div>
            <div className="text-brand-500 text-sm">{label}</div>
          </motion.div>
        ))}
      </div>

      {/* Upcoming sessions */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card-lg">
        <div className="flex items-center justify-between mb-4">
          <h3 className="section-title">Upcoming Sessions</h3>
          <Link to="/consultant/calls" className="btn-ghost text-xs"><ChevronRight size={14} /> View all</Link>
        </div>
        {upcoming.length === 0 ? (
          <div className="text-center py-10 text-brand-400">
            <Calendar size={36} className="mx-auto mb-3 opacity-40" />
            <p>No upcoming sessions</p>
            <Link to="/consultant/availability" className="btn-primary mt-3 inline-flex text-sm">Set Availability</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {upcoming.map((s) => (
              <div key={s.session_id} className="flex items-center gap-4 p-3 bg-brand-50 rounded-xl">
                <div className="w-10 h-10 rounded-xl bg-brand-200 flex items-center justify-center font-bold text-brand-700 flex-shrink-0">
                  {s.candidate_name?.[0]}
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-brand-900 text-sm">{s.candidate_name}</div>
                  <div className="flex items-center gap-3 text-xs text-brand-500 mt-0.5">
                    <span className="flex items-center gap-1"><Calendar size={11} />{new Date(s.scheduled_date).toLocaleDateString('en-IN')}</span>
                    <span className="flex items-center gap-1"><Clock size={11} />{s.scheduled_time}</span>
                    <span className="badge-brand">{s.call_type}</span>
                  </div>
                </div>
                <div className="text-right">
                  {s.is_free_call ? <span className="text-green-600 font-bold text-sm">Free</span>
                    : <span className="font-bold text-brand-950 text-sm">₹{s.amount}</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Recent reviews */}
      {data?.recent_reviews?.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="card-lg">
          <h3 className="section-title mb-4">Recent Reviews</h3>
          <div className="space-y-3">
            {data.recent_reviews.slice(0,3).map((r) => (
              <div key={r.review_id} className="p-3 bg-brand-50 rounded-xl">
                <div className="flex items-center gap-2 mb-1">
                  <div className="flex gap-0.5">
                    {Array.from({length:5}).map((_,i)=>(
                      <Star key={i} size={12} fill={i<r.rating?'#facc15':'none'} stroke={i<r.rating?'#facc15':'#cbd5e1'} />
                    ))}
                  </div>
                  <span className="text-xs text-brand-400">{r.reviewer_name}</span>
                </div>
                {r.review_text && <p className="text-sm text-brand-700">{r.review_text}</p>}
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  )
}
