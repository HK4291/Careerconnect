import { useEffect, useRef, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Mic, MicOff, Video, VideoOff, Phone, MessageSquare, Clock, AlertCircle } from 'lucide-react'
import DailyIframe from '@daily-co/daily-js'
import toast from 'react-hot-toast'
import api from '../../utils/api'

export default function CallPage() {
  const { sessionId } = useParams()
  const navigate = useNavigate()
  const containerRef = useRef(null)
  const callRef = useRef(null)
  const [callState, setCallState] = useState('loading') // loading | joined | left | error
  const [muted, setMuted] = useState(false)
  const [camOff, setCamOff] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [participants, setParticipants] = useState(0)
  const timerRef = useRef(null)

  const { data: session } = useQuery({
    queryKey: ['session', sessionId],
    queryFn: () => api.get(`/sessions/${sessionId}`).then((r) => r.data),
  })

  const s = session?.data

  useEffect(() => {
    if (!s?.daily_room_url) return
    let call

    const init = async () => {
      try {
        call = DailyIframe.createFrame(containerRef.current, {
          iframeStyle: { width: '100%', height: '100%', border: 'none', borderRadius: '1rem' },
          showLeaveButton: false,
          showFullscreenButton: true,
        })
        callRef.current = call

        call.on('joined-meeting', () => {
          setCallState('joined')
          timerRef.current = setInterval(() => setElapsed((e) => e + 1), 1000)
        })
        call.on('left-meeting', () => {
          setCallState('left')
          clearInterval(timerRef.current)
          navigate(`/candidate/call/${sessionId}/summary`)
        })
        call.on('error', () => setCallState('error'))
        call.on('participant-joined', () => setParticipants((p) => p + 1))
        call.on('participant-left', () => setParticipants((p) => Math.max(0, p - 1)))

        await call.join({ url: s.daily_room_url, token: s.daily_token })
      } catch (err) {
        console.error(err)
        setCallState('error')
        toast.error('Could not connect to call. Please retry.')
      }
    }

    init()
    return () => {
      clearInterval(timerRef.current)
      if (call) call.destroy()
    }
  }, [s?.daily_room_url])

  const toggleMic = () => {
    callRef.current?.setLocalAudio(muted)
    setMuted(!muted)
  }
  const toggleCam = () => {
    callRef.current?.setLocalVideo(camOff)
    setCamOff(!camOff)
  }
  const leaveCall = () => callRef.current?.leave()

  const fmt = (secs) => `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`

  return (
    <div className="fixed inset-0 bg-gray-950 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3 bg-gray-900/80 backdrop-blur-sm border-b border-gray-700/50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center">
            <span className="text-sm font-display font-black text-white">H</span>
          </div>
          <div>
            <div className="font-display font-bold text-white text-sm">
              Session with {s?.consultant_name || 'Consultant'}
            </div>
            <div className="text-xs text-gray-400">{s?.call_type === 'video' ? 'Video Call' : 'Audio Call'}</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {callState === 'joined' && (
            <div className="flex items-center gap-2 bg-red-500/20 border border-red-500/30 rounded-lg px-3 py-1.5">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-white text-sm font-mono">{fmt(elapsed)}</span>
            </div>
          )}
          <div className="text-xs text-gray-500">{participants + 1} participant{participants !== 0 ? 's' : ''}</div>
        </div>
      </div>

      {/* Call iframe */}
      <div className="flex-1 relative">
        {callState === 'loading' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
            <div className="w-14 h-14 border-4 border-brand-400/30 border-t-brand-400 rounded-full animate-spin" />
            <p className="text-gray-300 font-medium">Connecting to call…</p>
            <p className="text-gray-500 text-sm">Checking your camera & microphone</p>
          </div>
        )}
        {callState === 'error' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
            <AlertCircle size={48} className="text-red-400" />
            <p className="text-white font-bold text-xl">Connection Failed</p>
            <p className="text-gray-400 text-sm">Please check your internet and try again.</p>
            <button onClick={() => navigate(-1)} className="btn-secondary">Go Back</button>
          </div>
        )}
        <div ref={containerRef} className={`w-full h-full ${callState === 'loading' ? 'opacity-0' : 'opacity-100'} transition-opacity duration-500`} />
      </div>

      {/* Controls */}
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="flex items-center justify-center gap-4 px-5 py-5 bg-gray-900/90 backdrop-blur-sm border-t border-gray-700/50"
      >
        <button onClick={toggleMic}
          className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
            muted ? 'bg-red-500 text-white' : 'bg-gray-700 text-white hover:bg-gray-600'
          }`}>
          {muted ? <MicOff size={20} /> : <Mic size={20} />}
        </button>

        {s?.call_type === 'video' && (
          <button onClick={toggleCam}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
              camOff ? 'bg-red-500 text-white' : 'bg-gray-700 text-white hover:bg-gray-600'
            }`}>
            {camOff ? <VideoOff size={20} /> : <Video size={20} />}
          </button>
        )}

        <button onClick={leaveCall}
          className="w-14 h-14 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center transition-all shadow-lg">
          <Phone size={22} className="rotate-[135deg]" />
        </button>

        <button className="w-12 h-12 rounded-full bg-gray-700 text-white hover:bg-gray-600 flex items-center justify-center transition-all">
          <MessageSquare size={20} />
        </button>
      </motion.div>

      {/* Duration warning */}
      {s?.duration_minutes && elapsed > 0 && elapsed >= (s.duration_minutes - 5) * 60 && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 bg-yellow-500 text-black text-sm font-semibold px-4 py-2 rounded-xl shadow-lg">
          ⏰ 5 minutes remaining
        </div>
      )}
    </div>
  )
}
