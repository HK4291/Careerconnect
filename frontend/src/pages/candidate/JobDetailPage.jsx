// JobDetailPage.jsx
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { MapPin, Briefcase, Clock, DollarSign, Building, ChevronLeft, Bookmark, Share2, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../utils/api'

export default function JobDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const { data, isLoading } = useQuery({
    queryKey: ['job', id],
    queryFn: () => api.get(`/jobs/${id}`).then((r) => r.data),
  })

  const applyMutation = useMutation({
    mutationFn: () => api.post(`/jobs/${id}/apply`),
    onSuccess: () => toast.success('Application submitted! 🎉 Check your dashboard for updates.'),
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to apply'),
  })

  const job = data?.data

  if (isLoading) return <div className="card animate-pulse h-96 max-w-3xl" />
  if (!job) return <div className="text-center py-20 text-brand-400">Job not found</div>

  return (
    <div className="max-w-3xl">
      <button onClick={() => navigate(-1)} className="btn-ghost mb-4 -ml-2">
        <ChevronLeft size={18} /> Back to Jobs
      </button>

      <div className="card-lg mb-5">
        <div className="flex items-start gap-4 mb-5">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-100 to-brand-200 flex items-center justify-center font-bold text-brand-700 text-2xl flex-shrink-0">
            {job.company_name?.[0]}
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-display font-black text-brand-950 mb-1">{job.title}</h1>
            <div className="flex items-center gap-2 text-brand-500 text-sm">
              <Building size={15} />
              <span className="font-medium">{job.company_name}</span>
            </div>
          </div>
          <div className="flex gap-2">
            <button className="btn-ghost p-2"><Bookmark size={18} /></button>
            <button className="btn-ghost p-2"><Share2 size={18} /></button>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 mb-5">
          <span className="badge-brand flex items-center gap-1"><MapPin size={11} />{job.location}</span>
          <span className="badge bg-gray-100 text-gray-600 flex items-center gap-1"><Briefcase size={11} />{job.job_type}</span>
          {job.experience_required && <span className="badge bg-purple-50 text-purple-600 flex items-center gap-1"><Clock size={11} />{job.experience_required}</span>}
          {job.salary_min && <span className="badge bg-green-50 text-green-700 flex items-center gap-1"><DollarSign size={11} />₹{job.salary_min}–{job.salary_max} LPA</span>}
        </div>

        <div className="prose prose-sm max-w-none text-brand-700">
          <h3 className="font-display font-bold text-brand-950 mb-2">About the Role</h3>
          <p className="leading-relaxed whitespace-pre-line">{job.description}</p>
          {job.requirements && (
            <>
              <h3 className="font-display font-bold text-brand-950 mt-4 mb-2">Requirements</h3>
              <p className="whitespace-pre-line">{job.requirements}</p>
            </>
          )}
        </div>
      </div>

      <div className="flex gap-3">
        <button onClick={() => applyMutation.mutate()} disabled={applyMutation.isPending || data?.already_applied}
          className="btn-accent flex-1 justify-center py-3 text-base">
          {data?.already_applied
            ? <><CheckCircle size={18} /> Applied</>
            : applyMutation.isPending ? 'Submitting…' : 'Apply Now'
          }
        </button>
        <button onClick={() => navigate('/candidate/consultants')} className="btn-secondary flex-1 justify-center py-3">
          Get Guidance First
        </button>
      </div>
    </div>
  )
}
