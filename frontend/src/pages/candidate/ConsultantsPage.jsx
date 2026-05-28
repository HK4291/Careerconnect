import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Search, Star, Clock, Phone, Video, CheckCircle, Filter } from 'lucide-react'
import { Link } from 'react-router-dom'
import api from '../../utils/api'

const SPECIALIZATIONS = ['All', 'Tech & Engineering', 'Data & AI', 'Finance', 'Marketing', 'Product', 'HR', 'Sales']
const SORT_OPTIONS = ['Top Rated', 'Price: Low to High', 'Most Popular', 'Fastest Response']

export default function ConsultantsPage() {
  const [search, setSearch] = useState('')
  const [spec, setSpec] = useState('All')
  const [sort, setSort] = useState('Top Rated')

  const { data, isLoading } = useQuery({
    queryKey: ['consultants', search, spec, sort],
    queryFn: () => api.get('/consultants', { params: { search, specialization: spec !== 'All' ? spec : '', sort } }).then((r) => r.data),
  })

  return (
    <div className="max-w-5xl space-y-5">
      <div>
        <h1 className="text-2xl font-display font-black text-brand-950">Career Consultants</h1>
        <p className="text-brand-500 mt-1">Talk to verified experts in your domain. First call is always free.</p>
      </div>

      {/* Free call banner */}
      <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl p-5 text-white flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
          <Phone size={22} />
        </div>
        <div className="flex-1">
          <h3 className="font-display font-bold text-lg">Your First Call is FREE 🎁</h3>
          <p className="text-green-100 text-sm">Try any consultant for 30 minutes, completely free. No credit card needed.</p>
        </div>
        <div className="hidden sm:block text-right">
          <div className="text-2xl font-display font-black">₹0</div>
          <div className="text-green-200 text-xs">First session</div>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4 space-y-4">
        <div className="relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            className="input pl-10" placeholder="Search by name, skill, domain…" />
        </div>
        <div className="flex flex-wrap gap-2">
          {SPECIALIZATIONS.map((s) => (
            <button key={s} onClick={() => setSpec(s)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                spec === s ? 'bg-brand-600 text-white' : 'bg-brand-50 text-brand-600 hover:bg-brand-100'
              }`}>
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Results grid */}
      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card animate-pulse space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-full bg-brand-100" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-brand-100 rounded w-3/4" />
                  <div className="h-3 bg-brand-100 rounded" />
                </div>
              </div>
              <div className="h-3 bg-brand-100 rounded" />
              <div className="h-8 bg-brand-100 rounded-xl" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(data?.data || []).map((c, i) => (
            <motion.div key={c.consultant_id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Link to={`/candidate/consultants/${c.consultant_id}`}
                className="card block hover:shadow-card-lg hover:-translate-y-0.5 transition-all duration-200 group">
                {/* Header */}
                <div className="flex items-start gap-3 mb-3">
                  <div className="relative">
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center font-display font-bold text-white text-lg">
                      {c.first_name?.[0]}{c.last_name?.[0]}
                    </div>
                    {c.is_online && (
                      <span className="absolute bottom-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-green-500 border-2 border-white" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-display font-bold text-brand-950 text-sm leading-snug">{c.first_name} {c.last_name}</h3>
                      {c.is_verified && <CheckCircle size={14} className="text-brand-500 flex-shrink-0" />}
                    </div>
                    <p className="text-xs text-brand-500 truncate">{c.headline}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <Star size={12} fill="#facc15" stroke="#facc15" />
                      <span className="text-xs font-semibold text-brand-700">{c.rating?.toFixed(1) || 'New'}</span>
                      {c.total_reviews > 0 && <span className="text-xs text-brand-400">({c.total_reviews})</span>}
                    </div>
                  </div>
                </div>

                {/* Specialization tags */}
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {(c.specializations || []).slice(0, 3).map((s) => (
                    <span key={s} className="badge-brand text-xs">{s}</span>
                  ))}
                </div>

                {/* Stats */}
                <div className="flex items-center gap-3 text-xs text-brand-500 mb-4">
                  <span className="flex items-center gap-1"><Clock size={12} />{c.experience_years}+ yrs exp</span>
                  <span className="flex items-center gap-1">💬 {c.total_sessions || 0} sessions</span>
                </div>

                {/* Pricing + CTA */}
                <div className="flex items-center justify-between pt-3 border-t border-brand-50">
                  <div>
                    {c.first_call_free ? (
                      <div>
                        <span className="text-green-600 font-bold text-sm">FREE</span>
                        <span className="text-brand-400 text-xs ml-1.5">first call</span>
                      </div>
                    ) : (
                      <div>
                        <span className="font-bold text-brand-950 text-sm">₹{c.rate_per_30_min}</span>
                        <span className="text-brand-400 text-xs ml-1">/30 min</span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-brand-400">
                    <Phone size={14} />
                    <Video size={14} />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}

      {!isLoading && (!data?.data || data.data.length === 0) && (
        <div className="text-center py-20 text-brand-400">
          <Users size={40} className="mx-auto mb-3 opacity-40" />
          <p>No consultants found. Try different filters.</p>
        </div>
      )}
    </div>
  )
}
