import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

// Scrolls to top on page change, or to the #section if the URL has a hash (e.g. /#features
// from another page). Retries briefly because lazy-loaded pages mount a moment after navigation.
export default function ScrollManager() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (!hash) { window.scrollTo({ top: 0, left: 0 }); return }
    const id = decodeURIComponent(hash.slice(1))
    let tries = 0
    const tick = () => {
      const el = document.getElementById(id)
      if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); return }
      if (tries++ < 20) timer = setTimeout(tick, 100)
    }
    let timer = setTimeout(tick, 0)
    return () => clearTimeout(timer)
  }, [pathname, hash])

  return null
}
