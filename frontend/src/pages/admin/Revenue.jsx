import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { DollarSign, TrendingUp, Users, Phone, Download } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, Legend,
} from 'recharts'
import api from '../../utils/api'

const MONTH_NAMES = ['','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

export default function AdminRevenue() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-revenue-full'],
    queryFn: () => api.get('/admin/revenue').then(r => r.data),
  })

  const rows   = data?.data || []
  const chart  = [...rows].reverse().slice(-10).map(r => ({
    name:     `${MONTH_NAMES[r.mo]} ${String(r.yr).slice(2)}`,
    GMV:      Number(r.gmv) || 0,
    Revenue:  Number(r.revenue) || 0,
    Payouts:  Number(r.consultant_payouts) || 0,
  }))

  const totals = rows.reduce((acc, r) => ({
    gmv:      acc.gmv      + (Number(r.gmv) || 0),
    revenue:  acc.revenue  + (Number(r.revenue) || 0),
    payouts:  acc.payouts  + (Number(r.consultant_payouts) || 0),
    sessions: acc.sessions + (r.paid_sessions || 0),
  }), { gmv: 0, revenue: 0, payouts: 0, sessions: 0 })

  const kpis = [
    { label: 'Total GMV',       value: `₹${totals.gmv.toLocaleString('en-IN')}`,     icon: TrendingUp,  color: 'brand' },
    { label: 'Platform Revenue',value: `₹${totals.revenue.toLocaleString('en-IN')}`, icon: DollarSign,  color: 'green' },
    { label: 'Consultant Payouts',value:`₹${totals.payouts.toLocaleString('en-IN')}`,icon: Users,       color: 'purple' },
    { label: 'Paid Sessions',   value: totals.sessions,                               icon: Phone,       color: 'orange' },
  ]

  if (isLoading) return (
    <div className="space-y-4">
      <div className="h-8 bg-brand-100 rounded w-40 animate-pulse" />
      <div className="grid grid-cols-4 gap-4">{Array.from({length:4}).map((_,i)=><div key={i} className="card animate-pulse h-28"/>)}</div>
    </div>
  )

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-black text-brand-950">Revenue</h1>
          <p className="text-brand-500 mt-1">Platform financial performance overview.</p>
        </div>
        <button className="btn-secondary gap-2 text-sm"><Download size={15} /> Export</button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(({ label, value, icon: Icon, color }, i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }} className="card">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${
              { brand: 'bg-brand-100', green: 'bg-green-100', purple: 'bg-purple-100', orange: 'bg-orange-100' }[color]
            }`}>
              <Icon size={18} className={
                { brand: 'text-brand-600', green: 'text-green-600', purple: 'text-purple-600', orange: 'text-orange-500' }[color]
              } />
            </div>
            <div className="font-display font-black text-2xl text-brand-950">{value}</div>
            <div className="text-brand-500 text-sm">{label}</div>
          </motion.div>
        ))}
      </div>

      {/* Chart */}
      {chart.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card-lg">
          <h3 className="section-title mb-5">Monthly Revenue Breakdown</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={chart} barSize={20} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e0e7ff" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false}
                tickFormatter={v => `₹${v >= 1000 ? Math.round(v / 1000) + 'k' : v}`} />
              <Tooltip
                contentStyle={{ borderRadius: '12px', border: '1px solid #e0e7ff', fontSize: 12 }}
                formatter={v => `₹${Number(v).toLocaleString('en-IN')}`}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="GMV"     fill="#c7d2fe" radius={[4,4,0,0]} />
              <Bar dataKey="Revenue" fill="#4f46e5" radius={[4,4,0,0]} />
              <Bar dataKey="Payouts" fill="#f97316" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      )}

      {/* Table */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="card-lg">
        <h3 className="section-title mb-4">Monthly Detail</h3>
        {rows.length === 0 ? (
          <div className="text-center py-12 text-brand-400">
            <DollarSign size={36} className="mx-auto mb-3 opacity-40" />
            <p>No revenue data yet. Revenue will appear once sessions are paid.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-brand-400 border-b border-brand-100">
                  {['Period','Paid Sessions','GMV','Revenue (20%)','Payouts (80%)'].map(h => (
                    <th key={h} className="pb-3 font-semibold pr-6 last:pr-0">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-50">
                {rows.map(r => (
                  <tr key={`${r.yr}-${r.mo}`} className="hover:bg-brand-50 transition-colors">
                    <td className="py-3 font-medium text-brand-900 pr-6">{MONTH_NAMES[r.mo]} {r.yr}</td>
                    <td className="py-3 text-brand-600 pr-6">{r.paid_sessions}</td>
                    <td className="py-3 font-semibold text-brand-950 pr-6">₹{Number(r.gmv).toLocaleString('en-IN')}</td>
                    <td className="py-3 font-semibold text-green-700 pr-6">₹{Number(r.revenue).toLocaleString('en-IN')}</td>
                    <td className="py-3 font-semibold text-orange-600">₹{Number(r.consultant_payouts).toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t-2 border-brand-200 font-black">
                <tr>
                  <td className="pt-3 text-brand-950">Totals</td>
                  <td className="pt-3 text-brand-700">{totals.sessions}</td>
                  <td className="pt-3 text-brand-950">₹{totals.gmv.toLocaleString('en-IN')}</td>
                  <td className="pt-3 text-green-700">₹{totals.revenue.toLocaleString('en-IN')}</td>
                  <td className="pt-3 text-orange-600">₹{totals.payouts.toLocaleString('en-IN')}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </motion.div>
    </div>
  )
}
