import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { CheckCircle, Clock, Search, Star, UserCheck, XCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../utils/api'

export default function AdminConsultants() {
  const qc = useQueryClient()
  const [tab, setTab] = useState('pending') // pending | approved
  const [search, setSearch] = useState('')

  const { data: pending, isLoading: pendingLoading } = useQuery({
    queryKey: ['admin-consultants-pending'],
    queryFn: () => api.get('/admin/consultants/pending').then(r => r.data),
  })

  const { data: allUsers, isLoading: allLoading } = useQuery({
    queryKey: ['admin-consultants-all'],
    queryFn: () => api.get('/admin/users?role=consultant').then(r => r.data),
  })

  const approveMutation = useMutation({
    mutationFn: (id) => api.put(`/admin/consultants/${id}/approve`),
    onSuccess: () => {
      toast.success('Consultant approved!')
      qc.invalidateQueries(['admin-consultants-pending'])
      qc.invalidateQueries(['admin-consultants-all'])
      qc.invalidateQueries(['admin-dashboard'])
    },
    onError: () => toast.error('Approval failed'),
  })

  const pendingList = (pending?.data || []).filter(c =>
    !search || `${c.first_name} ${c.last_name} ${c.email}`.toLowerCase().includes(search.toLowerCase())
  )
  const allList = (allUsers?.data || []).filter(c =>
    !search || `${c.first_name} ${c.last_name} ${c.email}`.toLowerCase().includes(search.toLowerCase())
  )

  const activeList = tab === 'pending' ? pendingList : allList
  const isLoading  = tab === 'pending' ? pendingLoading : allLoading

  return (
    <div className="max-w-5xl space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-black text-brand-950">Consultants</h1>
          <p className="text-brand-500 mt-1">Review and approve consultant applications.</p>
        </div>
        <div className="flex items-center gap-2 text-sm">
          {pendingList.length > 0 && (
            <span className="bg-red-100 text-red-700 font-semibold px-3 py-1 rounded-full">
              {pendingList.length} pending
            </span>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-brand-100 pb-0">
        {[
          { key: 'pending',  label: `Pending Approval (${pendingList.length})` },
          { key: 'all',      label: 'All Consultants' },
        ].map(({ key, label }) => (
          <button key={key} onClick={() => setTab(key)}
            className={`px-4 py-2 font-semibold text-sm border-b-2 transition-all -mb-px ${
              tab === key ? 'border-brand-600 text-brand-600' : 'border-transparent text-brand-400 hover:text-brand-600'
            }`}>
            {label}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-400" />
        <input value={search} onChange={e => setSearch(e.target.value)}
          className="input pl-9" placeholder="Search by name or email…" />
      </div>

      {/* List */}
      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="card animate-pulse h-24" />)}</div>
      ) : activeList.length === 0 ? (
        <div className="text-center py-16 text-brand-400">
          <UserCheck size={40} className="mx-auto mb-3 opacity-40" />
          <p>{tab === 'pending' ? 'No pending applications 🎉' : 'No consultants found'}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {activeList.map((c, i) => (
            <motion.div key={c.consultant_id || c.user_id}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
              className="card hover:shadow-card-lg transition-all"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-brand-100 flex items-center justify-center font-bold text-brand-600 flex-shrink-0">
                  {c.first_name?.[0]}{c.last_name?.[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-display font-bold text-brand-950">{c.first_name} {c.last_name}</h3>
                    {c.is_verified ? (
                      <span className="badge-success flex items-center gap-1"><CheckCircle size={10} /> Verified</span>
                    ) : (
                      <span className="badge bg-yellow-100 text-yellow-700 flex items-center gap-1"><Clock size={10} /> Pending</span>
                    )}
                  </div>
                  <p className="text-brand-500 text-sm">{c.email}</p>
                  {c.headline && <p className="text-brand-600 text-sm mt-0.5">{c.headline}</p>}
                  <div className="flex items-center gap-4 text-xs text-brand-400 mt-1">
                    <span>Registered: {new Date(c.registered_at || c.created_at).toLocaleDateString('en-IN')}</span>
                    {c.rating > 0 && (
                      <span className="flex items-center gap-1">
                        <Star size={11} fill="#facc15" stroke="#facc15" />
                        {Number(c.rating).toFixed(1)} ({c.total_reviews} reviews)
                      </span>
                    )}
                    {c.total_sessions > 0 && <span>{c.total_sessions} sessions</span>}
                  </div>
                </div>
                {tab === 'pending' && !c.is_verified && (
                  <div className="flex gap-2 flex-shrink-0">
                    <button
                      onClick={() => approveMutation.mutate(c.consultant_id)}
                      disabled={approveMutation.isPending}
                      className="btn-primary text-sm py-2 px-3 gap-1"
                    >
                      <CheckCircle size={14} /> Approve
                    </button>
                    <button className="btn-secondary text-sm py-2 px-3 gap-1 text-red-500 border-red-100 hover:bg-red-50">
                      <XCircle size={14} /> Reject
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
