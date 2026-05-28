import { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import useAuthStore from './store/authStore'

// Layouts
import CandidateLayout from './components/shared/CandidateLayout'
import ConsultantLayout from './components/shared/ConsultantLayout'
import AdminLayout from './components/shared/AdminLayout'

// Auth Pages
import SplashPage from './pages/SplashPage'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import OnboardingPage from './pages/auth/OnboardingPage'

// Candidate Pages
import CandidateDashboard from './pages/candidate/Dashboard'
import JobsPage from './pages/candidate/JobsPage'
import JobDetailPage from './pages/candidate/JobDetailPage'
import ConsultantsPage from './pages/candidate/ConsultantsPage'
import ConsultantProfilePage from './pages/candidate/ConsultantProfilePage'
import BookCallPage from './pages/candidate/BookCallPage'
import CallPage from './pages/candidate/CallPage'
import CallSummaryPage from './pages/candidate/CallSummaryPage'
import CareerProgressPage from './pages/candidate/CareerProgressPage'
import ProfilePage from './pages/candidate/ProfilePage'

// Consultant Pages
import ConsultantDashboard from './pages/consultant/Dashboard'
import ConsultantProfileSetup from './pages/consultant/ProfileSetup'
import ConsultantAvailability from './pages/consultant/Availability'
import ConsultantEarnings from './pages/consultant/Earnings'
import ConsultantCallsPage from './pages/consultant/CallsPage'

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard'
import AdminConsultants from './pages/admin/Consultants'
import AdminRevenue from './pages/admin/Revenue'

function ProtectedRoute({ children, role }) {
  const { isAuthenticated, user } = useAuthStore()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (role && user?.role !== role) return <Navigate to="/" replace />
  return children
}

export default function App() {
  const hydrate = useAuthStore((s) => s.hydrate)
  useEffect(() => { hydrate() }, [])

  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<SplashPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/onboarding" element={<ProtectedRoute><OnboardingPage /></ProtectedRoute>} />

      {/* Candidate */}
      <Route path="/candidate" element={<ProtectedRoute role="candidate"><CandidateLayout /></ProtectedRoute>}>
        <Route index element={<CandidateDashboard />} />
        <Route path="jobs" element={<JobsPage />} />
        <Route path="jobs/:id" element={<JobDetailPage />} />
        <Route path="consultants" element={<ConsultantsPage />} />
        <Route path="consultants/:id" element={<ConsultantProfilePage />} />
        <Route path="book/:consultantId" element={<BookCallPage />} />
        <Route path="call/:sessionId" element={<CallPage />} />
        <Route path="call/:sessionId/summary" element={<CallSummaryPage />} />
        <Route path="progress" element={<CareerProgressPage />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>

      {/* Consultant */}
      <Route path="/consultant" element={<ProtectedRoute role="consultant"><ConsultantLayout /></ProtectedRoute>}>
        <Route index element={<ConsultantDashboard />} />
        <Route path="profile" element={<ConsultantProfileSetup />} />
        <Route path="availability" element={<ConsultantAvailability />} />
        <Route path="earnings" element={<ConsultantEarnings />} />
        <Route path="calls" element={<ConsultantCallsPage />} />
      </Route>

      {/* Admin */}
      <Route path="/admin" element={<ProtectedRoute role="admin"><AdminLayout /></ProtectedRoute>}>
        <Route index element={<AdminDashboard />} />
        <Route path="consultants" element={<AdminConsultants />} />
        <Route path="revenue" element={<AdminRevenue />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
