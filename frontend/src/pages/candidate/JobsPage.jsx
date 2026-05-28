import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Search, Filter, MapPin, Briefcase, Clock, BookmarkPlus, ChevronRight, SlidersHorizontal } from 'lucide-react'
import { Link } from 'react-router-dom'
import api from '../../utils/api'

const JOB_TYPES = ['All', 'Full-time', 'Part-time', 'Contract', 'Remote', 'Internship']
const EXP_FILTERS = ['All', 'Fresher', '1-3 yrs', '3-7 yrs', '7+ yrs']

export default function JobsPage() {
  const [search, setSearch] = useState('')
  const [jobType, setJobType] = useState('All')
  const [exp, setExp] = useState('All')
  const [page, setPage] = useState(1)

  const { data, isLoading } = useQuery({
    queryKey: ['jobs', search, jobType, exp, page],
    queryFn: () => api.get('/jobs', { params: { search, job_type: jobType !== 'All' ? jobType : '', exp, page, limit: 12 } }).then((r) => r.data),
    keepPreviousData: true,
  })

  return (
    <div className="max-w-5xl space-y-5">
      <div>
        <h1 className="text-2xl font-display font-black text-brand-950">Find Jobs</h1>
        <p className="text-brand-500 mt-1">Explore {data?.total || '1,000+'} opportunities matched for you</p>
      </div>

      {/* Search + filters */}
      <div className="card p-4 space-y-4">
        <div className="relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-400" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            className="input pl-10"
            placeholder="Search jobs, companies, skills…"
          />
        </div>
        <div className="flex gap-3 flex-wrap">
          <div className="flex gap-2 flex-wrap">
            {JOB_TYPES.map((t) => (
              <button key={t} onClick={() => { setJobType(t); setPage(1) }}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  jobType === t ? 'bg-brand-600 text-white' : 'bg-brand-50 text-brand-600 hover:bg-brand-100'
                }`}>
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results */}
      {isLoading ? (
        <div className="grid sm:grid-cols-2 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card animate-pulse">
              <div className="flex gap-3">
                <div className="w-12 h-12 rounded-xl bg-brand-100" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-brand-100 rounded w-3/4" />
                  <div className="h-3 bg-brand-100 rounded w-1/2" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 gap-4">
            {(data?.data || []).map((job, i) => (
              <motion.div key={job.job_id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                <Link to={`/candidate/jobs/${job.job_id}`}
                  className="card block hover:shadow-card-lg hover:-translate-y-0.5 transition-all duration-200 group">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-100 to-brand-200 flex items-center justify-center font-bold text-brand-700 text-lg flex-shrink-0">
                      {job.company_name?.[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-display font-bold text-brand-950 leading-snug group-hover:text-brand-600 transition-colors">{job.title}</h3>
                      <p className="text-sm text-brand-500">{job.company_name}</p>
                    </div>
                    <button className="text-brand-300 hover:text-brand-500 transition-colors flex-shrink-0" onClick={(e) => e.preventDefault()}>
                      <BookmarkPlus size={18} />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2 mb-3">
                    <span className="badge-brand flex items-center gap-1"><MapPin size={10} />{job.location}</span>
                    <span className="badge bg-gray-100 text-gray-600 flex items-center gap-1"><Briefcase size={10} />{job.job_type}</span>
                    {job.experience_required && (
                      <span className="badge bg-purple-50 text-purple-600 flex items-center gap-1"><Clock size={10} />{job.experience_required}</span>
                    )}
                  </div>
                  {job.salary_min && (
                    <p className="text-sm font-semibold text-green-600">₹{job.salary_min}–{job.salary_max} LPA</p>
                  )}
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-brand-50">
                    <span className="text-xs text-brand-400">Posted {job.days_ago || 'recently'}</span>
                    <span className="text-brand-600 text-xs font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
                      View & Apply <ChevronRight size={14} />
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>

          {data?.total > 12 && (
            <div className="flex justify-center gap-3">
              <button disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="btn-secondary">Previous</button>
              <span className="flex items-center text-sm text-brand-500">Page {page} of {Math.ceil(data.total / 12)}</span>
              <button disabled={page >= Math.ceil(data.total / 12)} onClick={() => setPage((p) => p + 1)} className="btn-secondary">Next</button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
