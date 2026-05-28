import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { Eye, EyeOff, User, Briefcase } from 'lucide-react'
import toast from 'react-hot-toast'
import useAuthStore from '../../store/authStore'

export default function RegisterPage() {
  const navigate = useNavigate()
  const { register: registerUser, isLoading } = useAuthStore()
  const [showPw, setShowPw] = useState(false)
  const [role, setRole] = useState('candidate')
  const { register, handleSubmit, formState: { errors } } = useForm()

  const onSubmit = async (data) => {
    const result = await registerUser({ ...data, role })
    if (result.success) {
      toast.success('Account created! Let\'s set up your profile.')
      navigate('/onboarding')
    } else {
      toast.error(result.message)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-brand-50 to-white">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="inline-flex w-14 h-14 rounded-2xl bg-brand-600 items-center justify-center mb-4">
            <span className="text-2xl font-display font-black text-white">H</span>
          </div>
          <h1 className="text-3xl font-display font-black text-brand-950 mb-2">Join CareerOS</h1>
          <p className="text-brand-500">Start your career transformation today</p>
        </div>

        {/* Role selector */}
        <div className="flex gap-3 mb-6">
          {[
            { value: 'candidate', label: 'Job Seeker', icon: User, desc: 'Find jobs & get guidance' },
            { value: 'consultant', label: 'Consultant', icon: Briefcase, desc: 'Help others & earn' },
          ].map(({ value, label, icon: Icon, desc }) => (
            <button
              key={value}
              type="button"
              onClick={() => setRole(value)}
              className={`flex-1 p-4 rounded-2xl border-2 transition-all text-left ${
                role === value
                  ? 'border-brand-500 bg-brand-50'
                  : 'border-brand-100 bg-white hover:border-brand-200'
              }`}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-2 ${
                role === value ? 'bg-brand-600' : 'bg-brand-100'
              }`}>
                <Icon size={16} className={role === value ? 'text-white' : 'text-brand-500'} />
              </div>
              <p className={`font-semibold text-sm ${role === value ? 'text-brand-700' : 'text-brand-600'}`}>{label}</p>
              <p className="text-xs text-brand-400 mt-0.5">{desc}</p>
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">First Name</label>
              <input {...register('first_name', { required: true })} className="input" placeholder="Priya" />
            </div>
            <div>
              <label className="label">Last Name</label>
              <input {...register('last_name', { required: true })} className="input" placeholder="Sharma" />
            </div>
          </div>

          <div>
            <label className="label">Email</label>
            <input
              {...register('email', { required: true, pattern: /\S+@\S+\.\S+/ })}
              type="email" className="input" placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="label">Mobile</label>
            <input
              {...register('phone', { required: true })}
              type="tel" className="input" placeholder="+91 98765 43210"
            />
          </div>

          <div>
            <label className="label">Password</label>
            <div className="relative">
              <input
                {...register('password', { required: true, minLength: 8 })}
                type={showPw ? 'text' : 'password'}
                className="input pr-11" placeholder="Min. 8 characters"
              />
              <button type="button" onClick={() => setShowPw(!showPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-400 hover:text-brand-600">
                {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={isLoading} className="btn-primary w-full justify-center py-3">
            {isLoading
              ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              : 'Create Account – It\'s Free'
            }
          </button>
        </form>

        <p className="mt-4 text-center text-brand-500 text-sm">
          Already have an account? <Link to="/login" className="text-brand-600 font-semibold hover:underline">Sign in</Link>
        </p>
      </motion.div>
    </div>
  )
}
