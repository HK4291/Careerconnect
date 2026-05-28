import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Star, CheckCircle, Clock, Phone, Video, ChevronLeft, Award, MessageSquare } from 'lucide-react'
import api from '../../utils/api'

export default function ConsultantProfilePage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const { data, isLoading } = useQuery({
    queryKey: ['consultant', id],
    queryFn: () => api.get(`/consultants/${id}`).then((r) => r.data),
  })

  const c = data?.data
  if (isLoading) return <div className="card animate-pulse h-96 max-w-3xl" />
  if (!c) return <div className="text-center py-20 text-brand-400">Consultant not found</div>

  return (
    <div className="max-w-3xl">
      <button onClick={() => navigate(-1)} className="btn-ghost mb-4 -ml-2">
        <ChevronLeft size={18} /> Back
      </button>

      {/* Hero */}
      <div className="card-lg mb-5">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
          <div className="relative flex-shrink-0">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-brand-400 to-brand-700 flex items-center justify-center text-white font-display font-black text-3xl">
              {c.first_name?.[0]}{c.last_name?.[0]}
            </div>
            {c.is_online && <span className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-green-500 border-2 border-white" />}
          </div>
          <div className="flex-1 text-center sm:text-left">
            <div className="flex items-center gap-2 justify-center sm:justify-start mb-1">
              <h1 className="text-2xl font-display font-black text-brand-950">{c.first_name} {c.last_name}</h1>
              {c.is_verified && <CheckCircle size={18} className="text-brand-500" />}
            </div>
            <p className="text-brand-500 mb-3">{c.headline}</p>
            <div className="flex flex-wrap items-center gap-4 text-sm text-brand-600 justify-center sm:justify-start">
              <span className="flex items-center gap-1"><Star size={14} fill="#facc15" stroke="#facc15" /> {c.rating?.toFixed(1)} ({c.total_reviews} reviews)</span>
              <span className="flex items-center gap-1"><Clock size={14} /> {c.experience_years}+ yrs exp</span>
              <span className="flex items-center gap-1">💬 {c.total_sessions} sessions</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mt-4">
          {(c.specializations || []).map((s) => <span key={s} className="badge-brand">{s}</span>)}
        </div>

        {c.bio && (
          <div className="mt-4 pt-4 border-t border-brand-50">
            <h3 className="font-display font-bold text-brand-900 mb-2">About</h3>
            <p className="text-brand-600 text-sm leading-relaxed">{c.bio}</p>
          </div>
        )}
      </div>

      {/* Pricing + booking */}
      <div className="card-lg mb-5">
        <h3 className="section-title mb-4">Book a Session</h3>
        <div className="grid sm:grid-cols-2 gap-4 mb-5">
          {[
            { duration: 30, price: c.first_call_free ? 0 : c.rate_per_30_min, label: '30 min session' },
            { duration: 60, price: c.rate_per_60_min, label: '60 min deep dive' },
          ].map(({ duration, price, label }) => (
            <div key={duration} className="p-4 bg-brand-50 rounded-2xl border border-brand-100">
              <div className="font-display font-bold text-2xl text-brand-950 mb-1">
                {price === 0 ? <span className="text-green-600">FREE</span> : `₹${price}`}
              </div>
              <div className="text-sm text-brand-500">{label}</div>
              {price === 0 && <div className="text-xs text-green-600 mt-1">Your first call</div>}
            </div>
          ))}
        </div>

        <div className="flex gap-3">
          <Link to={`/candidate/book/${c.consultant_id}`} className="btn-accent flex-1 justify-center py-3">
            <Phone size={18} /> Book Session
          </Link>
        </div>

        <div className="flex items-center justify-center gap-6 mt-4 text-xs text-brand-400">
          <span className="flex items-center gap-1"><Phone size={12} /> Audio call</span>
          <span className="flex items-center gap-1"><Video size={12} /> Video call</span>
          <span className="flex items-center gap-1"><CheckCircle size={12} className="text-green-500" /> Verified expert</span>
        </div>
      </div>

      {/* Reviews */}
      {c.reviews?.length > 0 && (
        <div className="card-lg">
          <h3 className="section-title mb-4 flex items-center gap-2"><MessageSquare size={18} /> Reviews</h3>
          <div className="space-y-4">
            {c.reviews.slice(0, 5).map((r) => (
              <div key={r.review_id} className="pb-4 border-b border-brand-50 last:border-0">
                <div className="flex items-center gap-2 mb-1">
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} size={12} fill={i < r.rating ? '#facc15' : 'none'} stroke={i < r.rating ? '#facc15' : '#cbd5e1'} />
                    ))}
                  </div>
                  <span className="text-xs text-brand-400">{r.reviewer_name} · {new Date(r.created_at).toLocaleDateString()}</span>
                </div>
                <p className="text-sm text-brand-700">{r.review_text}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
