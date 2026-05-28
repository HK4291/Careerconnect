import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronRight, Target, MapPin, GraduationCap, Briefcase, Star } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../utils/api'
import useAuthStore from '../../store/authStore'

const STEPS = ['Career Goal', 'Experience', 'Skills', 'Aspirations']

const GOALS = ['Get my first job', 'Switch careers', 'Grow in current role', 'Return after a break', 'Freelance / Consulting']
const EXPERIENCE_LEVELS = ['Fresher (0–1 yrs)', 'Junior (1–3 yrs)', 'Mid-level (3–7 yrs)', 'Senior (7–15 yrs)', 'Executive (15+ yrs)']
const SKILLS_LIST = ['Python','SQL','React','Node.js','Data Analysis','Machine Learning','Marketing','Sales','HR','Finance','Product Management','Design']
const DOMAINS = ['Technology','Banking & Finance','Healthcare','Manufacturing','E-commerce','Education','Media','Consulting']

export default function OnboardingPage() {
  const navigate = useNavigate()
  const { user, updateUser } = useAuthStore()
  const [step, setStep] = useState(0)
  const [form, setForm] = useState({ goal: '', experience: '', skills: [], target_domain: '', target_role: '', location: '' })
  const [saving, setSaving] = useState(false)

  const progress = ((step + 1) / STEPS.length) * 100

  const next = () => setStep((s) => Math.min(s + 1, STEPS.length - 1))
  const back = () => setStep((s) => Math.max(s - 1, 0))

  const toggleSkill = (s) =>
    setForm((f) => ({ ...f, skills: f.skills.includes(s) ? f.skills.filter((x) => x !== s) : [...f.skills, s] }))

  const finish = async () => {
    setSaving(true)
    try {
      await api.post('/candidate/onboarding', form)
      updateUser({ onboarding_completed: true })
      toast.success('Profile set up! Your career journey starts now 🚀')
      navigate('/candidate')
    } catch {
      toast.error('Something went wrong. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 to-white flex flex-col">
      {/* Progress header */}
      <div className="px-6 pt-6 pb-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center">
            <span className="text-sm font-display font-black text-white">H</span>
          </div>
          <span className="font-display font-bold text-brand-700">CareerOS Setup</span>
          <span className="ml-auto text-sm text-brand-400">Step {step + 1} of {STEPS.length}</span>
        </div>
        <div className="progress-bar">
          <motion.div className="progress-fill" animate={{ width: `${progress}%` }} transition={{ duration: 0.5 }} />
        </div>
        <div className="flex mt-2">
          {STEPS.map((s, i) => (
            <div key={s} className={`flex-1 text-xs text-center ${i <= step ? 'text-brand-600 font-semibold' : 'text-brand-300'}`}>{s}</div>
          ))}
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center px-6 pb-10">
        <div className="w-full max-w-lg">
          <AnimatePresence mode="wait">
            {step === 0 && (
              <motion.div key="step0" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="mb-6">
                  <div className="inline-flex w-12 h-12 rounded-2xl bg-brand-100 items-center justify-center mb-4">
                    <Target className="text-brand-600" size={24} />
                  </div>
                  <h2 className="text-2xl font-display font-black text-brand-950 mb-2">What's your career goal?</h2>
                  <p className="text-brand-500">We'll personalise your entire experience around this.</p>
                </div>
                <div className="space-y-3">
                  {GOALS.map((g) => (
                    <button key={g} onClick={() => setForm((f) => ({ ...f, goal: g }))}
                      className={`w-full p-4 rounded-2xl border-2 text-left font-medium transition-all ${
                        form.goal === g ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-brand-100 bg-white text-brand-600 hover:border-brand-200'
                      }`}>
                      {g}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="mb-6">
                  <div className="inline-flex w-12 h-12 rounded-2xl bg-brand-100 items-center justify-center mb-4">
                    <Briefcase className="text-brand-600" size={24} />
                  </div>
                  <h2 className="text-2xl font-display font-black text-brand-950 mb-2">Your experience level</h2>
                  <p className="text-brand-500">We match you with the right consultants and jobs.</p>
                </div>
                <div className="space-y-3">
                  {EXPERIENCE_LEVELS.map((e) => (
                    <button key={e} onClick={() => setForm((f) => ({ ...f, experience: e }))}
                      className={`w-full p-4 rounded-2xl border-2 text-left font-medium transition-all ${
                        form.experience === e ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-brand-100 bg-white text-brand-600 hover:border-brand-200'
                      }`}>
                      {e}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="mb-6">
                  <div className="inline-flex w-12 h-12 rounded-2xl bg-brand-100 items-center justify-center mb-4">
                    <Star className="text-brand-600" size={24} />
                  </div>
                  <h2 className="text-2xl font-display font-black text-brand-950 mb-2">Your key skills</h2>
                  <p className="text-brand-500">Select all that apply. You can update this later.</p>
                </div>
                <div className="flex flex-wrap gap-3">
                  {SKILLS_LIST.map((s) => (
                    <button key={s} onClick={() => toggleSkill(s)}
                      className={`px-4 py-2 rounded-xl border-2 font-medium text-sm transition-all ${
                        form.skills.includes(s) ? 'border-brand-500 bg-brand-600 text-white' : 'border-brand-100 bg-white text-brand-600 hover:border-brand-300'
                      }`}>
                      {s}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="mb-6">
                  <div className="inline-flex w-12 h-12 rounded-2xl bg-brand-100 items-center justify-center mb-4">
                    <MapPin className="text-brand-600" size={24} />
                  </div>
                  <h2 className="text-2xl font-display font-black text-brand-950 mb-2">Your aspirations</h2>
                  <p className="text-brand-500">Tell us where you want to be.</p>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="label">Target Role</label>
                    <input value={form.target_role} onChange={(e) => setForm((f) => ({ ...f, target_role: e.target.value }))}
                      className="input" placeholder="e.g. Senior Data Engineer" />
                  </div>
                  <div>
                    <label className="label">Target Industry</label>
                    <select value={form.target_domain} onChange={(e) => setForm((f) => ({ ...f, target_domain: e.target.value }))}
                      className="input">
                      <option value="">Select domain</option>
                      {DOMAINS.map((d) => <option key={d}>{d}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label">Preferred Location</label>
                    <input value={form.location} onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                      className="input" placeholder="e.g. Chennai, Bangalore or Remote" />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex gap-3 mt-8">
            {step > 0 && (
              <button onClick={back} className="btn-secondary flex-1 justify-center">Back</button>
            )}
            {step < STEPS.length - 1 ? (
              <button onClick={next} disabled={!form[['goal','experience','skills','target_role'][step]] || (step === 2 && form.skills.length === 0)}
                className="btn-primary flex-1 justify-center">
                Continue <ChevronRight size={18} />
              </button>
            ) : (
              <button onClick={finish} disabled={saving} className="btn-accent flex-1 justify-center py-3 text-base">
                {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Launch My CareerOS 🚀'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
