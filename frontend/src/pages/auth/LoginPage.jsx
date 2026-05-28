import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { Eye, EyeOff, Sparkles } from 'lucide-react'
import toast from 'react-hot-toast'
import useAuthStore from '../../store/authStore'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login, isLoading } = useAuthStore()
  const [showPw, setShowPw] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm()

  const onSubmit = async (data) => {
    const result = await login(data.email, data.password)
    if (result.success) {
      const user = useAuthStore.getState().user
      toast.success(`Welcome back, ${user.first_name}!`)
      navigate(`/${user.role}`)
    } else {
      toast.error(result.message)
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-gradient-to-br from-brand-950 via-brand-800 to-brand-600 p-12 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 right-20 w-64 h-64 rounded-full bg-brand-400/20 blur-3xl" />
          <div className="absolute bottom-20 left-10 w-48 h-48 rounded-full bg-accent-500/20 blur-3xl" />
        </div>
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-16">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
              <span className="text-xl font-display font-black text-white">H</span>
            </div>
            <span className="font-display font-bold text-white text-lg">HRConnect Pro</span>
          </div>
          <h2 className="text-4xl font-display font-black text-white leading-tight mb-4">
            Your Career,<br />Supercharged.
          </h2>
          <p className="text-brand-200 text-lg leading-relaxed">
            AI-powered guidance + real human consultants. The only career platform built for outcomes, not just listings.
          </p>
        </div>
        {/* Stats */}
        <div className="relative z-10 grid grid-cols-3 gap-4">
          {[['50K+','Candidates'], ['2K+','Consultants'], ['94%','Placement Rate']].map(([n, l]) => (
            <div key={l} className="bg-white/10 rounded-2xl p-4 border border-white/10">
              <div className="font-display font-black text-2xl text-white">{n}</div>
              <div className="text-brand-300 text-sm">{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6 bg-white">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="mb-8">
            <h1 className="text-3xl font-display font-black text-brand-950 mb-2">Welcome back</h1>
            <p className="text-brand-500">Sign in to continue your career journey</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="label">Email address</label>
              <input
                {...register('email', { required: 'Email is required', pattern: { value: /\S+@\S+\.\S+/, message: 'Invalid email' } })}
                type="email"
                className="input"
                placeholder="you@example.com"
              />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input
                  {...register('password', { required: 'Password is required' })}
                  type={showPw ? 'text' : 'password'}
                  className="input pr-11"
                  placeholder="••••••••"
                />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-400 hover:text-brand-600">
                  {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
            </div>

            <button type="submit" disabled={isLoading} className="btn-primary w-full justify-center py-3 text-base">
              {isLoading ? (
                <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Signing in…</span>
              ) : (
                <><Sparkles size={18} /> Sign In</>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-brand-500 text-sm">
            Don't have an account?{' '}
            <Link to="/register" className="text-brand-600 font-semibold hover:underline">Create one free</Link>
          </p>

          {/* Demo creds */}
          <div className="mt-6 p-4 bg-brand-50 rounded-xl border border-brand-100 text-xs text-brand-600">
            <p className="font-semibold mb-1">Demo credentials:</p>
            <p>Candidate: candidate@demo.com / Demo@1234</p>
            <p>Consultant: consultant@demo.com / Demo@1234</p>
            <p>Admin: admin@demo.com / Demo@1234</p>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
