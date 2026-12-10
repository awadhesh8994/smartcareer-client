import { Outlet } from 'react-router-dom'

// Login / Register / Forgot / Reset are full-screen designs → no navbar or footer around them.
export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-900">
      <Outlet />
    </div>
  )
}
