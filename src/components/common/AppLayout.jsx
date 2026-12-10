import { useAuthStore } from '@store/authStore'
import DashboardShell from './DashboardShell'
import { getNavFor } from './navConfig'

// Layout for students and admins
export default function AppLayout() {
  const { user } = useAuthStore()
  const isAdmin = user?.role === 'admin'
  return (
    <DashboardShell
      sections={getNavFor(user?.role)}
      tagline={isAdmin ? 'Admin Mode' : undefined}
      tagColor="text-red-500"
      profileHref="/profile"
      userCaption={isAdmin ? '🛡️ Administrator' : `Student · ${user?.profileCompletionScore || 0}% complete`}
    />
  )
}
