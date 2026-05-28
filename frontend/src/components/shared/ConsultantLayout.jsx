import { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { LayoutDashboard, User, Calendar, DollarSign, Phone, LogOut, Menu, Bell } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import useAuthStore from '../../store/authStore'

const NAV = [
  { to: '/consultant',              icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/consultant/calls',        icon: Phone,           label: 'My Sessions' },
  { to: '/consultant/availability', icon: Calendar,        label: 'Availability' },
  { to: '/consultant/earnings',     icon: DollarSign,      label: 'Earnings' },
  { to: '/consultant/profile',      icon: User,            label: 'Profile' },
]

export default function ConsultantLayout() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const doLogout = () => { logout(); navigate('/login') }

  const Sidebar = () => (
    <div className="flex flex-col h-full">
      <div className="px-5 py-6 border-b border-brand-100">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center">
            <span className="text-base font-display font-black text-white">H</span>
          </div>
          <div>
            <div className="font-display font-black text-brand-950 text-sm">HRConnect Pro</div>
            <div className="text-xs text-brand-400">Consultant Portal</div>
          </div>
        </div>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV.map(({ to, icon: Icon, label, end }) => (
          <NavLink key={to} to={to} end={end} onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive ? 'bg-brand-600 text-white' : 'text-brand-600 hover:bg-brand-50'}`
            }>
            <Icon size={18} />{label}
          </NavLink>
        ))}
      </nav>
      <div className="px-3 pb-4 border-t border-brand-100 pt-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-brand-100 flex items-center justify-center font-bold text-brand-600 text-sm flex-shrink-0">
            {user?.first_name?.[0]}{user?.last_name?.[0]}
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-sm truncate">{user?.first_name} {user?.last_name}</div>
            <div className="text-xs text-brand-400">Consultant</div>
          </div>
          <button onClick={doLogout} className="text-brand-400 hover:text-red-500 p-1"><LogOut size={16} /></button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <aside className="hidden lg:block w-64 bg-white border-r border-brand-100 flex-shrink-0"><Sidebar /></aside>
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 z-40 lg:hidden" onClick={() => setMobileOpen(false)} />
            <motion.aside initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              className="fixed left-0 top-0 bottom-0 w-64 bg-white z-50 lg:hidden"><Sidebar /></motion.aside>
          </>
        )}
      </AnimatePresence>
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-brand-100 px-4 lg:px-6 py-3 flex items-center gap-4">
          <button onClick={() => setMobileOpen(true)} className="lg:hidden text-brand-400"><Menu size={22} /></button>
          <div className="flex-1" />
          <button className="text-brand-400 hover:text-brand-600"><Bell size={20} /></button>
        </header>
        <main className="flex-1 overflow-y-auto p-4 lg:p-6"><Outlet /></main>
      </div>
    </div>
  )
}
