import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Calendar, Clock, Phone, Video, Star, CheckCircle, Shield, ChevronLeft } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../utils/api'

const TIME_SLOTS = ['09:00 AM','09:30 AM','10:00 AM','10:30 AM','11:00 AM','02:00 PM','02:30 PM','03:00 PM','04:00 PM','05:00 PM','06:00 PM']
const CALL_TYPES = [
  { id: 'audio', label: 'Audio Call', icon: Phone, desc: 'Voice-only, works on slow networks' },
  { id: 'video', label: 'Video Call', icon: Video, desc: 'Face-to-face, more impactful' },
]
const DURATIONS = [
  { label: '30 min', value: 30 },
  { label: '60 min', value: 60 },
]

function getDaysInMonth() {
  const today = new Date()
  const days = []
  for (let i = 0; i < 14; i++) {
    const d = new Date(today)
    d.setDate(today.getDate() + i)
    days.push(d)
  }
  return days
}

export default function BookCallPage() {
  const { consultantId } = useParams()
  const navigate = useNavigate()
  const [selectedDate, setSelectedDate] = useState(null)
  const [selectedTime, setSelectedTime] = useState(null)
  const [callType, setCallType] = useState('video')
  const [duration, setDuration] = useState(30)
  const [topic, setTopic] = useState('')

  const days = getDaysInMonth()

  const { data: consultant } = useQuery({
    queryKey: ['consultant', consultantId],
    queryFn: () => api.get(`/consultants/${consultantId}`).then((r) => r.data),
  })

  const { data: callStatus } = useQuery({
    queryKey: ['call-status'],
    queryFn: () => api.get('/candidate/call-status').then((r) => r.data),
  })

  const c = consultant?.data
  const isFree = callStatus?.free_call_available
  const price = isFree ? 0 : (duration === 30 ? c?.rate_per_30_min : c?.rate_per_60_min) || 0

  const bookMutation = useMutation({
    mutationFn: (payload) => api.post('/sessions/book', payload),
    onSuccess: (res) => {
      if (isFree || price === 0) {
        toast.success('Session booked! Joining call…')
        navigate(`/candidate/call/${res.data.session_id}`)
      } else {
        // Trigger Razorpay
        initPayment(res.data)
      }
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Booking failed'),
  })

  const initPayment = (session) => {
    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: price * 100,
      currency: 'INR',
      name: 'HRConnect Pro',
      description: `${duration}-min ${callType} call with ${c?.first_name}`,
      order_id: session.razorpay_order_id,
      handler: async (response) => {
        try {
          await api.post('/payments/verify', { ...response, session_id: session.session_id })
          toast.success('Payment confirmed! Joining call…')
          navigate(`/candidate/call/${session.session_id}`)
        } catch {
          toast.error('Payment verification failed. Contact support.')
        }
      },
      prefill: { name: '', email: '' },
      theme: { color: '#4f46e5' },
    }
    const rzp = new window.Razorpay(options)
    rzp.open()
  }

  const handleBook = () => {
    if (!selectedDate || !selectedTime) return toast.error('Please select a date and time')
    if (!topic.trim()) return toast.error('Please describe what you want to discuss')
    bookMutation.mutate({
      consultant_id: consultantId,
      scheduled_date: selectedDate.toISOString().split('T')[0],
      scheduled_time: selectedTime,
      call_type: callType,
      duration_minutes: duration,
      topic,
    })
  }

  if (!c) return <div className="card animate-pulse h-64" />

  return (
    <div className="max-w-2xl">
      <button onClick={() => navigate(-1)} className="btn-ghost mb-4 -ml-2">
        <ChevronLeft size={18} /> Back
      </button>

      <h1 className="text-2xl font-display font-black text-brand-950 mb-6">Book a Session</h1>

      {/* Consultant card */}
      <div className="card mb-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center font-display font-bold text-white text-xl">
            {c.first_name?.[0]}{c.last_name?.[0]}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display font-bold text-brand-950">{c.first_name} {c.last_name}</h3>
              {c.is_verified && <CheckCircle size={16} className="text-brand-500" />}
            </div>
            <p className="text-brand-500 text-sm">{c.headline}</p>
            <div className="flex items-center gap-1 mt-1">
              <Star size={13} fill="#facc15" stroke="#facc15" />
              <span className="text-sm font-semibold text-brand-700">{c.rating?.toFixed(1)}</span>
              <span className="text-xs text-brand-400">({c.total_reviews} reviews)</span>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-5">
        {/* Free call banner */}
        {isFree && (
          <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
            className="bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3">
            <div className="text-2xl">🎁</div>
            <div>
              <p className="font-semibold text-green-800">This is your FREE first call!</p>
              <p className="text-sm text-green-600">No payment required. Book with confidence.</p>
            </div>
          </motion.div>
        )}

        {/* Call type */}
        <div>
          <label className="label">Call Type</label>
          <div className="grid grid-cols-2 gap-3">
            {CALL_TYPES.map(({ id, label, icon: Icon, desc }) => (
              <button key={id} onClick={() => setCallType(id)}
                className={`p-4 rounded-2xl border-2 text-left transition-all ${
                  callType === id ? 'border-brand-500 bg-brand-50' : 'border-brand-100 bg-white hover:border-brand-200'
                }`}>
                <Icon size={20} className={callType === id ? 'text-brand-600' : 'text-brand-400'} />
                <p className={`font-semibold text-sm mt-2 ${callType === id ? 'text-brand-700' : 'text-brand-600'}`}>{label}</p>
                <p className="text-xs text-brand-400 mt-0.5">{desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Duration */}
        <div>
          <label className="label">Duration</label>
          <div className="flex gap-3">
            {DURATIONS.map(({ label, value }) => (
              <button key={value} onClick={() => setDuration(value)}
                className={`flex-1 py-2.5 rounded-xl border-2 font-semibold text-sm transition-all ${
                  duration === value ? 'border-brand-500 bg-brand-600 text-white' : 'border-brand-100 bg-white text-brand-600 hover:border-brand-200'
                }`}>
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Date picker */}
        <div>
          <label className="label">Select Date</label>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {days.map((d) => (
              <button key={d.toISOString()} onClick={() => setSelectedDate(d)}
                className={`flex-shrink-0 w-14 py-3 rounded-xl border-2 flex flex-col items-center transition-all ${
                  selectedDate?.toDateString() === d.toDateString()
                    ? 'border-brand-500 bg-brand-600 text-white'
                    : 'border-brand-100 bg-white text-brand-600 hover:border-brand-300'
                }`}>
                <span className="text-xs font-medium">{d.toLocaleDateString('en', { weekday: 'short' })}</span>
                <span className="font-display font-bold text-lg leading-tight">{d.getDate()}</span>
                <span className="text-xs">{d.toLocaleDateString('en', { month: 'short' })}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Time picker */}
        {selectedDate && (
          <div>
            <label className="label">Select Time</label>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {TIME_SLOTS.map((t) => (
                <button key={t} onClick={() => setSelectedTime(t)}
                  className={`py-2 rounded-xl border-2 text-sm font-medium transition-all ${
                    selectedTime === t ? 'border-brand-500 bg-brand-600 text-white' : 'border-brand-100 bg-white text-brand-600 hover:border-brand-300'
                  }`}>
                  {t}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Topic */}
        <div>
          <label className="label">What do you want to discuss?</label>
          <textarea value={topic} onChange={(e) => setTopic(e.target.value)}
            className="input h-24 resize-none" rows={3}
            placeholder="e.g. I'm transitioning from Data Analyst to Data Engineer. Need guidance on upskilling path and interview prep." />
        </div>

        {/* Price summary */}
        <div className="bg-brand-50 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <p className="font-semibold text-brand-900">{duration}-min {callType} call</p>
            {selectedDate && selectedTime && (
              <p className="text-sm text-brand-500">{selectedDate.toDateString()} at {selectedTime}</p>
            )}
          </div>
          <div className="text-right">
            {isFree ? (
              <><div className="text-2xl font-display font-black text-green-600">FREE</div><div className="text-xs text-brand-400">Your first call</div></>
            ) : (
              <><div className="text-2xl font-display font-black text-brand-950">₹{price}</div><div className="text-xs text-brand-400">incl. taxes</div></>
            )}
          </div>
        </div>

        {/* Trust cues */}
        <div className="flex items-center gap-4 text-xs text-brand-500">
          <span className="flex items-center gap-1"><Shield size={12} className="text-green-500" />Secure payment</span>
          <span className="flex items-center gap-1"><CheckCircle size={12} className="text-brand-500" />Verified consultant</span>
          <span className="flex items-center gap-1">🔒 SSL encrypted</span>
        </div>

        <button onClick={handleBook} disabled={bookMutation.isPending}
          className="btn-accent w-full justify-center py-3.5 text-base">
          {bookMutation.isPending
            ? <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Booking…</span>
            : isFree ? '🎁 Book Free Call' : `Pay ₹${price} & Book`
          }
        </button>
      </div>
    </div>
  )
}
