import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { DollarSign, TrendingUp, Phone, Star, Download } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, Cell,
} from 'recharts'
import api from '../../utils/api'

const MONTH_NAMES = ['','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

export default function ConsultantEarnings() {
  const { data, isLoading } = useQuery({
    queryKey: ['consultant-earnings'],
    queryFn: () => api.get('/consultants/me/earnings').then(r => r.data),
  })

  const monthly = (data?.data || []).slice(0, 12).reverse()
  const chartData = monthly.map(m => ({
    name: `${MONTH_NAMES[m.mo]} ${String(m.yr).slice(2)}`,
    amount: Number(m.amount) || 0,
    sessions: m.sessions,
  }))

  const totalEarned   = monthly.reduce((s, m) => s + (Number(m.amount) || 0), 0)
  const totalSessions = monthly.reduce((s, m) => s + (m.sessions || 0), 0)
  const thisMonth     = monthly[monthly.length - 1]?.amount || 0

  const stats = [
    { label: 'Total Earned',   value: `₹${Number(totalEarned).toLocaleString('en-IN')}`,   icon: DollarSign, color: 'green' },
    { label: 'This Month',     value: `₹${Number(thisMonth).toLocaleString('en-IN')}`,      icon: TrendingUp, color: 'brand' },
    { label: 'Total Sessions', value: totalSessions,                                         icon: Phone,      color: 'orange' },
    { label: 'Avg per Session',value: totalSessions > 0 ? `₹${Math.round(totalEarned / totalSessions)}` : '—', icon: Star, color: 'purple' },
  ]

  if (isLoading) return (
    <div className="space-y-4">
      {Array.from({ length: 3 }).map((_, i) => <div key={i} className="card animate-pulse h-28" />)}
    </div>
  )

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-black text-brand-950">Earnings</h1>
          <p className="text-brand-500 mt-1">Your income summary from HRConnect Pro sessions.</p>
        </div>
        <button className="btn-secondary gap-2 text-sm">
          <Download size={15} /> Export CSV
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color }, i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }} className="card">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${
              { green: 'bg-green-100', brand: 'bg-brand-100', orange: 'bg-orange-100', purple: 'bg-purple-100' }[color]
            }`}>
              <Icon size={18} className={
                { green: 'text-green-600', brand: 'text-brand-600', orange: 'text-orange-500', purple: 'text-purple-600' }[color]
              } />
            </div>
            <div className="font-display font-black text-2xl text-brand-950">{value}</div>
            <div className="text-brand-500 text-sm">{label}</div>
          </motion.div>
        ))}
      </div>

      {/* Chart */}
      {chartData.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card-lg">
          <h3 className="section-title mb-5">Monthly Earnings</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={chartData} barSize={32}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e0e7ff" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false}
                tickFormatter={v => `₹${v >= 1000 ? Math.round(v / 1000) + 'k' : v}`} />
              <Tooltip
                formatter={(val) => [`₹${Number(val).toLocaleString('en-IN')}`, 'Earnings']}
                contentStyle={{ borderRadius: '12px', border: '1px solid #e0e7ff', fontSize: 13 }}
              />
              <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
                {chartData.map((_, i) => (
                  <Cell key={i} fill={i === chartData.length - 1 ? '#4f46e5' : '#c7d2fe'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      )}

      {/* Monthly table */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="card-lg">
        <h3 className="section-title mb-4">Monthly Breakdown</h3>
        {monthly.length === 0 ? (
          <div className="text-center py-12 text-brand-400">
            <DollarSign size={36} className="mx-auto mb-3 opacity-40" />
            <p>No earnings yet. Complete sessions to see your income here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-brand-400 border-b border-brand-50">
                  <th className="pb-3 font-semibold">Period</th>
                  <th className="pb-3 font-semibold text-right">Sessions</th>
                  <th className="pb-3 font-semibold text-right">Earned</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-50">
                {[...monthly].reverse().map((m) => (
                  <tr key={`${m.yr}-${m.mo}`} className="hover:bg-brand-50 transition-colors">
                    <td className="py-3 font-medium text-brand-900">
                      {MONTH_NAMES[m.mo]} {m.yr}
                    </td>
                    <td className="py-3 text-right text-brand-600">{m.sessions}</td>
                    <td className="py-3 text-right font-semibold text-brand-950">
                      ₹{Number(m.amount).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t-2 border-brand-200">
                <tr>
                  <td className="pt-3 font-bold text-brand-950">Total</td>
                  <td className="pt-3 text-right font-bold text-brand-700">{totalSessions}</td>
                  <td className="pt-3 text-right font-black text-brand-950">
                    ₹{Number(totalEarned).toLocaleString('en-IN')}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </motion.div>

      {/* Payout note */}
      <div className="p-4 bg-green-50 rounded-2xl border border-green-100 text-sm text-green-700">
        <strong>💰 Payout Policy:</strong> Earnings are transferred to your registered bank account on the 5th of every month.
        Platform fee: 20% of each session. You receive 80%.
      </div>
    </div>
  )
}
