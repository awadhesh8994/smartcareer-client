import { useAuthStore } from '@store/authStore'
import DashboardShell from './DashboardShell'
import { getNavFor } from './navConfig'

// Layout for recruiters (admins may also open the recruiter portal)
export default function RecruiterLayout() {
  const { user } = useAuthStore()

  const companySlot = (
    <div className="px-4 py-3 border-b border-surface-100 dark:border-surface-700 bg-teal-50 dark:bg-teal-900/20 shrink-0">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-teal-600 flex items-center justify-center text-white font-700 text-sm shrink-0">
          {user?.companyName?.charAt(0)?.toUpperCase() || 'C'}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-600 text-surface-800 dark:text-surface-200 truncate">{user?.companyName || 'Your company'}</p>
          <p className="text-2xs text-teal-700 dark:text-teal-300 font-medium">Active recruiter</p>
        </div>
      </div>
    </div>
  )

  return (
    <DashboardShell
      sections={getNavFor('recruiter')}
      tagline="Recruiter Portal"
      tagColor="text-teal-600 dark:text-teal-300"
      headerSlot={companySlot}
      userCaption="Recruiter"
    />
  )
}
