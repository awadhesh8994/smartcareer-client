import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, CheckCheck, Trash2, Loader2, Users, MessageSquare, Briefcase, Shield, Info } from 'lucide-react'
import { useNotifStore } from '@store/index'
import { timeAgo } from '@utils/routes'
import toast from 'react-hot-toast'
import clsx from 'clsx'

const ICONS = {
  mentor_request: Users, mentor_accepted: Users, mentor_rejected: Users,
  forum_reply: MessageSquare, forum_like: MessageSquare,
  system: Info,
}
const pickIcon = (n) => (n.link?.startsWith('/jobs') ? Briefcase : n.link?.startsWith('/recruiter') ? Shield : ICONS[n.type] || Bell)

export default function Notifications() {
  const navigate = useNavigate()
  const { notifications, unreadCount, isLoading, fetchNotifications, markRead, markAllRead, deleteNotif } = useNotifStore()
  const [filter, setFilter] = useState('all')

  useEffect(() => { fetchNotifications() }, [fetchNotifications])

  const shown = filter === 'unread' ? notifications.filter((n) => !n.read) : notifications

  const open = async (n) => {
    try { if (!n.read) await markRead(n._id) } catch {}
    if (n.link) navigate(n.link)
  }
  const remove = async (e, id) => {
    e.stopPropagation()
    try { await deleteNotif(id) } catch { toast.error('Could not delete') }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-700 text-surface-900 dark:text-white">Notifications</h1>
          <p className="text-sm text-surface-500 mt-1">{unreadCount ? `${unreadCount} unread` : 'You’re all caught up'}</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex gap-1 p-1 bg-surface-100 dark:bg-surface-800 rounded-lg">
            {['all', 'unread'].map((f) => (
              <button key={f} onClick={() => setFilter(f)} className={clsx('px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-all', filter === f ? 'bg-white dark:bg-surface-700 shadow-sm text-surface-900 dark:text-white' : 'text-surface-500')}>{f}</button>
            ))}
          </div>
          {unreadCount > 0 && <button onClick={() => markAllRead().catch(() => toast.error('Failed'))} className="btn-outline text-xs"><CheckCheck size={13} /> Mark all read</button>}
        </div>
      </div>

      {isLoading && !notifications.length ? (
        <div className="flex justify-center py-16"><Loader2 className="animate-spin text-navy-500" /></div>
      ) : shown.length === 0 ? (
        <div className="card p-12 text-center">
          <Bell size={36} className="mx-auto text-surface-300 dark:text-surface-600 mb-3" />
          <p className="text-surface-500 text-sm">{filter === 'unread' ? 'No unread notifications.' : 'No notifications yet. Mentor requests, forum replies and job updates will show up here.'}</p>
        </div>
      ) : (
        <div className="card divide-y divide-surface-100 dark:divide-surface-700/60 overflow-hidden">
          {shown.map((n) => {
            const Icon = pickIcon(n)
            return (
              <div key={n._id} role="button" tabIndex={0} onClick={() => open(n)} onKeyDown={(e) => e.key === 'Enter' && open(n)}
                className={clsx('flex items-start gap-3 p-4 cursor-pointer hover:bg-surface-50 dark:hover:bg-surface-700/40 transition-colors', !n.read && 'bg-navy-50/60 dark:bg-navy-900/20')}>
                <div className={clsx('w-9 h-9 rounded-xl flex items-center justify-center shrink-0', n.read ? 'bg-surface-100 dark:bg-surface-700 text-surface-400' : 'bg-navy-100 dark:bg-navy-900/50 text-navy-600 dark:text-navy-300')}><Icon size={16} /></div>
                <div className="flex-1 min-w-0">
                  <p className={clsx('text-sm text-surface-900 dark:text-white', !n.read && 'font-600')}>{n.title}</p>
                  {n.message && <p className="text-sm text-surface-500 mt-0.5">{n.message}</p>}
                  <p className="text-xs text-surface-400 mt-1">{timeAgo(n.createdAt)}</p>
                </div>
                <button onClick={(e) => remove(e, n._id)} className="btn-icon shrink-0" aria-label="Delete notification"><Trash2 size={14} /></button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
