import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Bell, Check, CheckCheck } from 'lucide-react'
import { useNotifStore } from '@store/index'
import { timeAgo } from '@utils/routes'
import clsx from 'clsx'

// Self-contained: fetches on mount, every 60s and when the tab regains focus.
export default function NotificationBell() {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const navigate = useNavigate()
  const { notifications, unreadCount, fetchNotifications, markRead, markAllRead } = useNotifStore()

  useEffect(() => {
    fetchNotifications()
    const id = setInterval(fetchNotifications, 60000)
    const onFocus = () => fetchNotifications()
    window.addEventListener('focus', onFocus)
    return () => { clearInterval(id); window.removeEventListener('focus', onFocus) }
  }, [fetchNotifications])

  useEffect(() => {
    if (!open) return
    const onDown = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey) }
  }, [open])

  const openItem = async (n) => {
    try { if (!n.read) await markRead(n._id) } catch {}
    setOpen(false)
    if (n.link) navigate(n.link)
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative btn-icon"
        aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
        aria-expanded={open}
      >
        <Bell size={16} />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-red-500 text-white text-2xs flex items-center justify-center font-600">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] card shadow-lifted z-50 overflow-hidden animate-fade-in">
          <div className="flex items-center justify-between px-4 py-3 border-b border-surface-200 dark:border-surface-700">
            <p className="font-display text-sm font-700 text-surface-900 dark:text-white">Notifications</p>
            {unreadCount > 0 && (
              <button onClick={() => markAllRead().catch(() => {})} className="text-xs text-navy-600 dark:text-navy-300 hover:underline flex items-center gap-1">
                <CheckCheck size={12} /> Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <Bell size={26} className="mx-auto text-surface-300 dark:text-surface-600 mb-2" />
                <p className="text-sm text-surface-500">You're all caught up!</p>
              </div>
            ) : notifications.slice(0, 8).map((n) => (
              <button
                key={n._id}
                onClick={() => openItem(n)}
                className={clsx(
                  'w-full text-left px-4 py-3 border-b border-surface-100 dark:border-surface-700/60 last:border-0 hover:bg-surface-50 dark:hover:bg-surface-700/40 transition-colors flex gap-3',
                  !n.read && 'bg-navy-50/60 dark:bg-navy-900/20'
                )}
              >
                <span className={clsx('mt-1.5 w-2 h-2 rounded-full shrink-0', n.read ? 'bg-transparent' : 'bg-navy-500')} />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-surface-900 dark:text-white truncate">{n.title}</span>
                  {n.message && <span className="block text-xs text-surface-500 line-clamp-2">{n.message}</span>}
                  <span className="block text-2xs text-surface-400 mt-0.5">{timeAgo(n.createdAt)}</span>
                </span>
                {n.read && <Check size={12} className="text-surface-300 mt-1 shrink-0" />}
              </button>
            ))}
          </div>

          <Link to="/notifications" onClick={() => setOpen(false)} className="block text-center text-xs font-medium text-navy-600 dark:text-navy-300 py-2.5 border-t border-surface-200 dark:border-surface-700 hover:bg-surface-50 dark:hover:bg-surface-700/40">
            View all notifications
          </Link>
        </div>
      )}
    </div>
  )
}
