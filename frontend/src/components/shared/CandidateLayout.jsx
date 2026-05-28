import { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Search, Users, TrendingUp, User, Bell,
  LogOut, Menu, X, ChevronRight, Zap
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import useAuthStore from '../../store/authStore'

const NAV = [
  { to: '/candidate', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/candidate/jobs', icon: Search, label: 'Find Jobs' },
  { to: '/candidate/consultants', icon: Users, label: 'Consultants' },
  { to: '/candidate/progress', icon: TrendingUp, label: 'Career Progress' },
  { to: '/candidate/profile', icon: User, label: 'My Profile' },
]

export default function CandidateLayout() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const doLogout = () => { logout(); navigate('/login') }

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="px-5 py-6 border-b border-brand-100">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center flex-shrink-0">
            <span className="text-base font-display font-black text-white">H</span>
          </div>
          <div>
            <div className="font-display font-black text-brand-950 text-sm leading-none">HRConnect Pro</div>
            <div className="text-xs text-brand-400 mt-0.5">CareerOS</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV.map(({ to, icon: Icon, label, end }) => (
          <NavLink key={to} to={to} end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                isActive
                  ? 'bg-brand-600 text-white shadow-card'
                  : 'text-brand-600 hover:bg-brand-50 hover:text-brand-700'
              }`
            }
            onClick={() => setMobileOpen(false)}
          >
            <Icon size={18} />
            <span className="flex-1">{label}</span>
            <ChevronRight size={14} className="opacity-0 group-hover:opacity-50 transition-opacity" />
          </NavLink>
        ))}
      </nav>

      {/* Career readiness teaser */}
      <div className="px-3 pb-4">
        <div className="bg-gradient-to-br from-brand-600 to-brand-800 rounded-2xl p-4 text-white">
          <div className="flex items-center gap-2 mb-2">
            <Zap size={14} />
            <span className="text-xs font-semibold">Career Readiness</span>
          </div>
          <div className="text-2xl font-display font-black mb-1">72%</div>
          <div className="progress-bar bg-white/20">
            <div className="h-full rounded-full bg-white/80" style={{ width: '72%' }} />
          </div>
          <p className="text-xs text-brand-200 mt-2">Book a consultant call to boost by 15%</p>
        </div>
      </div>

      {/* User footer */}
      <div className="px-3 pb-4 border-t border-brand-100 pt-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-brand-100 flex items-center justify-center flex-shrink-0">
            <span className="font-display font-bold text-brand-600 text-sm">
              {user?.first_name?.[0]}{user?.last_name?.[0]}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-brand-900 text-sm truncate">{user?.first_name} {user?.last_name}</div>
            <div className="text-xs text-brand-400 truncate">{user?.email}</div>
          </div>
          <button onClick={doLogout} className="text-brand-400 hover:text-red-500 transition-colors p-1">
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-64 bg-white border-r border-brand-100 flex-shrink-0">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 z-40 lg:hidden" onClick={() => setMobileOpen(false)} />
            <motion.aside initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="fixed left-0 top-0 bottom-0 w-64 bg-white z-50 lg:hidden">
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="bg-white border-b border-brand-100 px-4 lg:px-6 py-3 flex items-center gap-4 flex-shrink-0">
          <button onClick={() => setMobileOpen(true)} className="lg:hidden text-brand-400 hover:text-brand-600">
            <Menu size={22} />
          </button>
          <div className="flex-1" />
          <button className="relative text-brand-400 hover:text-brand-600 transition-colors">
            <Bell size={20} />
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-accent-500 text-white text-[9px] font-bold flex items-center justify-center">3</span>
          </button>
          <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center">
            <span className="font-display font-bold text-brand-600 text-xs">
              {user?.first_name?.[0]}{user?.last_name?.[0]}
            </span>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
