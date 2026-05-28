// ProfileSetup.jsx
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { motion } from 'framer-motion'
import { Save, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../utils/api'

const SPECIALIZATIONS = ['Tech & Engineering','Data & AI','Finance','Marketing','Product','HR','Sales','Operations']

export default function ProfileSetup() {
  const qc = useQueryClient()
  const { data } = useQuery({
    queryKey: ['consultant-profile-me'],
    queryFn: () => api.get('/consultants/me/dashboard').then(r => r.data),
  })
  const profile = data?.profile || {}
  const { register, handleSubmit, watch, setValue } = useForm({
    defaultValues: {
      headline: profile.headline || '',
      bio: profile.bio || '',
      experience_years: profile.experience_years || 0,
      rate_per_30_min: profile.rate_per_30_min || 500,
      rate_per_60_min: profile.rate_per_60_min || 900,
      linkedin_url: profile.linkedin_url || '',
    }
  })
  const [selectedSpecs, setSelectedSpecs] = [
    (() => { try { return JSON.parse(profile.specializations||'[]') } catch { return [] } })(),
    () => {}
  ]

  const saveMutation = useMutation({
    mutationFn: (d) => api.put('/consultants/me/profile', d),
    onSuccess: () => { toast.success('Profile saved!'); qc.invalidateQueries(['consultant-dashboard']) },
    onError: () => toast.error('Save failed'),
  })

  return (
    <div className="max-w-2xl space-y-5">
      <h1 className="text-2xl font-display font-black text-brand-950">Consultant Profile</h1>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card-lg">
        <form onSubmit={handleSubmit(d => saveMutation.mutate({ ...d, specializations: selectedSpecs }))} className="space-y-4">
          <div>
            <label className="label">Headline</label>
            <input {...register('headline')} className="input" placeholder="e.g. Senior Engineering Leader | Ex-Amazon | IIT Bombay" />
          </div>
          <div>
            <label className="label">Bio</label>
            <textarea {...register('bio')} className="input resize-none" rows={5}
              placeholder="Tell candidates about your experience, what you help with, and why they should book you." />
          </div>
          <div>
            <label className="label">Years of Experience</label>
            <input {...register('experience_years', { valueAsNumber: true })} type="number" className="input" min={0} max={50} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Rate – 30 min (₹)</label>
              <input {...register('rate_per_30_min', { valueAsNumber: true })} type="number" className="input" min={0} />
            </div>
            <div>
              <label className="label">Rate – 60 min (₹)</label>
              <input {...register('rate_per_60_min', { valueAsNumber: true })} type="number" className="input" min={0} />
            </div>
          </div>
          <div>
            <label className="label">LinkedIn URL</label>
            <input {...register('linkedin_url')} className="input" placeholder="https://linkedin.com/in/..." />
          </div>
          <button type="submit" disabled={saveMutation.isPending} className="btn-primary gap-2">
            <Save size={16} /> Save Profile
          </button>
        </form>
      </motion.div>
      {profile.is_verified && (
        <div className="flex items-center gap-2 text-green-600 text-sm font-medium">
          <CheckCircle size={16} /> Your profile is verified and visible to candidates
        </div>
      )}
    </div>
  )
}
