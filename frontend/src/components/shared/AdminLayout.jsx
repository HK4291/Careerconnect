import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Users, BarChart2, LogOut } from 'lucide-react'
import useAuthStore from '../../store/authStore'

const NAV = [
  { to: '/admin',              icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/admin/consultants',  icon: Users,           label: 'Consultants' },
  { to: '/admin/revenue',      icon: BarChart2,       label: 'Revenue' },
]

export default function AdminLayout() {
  const { logout } = useAuthStore()
  const navigate = useNavigate()
  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <aside className="w-56 bg-brand-950 flex flex-col flex-shrink-0">
        <div className="px-5 py-6 border-b border-white/10">
          <div className="font-display font-black text-white">HRConnect Pro</div>
          <div className="text-xs text-brand-300 mt-0.5">Admin Console</div>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV.map(({ to, icon: Icon, label, end }) => (
            <NavLink key={to} to={to} end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive ? 'bg-brand-600 text-white' : 'text-brand-300 hover:bg-white/10 hover:text-white'}`
              }>
              <Icon size={16} />{label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-white/10">
          <button onClick={() => { logout(); navigate('/login') }}
            className="flex items-center gap-2 text-brand-400 hover:text-white text-sm transition-colors">
            <LogOut size={15} /> Logout
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto p-6"><Outlet /></main>
    </div>
  )
}
