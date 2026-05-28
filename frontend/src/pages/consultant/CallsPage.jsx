import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Phone, Video, Calendar, Clock, CheckCircle, XCircle, AlertCircle, Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import api from '../../utils/api'

const STATUS_CONFIG = {
  scheduled:       { label: 'Scheduled',       color: 'bg-brand-100 text-brand-700',   icon: Calendar },
  completed:       { label: 'Completed',        color: 'bg-green-100 text-green-700',   icon: CheckCircle },
  cancelled:       { label: 'Cancelled',        color: 'bg-red-100 text-red-600',       icon: XCircle },
  no_show:         { label: 'No Show',          color: 'bg-orange-100 text-orange-600', icon: AlertCircle },
  in_progress:     { label: 'In Progress',      color: 'bg-yellow-100 text-yellow-700', icon: Clock },
  pending_payment: { label: 'Pending Payment',  color: 'bg-gray-100 text-gray-600',     icon: Clock },
}

export default function ConsultantCallsPage() {
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['consultant-sessions'],
    queryFn: () => api.get('/sessions/my').then(r => r.data),
  })

  const sessions = (data?.data || [])
    .filter(s => filter === 'all' || s.status === filter)
    .filter(s => !search || s.candidate_name?.toLowerCase().includes(search.toLowerCase()))

  const filters = ['all', 'scheduled', 'completed', 'cancelled', 'no_show']

  return (
    <div className="max-w-4xl space-y-5">
      <div>
        <h1 className="text-2xl font-display font-black text-brand-950">My Sessions</h1>
        <p className="text-brand-500 mt-1">All your booked and completed consultant sessions.</p>
      </div>

      {/* Filters + search */}
      <div className="card p-4 space-y-3">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input pl-9"
            placeholder="Search by candidate name…"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {filters.map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium capitalize transition-all ${
                filter === f ? 'bg-brand-600 text-white' : 'bg-brand-50 text-brand-600 hover:bg-brand-100'
              }`}>
              {f === 'all' ? 'All' : STATUS_CONFIG[f]?.label || f}
            </button>
          ))}
        </div>
      </div>

      {/* Session list */}
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => <div key={i} className="card animate-pulse h-20" />)}
        </div>
      ) : sessions.length === 0 ? (
        <div className="text-center py-16 text-brand-400">
          <Phone size={40} className="mx-auto mb-3 opacity-40" />
          <p className="font-medium">No sessions found</p>
          <p className="text-sm mt-1">Sessions will appear here once candidates book you.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sessions.map((s, i) => {
            const cfg = STATUS_CONFIG[s.status] || STATUS_CONFIG.scheduled
            const StatusIcon = cfg.icon
            return (
              <motion.div
                key={s.session_id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="card hover:shadow-card-lg transition-all"
              >
                <div className="flex items-start gap-4">
                  {/* Avatar */}
                  <div className="w-11 h-11 rounded-full bg-brand-100 flex items-center justify-center font-bold text-brand-600 flex-shrink-0">
                    {s.candidate_name?.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-brand-900">{s.candidate_name}</h3>
                      <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${cfg.color}`}>
                        <StatusIcon size={10} />{cfg.label}
                      </span>
                      {s.is_free_call === true && (
                        <span className="text-xs text-green-600 font-medium">🎁 Free call</span>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-xs text-brand-500 mt-1 flex-wrap">
                      <span className="flex items-center gap-1">
                        <Calendar size={11} />
                        {new Date(s.scheduled_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                      <span className="flex items-center gap-1"><Clock size={11} />{s.scheduled_time}</span>
                      <span className="flex items-center gap-1">
                        {s.call_type === 'video' ? <Video size={11} /> : <Phone size={11} />}
                        {s.call_type} · {s.duration_minutes} min
                      </span>
                    </div>
                    {s.topic && (
                      <p className="text-xs text-brand-500 mt-1 truncate max-w-md">{s.topic}</p>
                    )}
                  </div>

                  {/* Amount */}
                  <div className="text-right flex-shrink-0">
                    {s.is_free_call ? (
                      <span className="text-green-600 font-bold">FREE</span>
                    ) : (
                      <span className="font-bold text-brand-950">₹{Number(s.consultant_earning || 0).toLocaleString('en-IN')}</span>
                    )}
                    <div className="text-xs text-brand-400 mt-0.5">your share</div>
                  </div>
                </div>

                {/* Join button for scheduled sessions */}
                {s.status === 'scheduled' && s.daily_room_url && (
                  <div className="mt-3 pt-3 border-t border-brand-50">
                    <Link to={`/consultant/call/${s.session_id}`}
                      className="btn-primary text-sm gap-2 py-2">
                      <Phone size={14} /> Join Call
                    </Link>
                  </div>
                )}
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  )
}
