// Where a signed-in user "lives" after login, based on role / onboarding state.
export const getHomeRoute = (user) => {
  if (!user) return '/login'
  if (user.role === 'admin') return '/admin'
  if (user.role === 'recruiter') return '/recruiter'
  if (user.role === 'student' && !user.onboarded) return '/onboarding'
  return '/dashboard'
}

// "2 hours ago" style label (no dependency)
export const timeAgo = (date) => {
  const secs = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 1000))
  const units = [['year', 31536000], ['month', 2592000], ['day', 86400], ['hour', 3600], ['minute', 60]]
  for (const [name, s] of units) {
    const n = Math.floor(secs / s)
    if (n >= 1) return `${n} ${name}${n > 1 ? 's' : ''} ago`
  }
  return 'just now'
}
