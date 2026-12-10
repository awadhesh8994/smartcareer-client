import { useEffect, useState } from 'react'
import { Outlet, NavLink, useNavigate, useLocation, Link } from 'react-router-dom'
import { LogOut, Sparkles, Menu, Sun, Moon, ChevronRight, X } from 'lucide-react'
import { useAuthStore } from '@store/authStore'
import { useThemeStore } from '@store/index'
import NotificationBell from './NotificationBell'
import GlobalSearch from './GlobalSearch'
import clsx from 'clsx'
import Logo from './Logo'

const BADGE_COLORS = {
  AI:  'bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-300',
  New: 'bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300',
}

// Shared chrome (sidebar + topbar + mobile drawer) for every signed-in role.
export default function DashboardShell({ sections, tagline, tagColor = 'text-surface-400', headerSlot, profileHref, userCaption }) {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const { user, logout }            = useAuthStore()
  const { isDark, toggleTheme }     = useThemeStore()
  const navigate                    = useNavigate()
  const location                    = useLocation()

  useEffect(() => { setDrawerOpen(false) }, [location.pathname])
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [drawerOpen])

  const handleLogout = () => { logout(); navigate('/') }
  const isAdmin = user?.role === 'admin'

  const avatar = user?.avatar ? (
    <img src={user.avatar} alt="" className="w-8 h-8 rounded-full object-cover shrink-0" />
  ) : (
    <div className={clsx('w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-600 shrink-0', isAdmin ? 'bg-red-500' : 'gradient-brand-bg')}>
      {user?.name?.charAt(0)?.toUpperCase() || 'U'}
    </div>
  )

  const userBlock = (
    <>
      {avatar}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-surface-900 dark:text-white truncate">{user?.name}</p>
        <p className="text-xs text-surface-400 truncate">{userCaption}</p>
      </div>
    </>
  )

  const sidebar = (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex items-center gap-2.5 px-4 py-5 border-b border-surface-200 dark:border-surface-700 shrink-0">
        <Link to="/" className="w-8 h-8 rounded-lg gradient-brand-bg flex items-center justify-center shrink-0" aria-label="CareerAI home">
          <LogoMark size={34} />
        </Link>
        <div className="min-w-0">
          <span className="font-display text-base font-700 text-surface-900 dark:text-white">
            Career<span className="gradient-text">AI</span>
          </span>
          {tagline && <p className={clsx('text-2xs font-600', tagColor)}>{tagline}</p>}
        </div>
      </div>

      {headerSlot}

      <nav className="flex-1 px-3 py-3 space-y-4 overflow-y-auto" aria-label="Main navigation">
        {sections.map(({ label, items }) => (
          <div key={label}>
            <p className="px-3 text-2xs font-600 uppercase tracking-widest text-surface-400 mb-1">{label}</p>
            {items.map(({ icon: Icon, label: itemLabel, href, badge }) => (
              <NavLink key={href} to={href} className={({ isActive }) => clsx('sidebar-link mb-0.5', isActive && 'active')}>
                <Icon size={16} className="shrink-0" />
                <span className="flex-1 text-sm">{itemLabel}</span>
                {badge && <span className={clsx('text-2xs font-600 px-1.5 py-0.5 rounded-md', BADGE_COLORS[badge])}>{badge}</span>}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="border-t border-surface-200 dark:border-surface-700 p-3 shrink-0">
        {profileHref ? (
          <NavLink to={profileHref} className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-700 group mb-1">
            {userBlock}
            <ChevronRight size={14} className="text-surface-400 group-hover:translate-x-0.5 transition-transform" />
          </NavLink>
        ) : (
          <div className="flex items-center gap-2.5 p-2 mb-1">{userBlock}</div>
        )}
        <button onClick={handleLogout} className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
          <LogOut size={13} /> Sign out
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex h-screen bg-surface-50 dark:bg-surface-900 overflow-hidden">
      <aside className="hidden lg:flex flex-col w-60 shrink-0 bg-white dark:bg-surface-800 border-r border-surface-200 dark:border-surface-700">
        {sidebar}
      </aside>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setDrawerOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-72 max-w-[85vw] bg-white dark:bg-surface-800 border-r border-surface-200 dark:border-surface-700 animate-slide-in">
            <button className="absolute top-3 right-3 btn-icon z-10" onClick={() => setDrawerOpen(false)} aria-label="Close menu"><X size={16} /></button>
            {sidebar}
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="relative z-30 h-14 shrink-0 bg-white/90 dark:bg-surface-800/90 backdrop-blur border-b border-surface-200 dark:border-surface-700 flex items-center px-4 gap-3">
          <button className="lg:hidden btn-icon" onClick={() => setDrawerOpen(true)} aria-label="Open menu"><Menu size={18} /></button>
          <GlobalSearch />
          <div className="ml-auto flex items-center gap-1.5">
            <NotificationBell />
            <button onClick={toggleTheme} className="btn-icon" aria-label="Toggle theme">
              {isDark ? <Sun size={16} className="text-amber-400" /> : <Moon size={16} className="text-surface-500" />}
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8" id="main-content">
          <div className="max-w-7xl mx-auto"><Outlet /></div>
        </main>
      </div>
    </div>
  )
}
