import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Clock, Save, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../utils/api'

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const TIME_OPTIONS = [
  '06:00','06:30','07:00','07:30','08:00','08:30','09:00','09:30',
  '10:00','10:30','11:00','11:30','12:00','12:30','13:00','13:30',
  '14:00','14:30','15:00','15:30','16:00','16:30','17:00','17:30',
  '18:00','18:30','19:00','19:30','20:00','20:30','21:00','21:30',
]

const DEFAULT_SLOTS = DAYS.map((_, i) => ({
  day_of_week: i,
  enabled: i >= 1 && i <= 5,
  start_time: '09:00',
  end_time: '18:00',
}))

export default function ConsultantAvailability() {
  const qc = useQueryClient()
  const [slots, setSlots] = useState(DEFAULT_SLOTS)

  const { isLoading } = useQuery({
    queryKey: ['consultant-availability'],
    queryFn: () => api.get('/consultants/me/availability').then(r => r.data),
    onSuccess: (data) => {
      if (data?.data?.length > 0) {
        const updated = DEFAULT_SLOTS.map(def => {
          const saved = data.data.find(s => s.day_of_week === def.day_of_week)
          return saved ? { ...def, enabled: true, start_time: saved.start_time, end_time: saved.end_time } : def
        })
        setSlots(updated)
      }
    },
  })

  const saveMutation = useMutation({
    mutationFn: () => api.post('/consultants/me/availability', {
      slots: slots.filter(s => s.enabled).map(({ day_of_week, start_time, end_time }) => ({ day_of_week, start_time, end_time })),
    }),
    onSuccess: () => {
      toast.success('Availability saved!')
      qc.invalidateQueries(['consultant-availability'])
    },
    onError: () => toast.error('Failed to save availability'),
  })

  const toggle = (i) => setSlots(prev => prev.map((s, idx) => idx === i ? { ...s, enabled: !s.enabled } : s))
  const update = (i, field, value) => setSlots(prev => prev.map((s, idx) => idx === i ? { ...s, [field]: value } : s))

  const enabledCount = slots.filter(s => s.enabled).length

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h1 className="text-2xl font-display font-black text-brand-950">Availability</h1>
        <p className="text-brand-500 mt-1">Set your weekly schedule. Candidates can only book during these hours.</p>
      </div>

      {/* Summary pill */}
      <div className="flex items-center gap-3 p-4 bg-brand-50 rounded-2xl border border-brand-100">
        <Clock size={18} className="text-brand-600 flex-shrink-0" />
        <span className="text-sm text-brand-700">
          You're available <strong>{enabledCount}</strong> day{enabledCount !== 1 ? 's' : ''} per week.
          {enabledCount === 0 && <span className="text-red-500 ml-1">Candidates cannot book you.</span>}
        </span>
      </div>

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 7 }).map((_, i) => <div key={i} className="card animate-pulse h-16" />)}</div>
      ) : (
        <motion.div className="space-y-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          {slots.map((slot, i) => (
            <motion.div
              key={slot.day_of_week}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
              className={`flex items-center gap-4 p-4 rounded-2xl border-2 transition-all ${
                slot.enabled ? 'border-brand-200 bg-white' : 'border-brand-50 bg-gray-50'
              }`}
            >
              {/* Toggle */}
              <button
                onClick={() => toggle(i)}
                className={`w-12 h-6 rounded-full relative transition-all flex-shrink-0 ${
                  slot.enabled ? 'bg-brand-600' : 'bg-gray-200'
                }`}
              >
                <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${
                  slot.enabled ? 'left-6' : 'left-0.5'
                }`} />
              </button>

              {/* Day label */}
              <span className={`w-24 font-semibold text-sm flex-shrink-0 ${slot.enabled ? 'text-brand-900' : 'text-brand-300'}`}>
                {DAYS[slot.day_of_week]}
              </span>

              {/* Time selectors */}
              {slot.enabled ? (
                <div className="flex items-center gap-2 flex-1">
                  <select
                    value={slot.start_time}
                    onChange={e => update(i, 'start_time', e.target.value)}
                    className="input py-1.5 text-sm flex-1"
                  >
                    {TIME_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                  <span className="text-brand-400 text-sm flex-shrink-0">to</span>
                  <select
                    value={slot.end_time}
                    onChange={e => update(i, 'end_time', e.target.value)}
                    className="input py-1.5 text-sm flex-1"
                  >
                    {TIME_OPTIONS.filter(t => t > slot.start_time).map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              ) : (
                <span className="text-brand-300 text-sm italic">Unavailable</span>
              )}

              {slot.enabled && (
                <CheckCircle size={16} className="text-brand-400 flex-shrink-0" />
              )}
            </motion.div>
          ))}
        </motion.div>
      )}

      <button
        onClick={() => saveMutation.mutate()}
        disabled={saveMutation.isPending}
        className="btn-primary gap-2 w-full justify-center py-3"
      >
        {saveMutation.isPending
          ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving…</>
          : <><Save size={16} /> Save Availability</>
        }
      </button>
    </div>
  )
}
