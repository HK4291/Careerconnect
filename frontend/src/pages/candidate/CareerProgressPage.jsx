import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Award, TrendingUp, CheckCircle, Lock, Zap, Target, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { RadialBarChart, RadialBar, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts'
import api from '../../utils/api'

const MILESTONES = [
  { id: 1, label: 'Profile Created', points: 10, icon: '✅' },
  { id: 2, label: 'Onboarding Completed', points: 20, icon: '🎯' },
  { id: 3, label: 'First Free Call', points: 30, icon: '📞' },
  { id: 4, label: '5 Jobs Applied', points: 25, icon: '💼' },
  { id: 5, label: 'Resume Uploaded', points: 15, icon: '📄' },
  { id: 6, label: '3 Calls Completed', points: 50, icon: '🏆' },
  { id: 7, label: 'Interview Cleared', points: 100, icon: '🌟' },
]

export default function CareerProgressPage() {
  const { data } = useQuery({
    queryKey: ['career-progress'],
    queryFn: () => api.get('/candidate/progress').then((r) => r.data),
  })

  const progress = data?.data || {}
  const score = progress.readiness_score || 0
  const history = progress.score_history || []
  const completedMilestones = progress.completed_milestones || []
  const badges = progress.badges || []

  const radialData = [{ name: 'score', value: score, fill: '#4f46e5' }]

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-display font-black text-brand-950">Career Progress</h1>
        <p className="text-brand-500 mt-1">Track your journey and unlock achievements along the way.</p>
      </div>

      {/* Hero score */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-brand-800 to-brand-950 rounded-3xl p-6 text-white">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="relative w-40 h-40 flex-shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart innerRadius="65%" outerRadius="90%" data={radialData} startAngle={90} endAngle={-270} barSize={10}>
                <RadialBar dataKey="value" background={{ fill: 'rgba(255,255,255,0.1)' }} cornerRadius={10} />
              </RadialBarChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-display font-black">{score}</span>
              <span className="text-brand-300 text-xs">/ 100</span>
            </div>
          </div>
          <div className="flex-1 text-center sm:text-left">
            <div className="flex items-center gap-2 justify-center sm:justify-start mb-2">
              <Zap size={18} className="text-yellow-300" />
              <span className="font-semibold text-brand-200 uppercase text-sm tracking-wide">Career Readiness Score</span>
            </div>
            <h2 className="text-3xl font-display font-black mb-2">
              {score >= 80 ? 'Job Ready! 🚀' : score >= 60 ? 'Strong Progress 💪' : score >= 40 ? 'Getting There 📈' : 'Just Starting 🌱'}
            </h2>
            <p className="text-brand-300 text-sm mb-4">
              {score < 80
                ? `You need ${80 - score} more points to reach Job Ready status. Book a consultant call to boost your score.`
                : 'Your profile is ready. Start applying to your dream jobs!'}
            </p>
            {score < 80 && (
              <Link to="/candidate/consultants" className="inline-flex items-center gap-2 bg-accent-500 text-white font-semibold text-sm px-4 py-2 rounded-xl hover:bg-accent-600 transition-colors">
                <Phone size={15} /> Boost Score with a Call
              </Link>
            )}
          </div>
        </div>
      </motion.div>

      {/* Score history chart */}
      {history.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card-lg">
          <h3 className="section-title mb-4">Score History</h3>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={history}>
              <defs>
                <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e0e7ff', fontSize: 12 }} />
              <Area type="monotone" dataKey="score" stroke="#4f46e5" strokeWidth={2} fill="url(#scoreGrad)" dot={{ fill: '#4f46e5', r: 4 }} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>
      )}

      <div className="grid sm:grid-cols-2 gap-6">
        {/* Milestones */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card-lg">
          <h3 className="section-title mb-4">Milestones</h3>
          <div className="space-y-3">
            {MILESTONES.map((m) => {
              const done = completedMilestones.includes(m.id)
              return (
                <div key={m.id} className={`flex items-center gap-3 p-3 rounded-xl transition-all ${done ? 'bg-brand-50' : 'opacity-50'}`}>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0 ${
                    done ? 'bg-brand-100' : 'bg-gray-100'
                  }`}>
                    {done ? m.icon : <Lock size={16} className="text-gray-400" />}
                  </div>
                  <div className="flex-1">
                    <div className={`font-medium text-sm ${done ? 'text-brand-900' : 'text-brand-400'}`}>{m.label}</div>
                    <div className="text-xs text-brand-400">+{m.points} points</div>
                  </div>
                  {done && <CheckCircle size={16} className="text-brand-500 flex-shrink-0" />}
                </div>
              )
            })}
          </div>
        </motion.div>

        {/* Badges */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card-lg">
          <h3 className="section-title mb-4">Badges Earned</h3>
          {badges.length === 0 ? (
            <div className="text-center py-10">
              <Award size={40} className="mx-auto text-brand-200 mb-3" />
              <p className="text-brand-400 text-sm">Complete milestones to earn badges</p>
              <Link to="/candidate/consultants" className="btn-primary mt-4 inline-flex">Book Your First Call</Link>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-3">
              {badges.map((b) => (
                <div key={b.badge_id} className="text-center p-3 bg-brand-50 rounded-2xl">
                  <div className="text-3xl mb-1">{b.icon}</div>
                  <div className="text-xs font-semibold text-brand-700">{b.name}</div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}
