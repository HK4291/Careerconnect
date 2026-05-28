import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Users, DollarSign, Phone, UserCheck, TrendingUp, Star } from 'lucide-react'
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts'
import api from '../../utils/api'

const MONTH_NAMES = ['','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => api.get('/admin/dashboard').then(r => r.data),
  })

  const { data: revenue } = useQuery({
    queryKey: ['admin-revenue'],
    queryFn: () => api.get('/admin/revenue').then(r => r.data),
  })

  const d = data || {}
  const revenueChart = [...(revenue?.data || [])].reverse().slice(-8).map(r => ({
    name: `${MONTH_NAMES[r.mo]} ${String(r.yr).slice(2)}`,
    revenue: Number(r.revenue) || 0,
    gmv: Number(r.gmv) || 0,
  }))

  const kpis = [
    { label: 'Total Users',      value: d.users?.total || 0,            icon: Users,     color: 'brand',  sub: `+${d.users?.new_this_week || 0} this week` },
    { label: 'Total Revenue',    value: `₹${Number(d.revenue?.total_revenue || 0).toLocaleString('en-IN')}`, icon: DollarSign, color: 'green', sub: `₹${Number(d.revenue?.this_month || 0).toLocaleString('en-IN')} this month` },
    { label: 'Total Sessions',   value: d.sessions?.total || 0,         icon: Phone,     color: 'orange', sub: `${d.sessions?.completed || 0} completed` },
    { label: 'Consultants',      value: d.users?.consultants || 0,      icon: UserCheck, color: 'purple', sub: `${d.sessions?.free_calls || 0} free calls used` },
  ]

  if (isLoading) return (
    <div className="space-y-4">
      <div className="h-8 bg-brand-100 rounded w-48 animate-pulse" />
      <div className="grid grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => <div key={i} className="card animate-pulse h-28" />)}
      </div>
    </div>
  )

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="text-2xl font-display font-black text-brand-950">Admin Dashboard</h1>
        <p className="text-brand-500 mt-1">Platform overview and key metrics.</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(({ label, value, icon: Icon, color, sub }, i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }} className="card">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${
              { brand: 'bg-brand-100', green: 'bg-green-100', orange: 'bg-orange-100', purple: 'bg-purple-100' }[color]
            }`}>
              <Icon size={18} className={
                { brand: 'text-brand-600', green: 'text-green-600', orange: 'text-orange-500', purple: 'text-purple-600' }[color]
              } />
            </div>
            <div className="font-display font-black text-2xl text-brand-950">{value}</div>
            <div className="text-brand-500 text-sm">{label}</div>
            <div className="text-xs text-brand-400 mt-1">{sub}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Revenue chart */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="card-lg lg:col-span-2">
          <h3 className="section-title mb-5">Revenue Trend</h3>
          {revenueChart.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={revenueChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e0e7ff" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false}
                  tickFormatter={v => `₹${Math.round(v / 1000)}k`} />
                <Tooltip
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e0e7ff', fontSize: 12 }}
                  formatter={(v, n) => [`₹${Number(v).toLocaleString('en-IN')}`, n === 'revenue' ? 'Platform Revenue' : 'GMV']}
                />
                <Line type="monotone" dataKey="gmv" stroke="#c7d2fe" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="revenue" stroke="#4f46e5" strokeWidth={2.5} dot={{ fill: '#4f46e5', r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-48 text-brand-300 text-sm">
              No revenue data yet
            </div>
          )}
          <div className="flex gap-4 mt-3 text-xs text-brand-400">
            <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-brand-400 inline-block" /> Platform Revenue</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-brand-200 inline-block" /> GMV</span>
          </div>
        </motion.div>

        {/* Top consultants */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="card-lg">
          <h3 className="section-title mb-4">Top Consultants</h3>
          <div className="space-y-3">
            {(d.top_consultants || []).map((c, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-600 font-bold text-xs flex-shrink-0">
                  {c.name?.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm text-brand-900 truncate">{c.name}</div>
                  <div className="text-xs text-brand-400">{c.total_sessions} sessions</div>
                </div>
                <div className="flex items-center gap-0.5 text-xs font-semibold text-brand-700">
                  <Star size={11} fill="#facc15" stroke="#facc15" />
                  {Number(c.rating || 0).toFixed(1)}
                </div>
              </div>
            ))}
            {(!d.top_consultants || d.top_consultants.length === 0) && (
              <p className="text-brand-400 text-sm text-center py-6">No data yet</p>
            )}
          </div>
        </motion.div>
      </div>

      {/* Session breakdown */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="card-lg">
        <h3 className="section-title mb-4">Session Breakdown</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Total',       value: d.sessions?.total || 0,      color: 'bg-brand-100 text-brand-700' },
            { label: 'Completed',   value: d.sessions?.completed || 0,  color: 'bg-green-100 text-green-700' },
            { label: 'Scheduled',   value: d.sessions?.scheduled || 0,  color: 'bg-blue-100 text-blue-700' },
            { label: 'Free Calls',  value: d.sessions?.free_calls || 0, color: 'bg-orange-100 text-orange-700' },
          ].map(({ label, value, color }) => (
            <div key={label} className={`p-4 rounded-2xl ${color}`}>
              <div className="font-display font-black text-3xl">{value}</div>
              <div className="text-sm font-medium mt-1">{label}</div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}
