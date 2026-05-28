// ProfilePage.jsx - Candidate profile
import { useForm } from 'react-hook-form'
import { useMutation } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { User, Upload, Save } from 'lucide-react'
import toast from 'react-hot-toast'
import useAuthStore from '../../store/authStore'
import api from '../../utils/api'

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore()
  const { register, handleSubmit } = useForm({ defaultValues: user })

  const saveMutation = useMutation({
    mutationFn: (data) => api.put('/candidate/profile', data),
    onSuccess: (res) => { updateUser(res.data.user); toast.success('Profile saved!') },
    onError: () => toast.error('Save failed'),
  })

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h1 className="text-2xl font-display font-black text-brand-950">My Profile</h1>
        <p className="text-brand-500 mt-1">Complete your profile to increase your Career Readiness Score.</p>
      </div>

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card-lg">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white font-display font-black text-2xl">
            {user?.first_name?.[0]}{user?.last_name?.[0]}
          </div>
          <div>
            <h3 className="font-display font-bold text-brand-950">{user?.first_name} {user?.last_name}</h3>
            <p className="text-brand-500 text-sm">{user?.email}</p>
            <button className="btn-ghost text-xs mt-1 gap-1 px-2 py-1"><Upload size={12} /> Upload Photo</button>
          </div>
        </div>

        <form onSubmit={handleSubmit((d) => saveMutation.mutate(d))} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">First Name</label>
              <input {...register('first_name')} className="input" />
            </div>
            <div>
              <label className="label">Last Name</label>
              <input {...register('last_name')} className="input" />
            </div>
          </div>
          <div>
            <label className="label">Professional Headline</label>
            <input {...register('headline')} className="input" placeholder="e.g. Senior Data Engineer | Azure | SQL Server" />
          </div>
          <div>
            <label className="label">Summary</label>
            <textarea {...register('summary')} className="input resize-none" rows={4}
              placeholder="Brief summary of your career story and goals…" />
          </div>
          <div>
            <label className="label">LinkedIn URL</label>
            <input {...register('linkedin_url')} className="input" placeholder="https://linkedin.com/in/..." />
          </div>
          <div>
            <label className="label">Location</label>
            <input {...register('location')} className="input" placeholder="Chennai, India" />
          </div>
          <button type="submit" disabled={saveMutation.isPending} className="btn-primary gap-2">
            <Save size={16} /> Save Profile
          </button>
        </form>
      </motion.div>
    </div>
  )
}
