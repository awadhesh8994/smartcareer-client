import { lazy, Suspense, useEffect } from 'react'
import { Routes, Route, Navigate, useNavigate, Link } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import toast from 'react-hot-toast'
import { useAuthStore } from '@store/authStore'
import { useThemeStore } from '@store/index'
import { UNAUTHORIZED_EVENT } from '@services/axiosInstance'
import { getHomeRoute } from '@utils/routes'

// Layouts (small, always needed)
import PublicLayout    from '@components/common/PublicLayout'
import AuthLayout      from '@components/common/AuthLayout'
import AppLayout       from '@components/common/AppLayout'
import RecruiterLayout from '@components/common/RecruiterLayout'
import ScrollManager   from '@components/common/ScrollManager'

// Pages are code-split: each route downloads only when first visited
const LandingPage    = lazy(() => import('@pages/LandingPage'))
const About          = lazy(() => import('@pages/About'))
const Contact        = lazy(() => import('@pages/Contact'))
const Privacy        = lazy(() => import('@pages/Privacy'))
const Terms          = lazy(() => import('@pages/Terms'))
const Docs           = lazy(() => import('@pages/Docs'))
const ApiDocs        = lazy(() => import('@pages/ApiDocs'))

const Login          = lazy(() => import('@pages/Auth/Login'))
const Register       = lazy(() => import('@pages/Auth/Register'))
const OAuthSuccess   = lazy(() => import('@pages/Auth/OAuthSuccess'))
const ForgotPassword = lazy(() => import('@pages/Auth/ForgotPassword'))
const ResetPassword  = lazy(() => import('@pages/Auth/ResetPassword'))
const Onboarding     = lazy(() => import('@pages/Onboarding'))

const Dashboard      = lazy(() => import('@pages/Dashboard'))
const Profile        = lazy(() => import('@pages/Profile'))
const Assessment     = lazy(() => import('@pages/Assessment'))
const Roadmap        = lazy(() => import('@pages/Roadmap'))
const Learning       = lazy(() => import('@pages/Learning'))
const ResumeBuilder  = lazy(() => import('@pages/ResumeBuilder'))
const Analytics      = lazy(() => import('@pages/Analytics'))
const Chatbot        = lazy(() => import('@pages/Chatbot'))
const Resources      = lazy(() => import('@pages/Resources'))
const Jobs           = lazy(() => import('@pages/Jobs'))
const Interview      = lazy(() => import('@pages/Interview'))
const Network        = lazy(() => import('@pages/Network'))
const Notifications  = lazy(() => import('@pages/Notifications'))

const Recruiter      = lazy(() => import('@pages/Recruiter'))
const Admin          = lazy(() => import('@pages/Admin'))
const NotFound       = lazy(() => import('@pages/NotFound'))

const PageLoader = () => (
  <div className="min-h-[50vh] flex items-center justify-center" role="status" aria-label="Loading">
    <div className="w-9 h-9 rounded-full border-2 border-navy-200 dark:border-navy-800 border-t-navy-600 dark:border-t-navy-300 animate-spin" />
  </div>
)

// ── Guards ────────────────────────────────────────────────────────

// Must be signed in, (students) onboarded, and hold one of `roles`
const ProtectedRoute = ({ children, roles }) => {
  const { user, isAuthenticated } = useAuthStore()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (user?.role === 'student' && !user?.onboarded) return <Navigate to="/onboarding" replace />
  // Wrong role → send them to the home that suits their role instead of a dead end
  if (roles && !roles.includes(user?.role)) return <Navigate to={getHomeRoute(user)} replace />
  return children
}

// Signed in but NOT yet onboarded (guards the onboarding page itself)
const OnboardingRoute = ({ children }) => {
  const { user, isAuthenticated } = useAuthStore()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (user?.role !== 'student' || user?.onboarded) return <Navigate to={getHomeRoute(user)} replace />
  return children
}

// Login / register etc. are pointless once signed in
const PublicOnlyRoute = ({ children }) => {
  const { isAuthenticated, user } = useAuthStore()
  return isAuthenticated ? <Navigate to={getHomeRoute(user)} replace /> : children
}

// Pages every signed-in role can use (e.g. notifications) — picks the right chrome per role
const SharedLayout = () => {
  const { user } = useAuthStore()
  return user?.role === 'recruiter' ? <RecruiterLayout /> : <AppLayout />
}

const Unauthorized = () => (
  <div className="min-h-screen flex items-center justify-center bg-surface-50 dark:bg-surface-900 px-4">
    <div className="text-center">
      <div className="font-display text-6xl font-800 gradient-text mb-4">403</div>
      <h1 className="font-display text-2xl font-700 text-surface-900 dark:text-white mb-3">Access denied</h1>
      <p className="text-surface-500 text-sm mb-6">You don't have permission to view this page.</p>
      <Link to="/" className="btn-primary px-6 py-3 rounded-xl inline-flex">Go home</Link>
    </div>
  </div>
)

export default function App() {
  const { isDark }  = useThemeStore()
  const navigate    = useNavigate()
  const { token, logout, fetchMe } = useAuthStore()

  useEffect(() => { document.documentElement.classList.toggle('dark', isDark) }, [isDark])

  // Refresh the signed-in user once on load so role / onboarding / profile changes made elsewhere are picked up
  useEffect(() => { if (token) fetchMe() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Axios signals an expired / invalid session → clean sign-out without a hard page reload
  useEffect(() => {
    const onExpired = () => {
      logout()
      toast.error('Your session has expired. Please sign in again.', { id: 'session-expired' })
      navigate('/login', { replace: true })
    }
    window.addEventListener(UNAUTHORIZED_EVENT, onExpired)
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onExpired)
  }, [logout, navigate])

  const toastBase = isDark
    ? { background: '#141D31', color: '#F1F5F9', border: '1px solid #26344D' }
    : { background: '#FFFFFF', color: '#0B1120', border: '1px solid #E1E8F0' }

  return (
    <>
      <ScrollManager />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: { ...toastBase, borderRadius: '12px', fontSize: '13px', fontFamily: 'Plus Jakarta Sans, sans-serif', boxShadow: '0 8px 24px rgba(0,0,0,0.12)' },
          success: { iconTheme: { primary: '#10B981', secondary: '#fff' } },
          error:   { iconTheme: { primary: '#EF4444', secondary: '#fff' } },
        }}
      />

      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* ── Public marketing & content (navbar + footer) ─── */}
          <Route element={<PublicLayout />}>
            <Route path="/"          element={<LandingPage />} />
            <Route path="/about"     element={<About />} />
            <Route path="/contact"   element={<Contact />} />
            <Route path="/privacy"   element={<Privacy />} />
            <Route path="/terms"     element={<Terms />} />
            <Route path="/docs"      element={<Docs />} />
            <Route path="/api-docs"  element={<ApiDocs />} />
          </Route>

          {/* ── Auth screens (full-screen, no navbar/footer) ─── */}
          <Route element={<AuthLayout />}>
            <Route path="/login"           element={<PublicOnlyRoute><Login /></PublicOnlyRoute>} />
            <Route path="/register"        element={<PublicOnlyRoute><Register /></PublicOnlyRoute>} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />
            <Route path="/oauth-success"   element={<OAuthSuccess />} />
          </Route>

          {/* ── Onboarding ───────────────────────────────────── */}
          <Route path="/onboarding" element={<OnboardingRoute><Onboarding /></OnboardingRoute>} />

          {/* ── Student + Admin ──────────────────────────────── */}
          <Route element={<ProtectedRoute roles={['student', 'admin']}><AppLayout /></ProtectedRoute>}>
            <Route path="/dashboard"  element={<Dashboard />} />
            <Route path="/profile"    element={<Profile />} />
            <Route path="/assessment" element={<Assessment />} />
            <Route path="/roadmap"    element={<Roadmap />} />
            <Route path="/learning"   element={<Learning />} />
            <Route path="/resume"     element={<ResumeBuilder />} />
            <Route path="/analytics"  element={<Analytics />} />
            <Route path="/chatbot"    element={<Chatbot />} />
            <Route path="/resources"  element={<Resources />} />
            <Route path="/jobs"       element={<Jobs />} />
            <Route path="/interview"  element={<Interview />} />
            <Route path="/network"    element={<Network />} />
          </Route>

          {/* ── Admin only ───────────────────────────────────── */}
          <Route element={<ProtectedRoute roles={['admin']}><AppLayout /></ProtectedRoute>}>
            <Route path="/admin" element={<Admin />} />
          </Route>

          {/* ── Recruiter + Admin ────────────────────────────── */}
          <Route element={<ProtectedRoute roles={['recruiter', 'admin']}><RecruiterLayout /></ProtectedRoute>}>
            <Route path="/recruiter" element={<Recruiter />} />
          </Route>

          {/* ── Any signed-in role ───────────────────────────── */}
          <Route element={<ProtectedRoute><SharedLayout /></ProtectedRoute>}>
            <Route path="/notifications" element={<Notifications />} />
          </Route>

          {/* ── Misc ─────────────────────────────────────────── */}
          <Route path="/unauthorized" element={<Unauthorized />} />
          <Route path="*"             element={<NotFound />} />
        </Routes>
      </Suspense>
    </>
  )
}
