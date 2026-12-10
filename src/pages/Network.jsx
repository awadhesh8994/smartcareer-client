import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Users, MessageSquare, Trophy, Plus, ThumbsUp, Send, Search, Inbox, Check, X, Clock, UserCheck, Loader2 } from 'lucide-react'
import { networkService } from '@services/index'
import { useAuthStore } from '@store/authStore'
import { timeAgo } from '@utils/routes'
import toast from 'react-hot-toast'
import clsx from 'clsx'

const TABS = [
  { id: 'mentors',     label: 'Mentors',     icon: Users },
  { id: 'requests',    label: 'Requests',    icon: Inbox },
  { id: 'forum',       label: 'Forum',       icon: MessageSquare },
  { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
]
const FORUM_DOMAINS = ['General', 'DSA', 'Web Development', 'Machine Learning', 'Career Advice', 'Resume', 'Interview', 'Finance', 'Design', 'Marketing']

const Avatar = ({ user, size = 'w-10 h-10', text = 'text-sm' }) =>
  user?.avatar
    ? <img src={user.avatar} alt="" className={clsx(size, 'rounded-full object-cover shrink-0')} />
    : <div className={clsx(size, text, 'rounded-full gradient-brand-bg flex items-center justify-center text-white font-700 shrink-0')}>{user?.name?.charAt(0)?.toUpperCase() || 'U'}</div>

const STATUS_STYLE = {
  pending:  'badge-warning',
  active:   'badge-success',
  rejected: 'badge-danger',
  closed:   'badge bg-surface-100 dark:bg-surface-700 text-surface-500',
}

export default function Network() {
  const { user }  = useAuthStore()
  const location  = useLocation()
  const navigate  = useNavigate()

  const initialTab = TABS.some((t) => `#${t.id}` === location.hash) ? location.hash.slice(1) : 'mentors'
  const [tab, setTab] = useState(initialTab)

  const [mentors, setMentors]   = useState([])
  const [posts, setPosts]       = useState([])
  const [leaders, setLeaders]   = useState([])
  const [requests, setRequests] = useState({ incoming: [], sent: [], pendingIncoming: 0 })
  const [loading, setLoading]   = useState(true)

  const [search, setSearch]           = useState('')
  const [domainFilter, setDomainFilter] = useState('')
  const [composer, setComposer]       = useState({ show: false, title: '', body: '', domain: 'General', saving: false })
  const [reply, setReply]             = useState({})
  const [mentorModal, setMentorModal] = useState(null) // { mentor, message }
  const [busyId, setBusyId]           = useState(null)

  // keep tab in sync with the URL hash (footer links: /network#forum, /network#leaderboard)
  useEffect(() => {
    const t = location.hash.slice(1)
    if (TABS.some((x) => x.id === t)) setTab(t)
  }, [location.hash])

  const selectTab = (id) => { setTab(id); navigate({ hash: `#${id}` }, { replace: true }) }

  const loadAll = useCallback(async () => {
    const results = await Promise.allSettled([
      networkService.getMentors(),
      networkService.getForumPosts(),
      networkService.getLeaderboard(),
      networkService.getMyRequests(),
    ])
    if (results[0].status === 'fulfilled') setMentors(results[0].value.data.data || [])
    if (results[1].status === 'fulfilled') setPosts(results[1].value.data.data || [])
    if (results[2].status === 'fulfilled') setLeaders(results[2].value.data.data || [])
    if (results[3].status === 'fulfilled') setRequests(results[3].value.data.data)
    if (results.every((r) => r.status === 'rejected')) toast.error('Could not load the network. Please try again.')
    setLoading(false)
  }, [])

  useEffect(() => { loadAll() }, [loadAll])

  const sentByMentor = useMemo(() => {
    const map = {}
    requests.sent.forEach((r) => { const id = r.mentorId?._id || r.mentorId; if (!map[id] || r.status === 'pending' || r.status === 'active') map[id] = r })
    return map
  }, [requests.sent])

  // ── Mentor actions ────────────────────────────────────────────
  const sendRequest = async () => {
    const { mentor, message } = mentorModal
    const domain = mentor.skills?.[0]?.name || mentor.field || 'General'
    setBusyId(mentor._id)
    try {
      await networkService.sendMentorRequest({ mentorId: mentor._id, domain, message: message.trim() || `Hi ${mentor.name?.split(' ')[0]}, I'd love your guidance in ${domain}.` })
      toast.success('Mentorship request sent!')
      setMentorModal(null)
      const r = await networkService.getMyRequests(); setRequests(r.data.data)
    } catch (e) { toast.error(e.response?.data?.message || 'Could not send request') }
    finally { setBusyId(null) }
  }

  const respond = async (id, status) => {
    setBusyId(id)
    try {
      await networkService.respondToRequest(id, { status })
      toast.success(status === 'active' ? 'Request accepted — you are now a mentor!' : 'Request declined')
      const r = await networkService.getMyRequests(); setRequests(r.data.data)
    } catch (e) { toast.error(e.response?.data?.message || 'Action failed') }
    finally { setBusyId(null) }
  }

  const cancel = async (id) => {
    setBusyId(id)
    try {
      await networkService.cancelRequest(id)
      setRequests((r) => ({ ...r, sent: r.sent.filter((x) => x._id !== id) }))
      toast.success('Request cancelled')
    } catch (e) { toast.error(e.response?.data?.message || 'Could not cancel') }
    finally { setBusyId(null) }
  }

  // ── Forum actions ─────────────────────────────────────────────
  const createPost = async () => {
    if (!composer.title.trim() || !composer.body.trim()) return toast.error('Please add a title and some details')
    setComposer((c) => ({ ...c, saving: true }))
    try {
      const r = await networkService.createForumPost({ title: composer.title, body: composer.body, domain: composer.domain })
      setPosts((p) => [r.data.data, ...p])
      setComposer({ show: false, title: '', body: '', domain: 'General', saving: false })
      toast.success('Post published!')
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to post')
      setComposer((c) => ({ ...c, saving: false }))
    }
  }

  const likePost = async (id) => {
    try {
      const r = await networkService.likePost(id)
      setPosts((p) => p.map((x) => (x._id === id ? { ...x, likes: r.data.data.likes, liked: r.data.data.liked } : x)))
    } catch { toast.error('Could not update like') }
  }

  const replyPost = async (id) => {
    const text = reply[id]?.trim()
    if (!text) return
    try {
      const r = await networkService.replyToPost(id, text)
      setPosts((p) => p.map((x) => (x._id === id ? { ...r.data.data, liked: x.liked } : x)))
      setReply((s) => ({ ...s, [id]: '' }))
    } catch (e) { toast.error(e.response?.data?.message || 'Failed to reply') }
  }

  const visiblePosts = useMemo(() => {
    const term = search.trim().toLowerCase()
    return posts.filter((p) =>
      (!domainFilter || p.domain === domainFilter) &&
      (!term || `${p.title} ${p.body}`.toLowerCase().includes(term)))
  }, [posts, search, domainFilter])

  if (loading) return <div className="flex justify-center h-64 items-center"><Loader2 className="animate-spin text-navy-500" size={28} /></div>

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-3xl font-700 text-surface-900 dark:text-white">Network</h1>
        <p className="text-surface-500 text-sm mt-1">Connect with mentors, join discussions, and climb the leaderboard</p>
      </div>

      <div className="flex gap-1 p-1 bg-surface-100 dark:bg-surface-800 rounded-xl w-full sm:w-fit overflow-x-auto" role="tablist">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => selectTab(id)}
            className={clsx('flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all',
              tab === id ? 'bg-white dark:bg-surface-700 text-surface-900 dark:text-white shadow-sm' : 'text-surface-500 hover:text-surface-700 dark:hover:text-surface-300')}>
            <Icon size={14} /> {label}
            {id === 'requests' && requests.pendingIncoming > 0 && (
              <span className="min-w-4 h-4 px-1 rounded-full bg-red-500 text-white text-2xs flex items-center justify-center font-600">{requests.pendingIncoming}</span>
            )}
          </button>
        ))}
      </div>

      {/* ── Mentors ─────────────────────────────────────────── */}
      {tab === 'mentors' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {mentors.length === 0 && (
            <div className="card p-10 text-center col-span-full">
              <Users size={36} className="text-surface-300 mx-auto mb-2" />
              <p className="text-surface-500 text-sm">No mentors available yet. Mentors are more experienced members in your field — check back as the community grows.</p>
            </div>
          )}
          {mentors.map((m) => {
            const req = sentByMentor[m._id]
            return (
              <div key={m._id} className="card p-5 flex flex-col">
                <div className="flex items-center gap-3 mb-3">
                  <Avatar user={m} />
                  <div className="min-w-0">
                    <p className="font-medium text-sm text-surface-900 dark:text-white truncate">{m.name}</p>
                    <p className="text-xs text-surface-400 truncate">{[m.experienceLevel, m.location].filter(Boolean).join(' · ') || 'CareerAI member'}</p>
                  </div>
                </div>
                {m.bio && <p className="text-xs text-surface-500 mb-3 line-clamp-2">{m.bio}</p>}
                <div className="flex flex-wrap gap-1 mb-4">
                  {m.skills?.slice(0, 3).map((s) => <span key={s.name} className="badge-primary text-xs">{s.name}</span>)}
                </div>
                <div className="mt-auto">
                  {req ? (
                    <div className={clsx('w-full text-center text-xs font-medium py-2 rounded-lg flex items-center justify-center gap-1.5', STATUS_STYLE[req.status])}>
                      {req.status === 'active' ? <><UserCheck size={13} /> Connected</> : req.status === 'pending' ? <><Clock size={13} /> Request pending</> : req.status === 'rejected' ? 'Declined' : 'Closed'}
                    </div>
                  ) : (
                    <button onClick={() => setMentorModal({ mentor: m, message: '' })} className="w-full btn-outline text-xs py-2">Request mentorship</button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* ── Requests ────────────────────────────────────────── */}
      {tab === 'requests' && (
        <div className="grid lg:grid-cols-2 gap-6">
          <section>
            <h2 className="font-display text-base font-700 text-surface-900 dark:text-white mb-3">Requests to you</h2>
            <div className="space-y-3">
              {requests.incoming.length === 0 && <div className="card p-6 text-center text-sm text-surface-400">No one has asked you to mentor them yet.</div>}
              {requests.incoming.map((r) => (
                <div key={r._id} className="card p-4">
                  <div className="flex items-center gap-3">
                    <Avatar user={r.studentId} size="w-9 h-9" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-surface-900 dark:text-white truncate">{r.studentId?.name || 'Member'}</p>
                      <p className="text-xs text-surface-400">{r.domain} · {timeAgo(r.createdAt)}</p>
                    </div>
                    <span className={clsx('text-xs', STATUS_STYLE[r.status])}>{r.status}</span>
                  </div>
                  {r.message && <p className="text-xs text-surface-500 mt-3 bg-surface-50 dark:bg-surface-900/50 rounded-lg p-2.5">“{r.message}”</p>}
                  {r.status === 'pending' && (
                    <div className="flex gap-2 mt-3">
                      <button disabled={busyId === r._id} onClick={() => respond(r._id, 'active')} className="flex-1 btn-primary text-xs py-2"><Check size={13} /> Accept</button>
                      <button disabled={busyId === r._id} onClick={() => respond(r._id, 'rejected')} className="flex-1 btn-outline text-xs py-2"><X size={13} /> Decline</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="font-display text-base font-700 text-surface-900 dark:text-white mb-3">Requests you sent</h2>
            <div className="space-y-3">
              {requests.sent.length === 0 && <div className="card p-6 text-center text-sm text-surface-400">You haven't requested a mentor yet. Browse the Mentors tab.</div>}
              {requests.sent.map((r) => (
                <div key={r._id} className="card p-4 flex items-center gap-3">
                  <Avatar user={r.mentorId} size="w-9 h-9" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-surface-900 dark:text-white truncate">{r.mentorId?.name || 'Mentor'}</p>
                    <p className="text-xs text-surface-400">{r.domain} · {timeAgo(r.createdAt)}</p>
                    {r.responseMessage && <p className="text-xs text-surface-500 mt-1">“{r.responseMessage}”</p>}
                  </div>
                  <span className={clsx('text-xs', STATUS_STYLE[r.status])}>{r.status}</span>
                  {r.status === 'pending' && (
                    <button disabled={busyId === r._id} onClick={() => cancel(r._id)} className="btn-icon" aria-label="Cancel request"><X size={14} /></button>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ── Forum ───────────────────────────────────────────── */}
      {tab === 'forum' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search discussions…" className="input pl-9" />
            </div>
            <select value={domainFilter} onChange={(e) => setDomainFilter(e.target.value)} className="input sm:w-48" aria-label="Filter by topic">
              <option value="">All topics</option>
              {FORUM_DOMAINS.map((d) => <option key={d}>{d}</option>)}
            </select>
            <button onClick={() => setComposer((c) => ({ ...c, show: true }))} className="btn-primary text-sm shrink-0"><Plus size={14} /> New post</button>
          </div>

          {visiblePosts.map((p) => (
            <article key={p._id} className="card p-5">
              <div className="flex items-center gap-2 mb-2">
                <Avatar user={p.authorId} size="w-7 h-7" text="text-xs" />
                <span className="text-xs font-medium text-surface-700 dark:text-surface-300">{p.authorId?.name || 'User'}</span>
                <span className="text-xs text-surface-400">· {timeAgo(p.createdAt)}</span>
                <span className="badge-accent text-xs ml-auto">{p.domain}</span>
              </div>
              <h3 className="font-display text-base font-700 text-surface-900 dark:text-white mb-1">{p.title}</h3>
              <p className="text-sm text-surface-600 dark:text-surface-400 mb-3 leading-relaxed whitespace-pre-wrap">{p.body}</p>
              <div className="flex items-center gap-4 text-xs text-surface-400 mb-3">
                <button onClick={() => likePost(p._id)} aria-pressed={!!p.liked}
                  className={clsx('flex items-center gap-1 transition-colors', p.liked ? 'text-navy-600 dark:text-navy-300 font-medium' : 'hover:text-navy-600 dark:text-navy-300')}>
                  <ThumbsUp size={13} className={p.liked ? 'fill-current' : ''} /> {p.likes || 0}
                </button>
                <span>{p.replies?.length || 0} replies</span>
              </div>
              {p.replies?.slice(-3).map((r, i) => (
                <div key={r._id || i} className="pl-3 border-l-2 border-surface-200 dark:border-surface-700 text-xs text-surface-500 mb-1.5">
                  <span className="font-medium text-surface-700 dark:text-surface-300">{r.userId?.name || 'User'}: </span>{r.content}
                </div>
              ))}
              <div className="flex gap-2 mt-3">
                <input value={reply[p._id] || ''} onChange={(e) => setReply({ ...reply, [p._id]: e.target.value })}
                  onKeyDown={(e) => e.key === 'Enter' && replyPost(p._id)} placeholder="Write a reply…" className="input text-xs py-1.5 flex-1" />
                <button onClick={() => replyPost(p._id)} className="btn-primary px-3 py-1.5 text-xs" aria-label="Send reply"><Send size={12} /></button>
              </div>
            </article>
          ))}
          {visiblePosts.length === 0 && (
            <div className="card p-10 text-center">
              <MessageSquare size={36} className="text-surface-300 mx-auto mb-2" />
              <p className="text-surface-500 text-sm">{posts.length ? 'No discussions match your filters.' : 'No posts yet. Be the first to start a discussion!'}</p>
            </div>
          )}
        </div>
      )}

      {/* ── Leaderboard ─────────────────────────────────────── */}
      {tab === 'leaderboard' && (
        <div className="card p-5">
          <h2 className="font-display text-base font-700 text-surface-900 dark:text-white mb-4">Top students</h2>
          <div className="space-y-2.5">
            {leaders.map((u, i) => (
              <div key={u._id} className={clsx('flex items-center gap-3 p-3 rounded-xl', i < 3 ? 'bg-gradient-to-r from-amber-50 dark:from-amber-900/20 to-transparent' : 'bg-surface-50 dark:bg-surface-900/40')}>
                <span className="font-display text-lg font-700 w-8 text-center text-surface-400">{i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}</span>
                <Avatar user={u} size="w-9 h-9" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-surface-900 dark:text-white truncate">{u.name} {u._id === user?._id && <span className="text-navy-600 dark:text-navy-300 text-xs">(you)</span>}</p>
                  <p className="text-xs text-surface-400">{u.skills?.length || 0} skills · {u.profileCompletionScore || 0}% profile</p>
                </div>
                <span className="text-xs font-600 text-amber-600 dark:text-amber-400 whitespace-nowrap">🔥 {u.streak?.longest || 0}d best</span>
              </div>
            ))}
            {leaders.length === 0 && <p className="text-surface-400 text-sm text-center py-6">No data yet. Log study days in Learning to appear here!</p>}
          </div>
        </div>
      )}

      {/* ── New post modal ──────────────────────────────────── */}
      {composer.show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" role="dialog" aria-modal="true">
          <div className="card p-6 w-full max-w-lg">
            <h3 className="font-display text-lg font-700 text-surface-900 dark:text-white mb-4">Create a post</h3>
            <div className="space-y-3">
              <div><label className="block text-sm font-medium mb-1.5 text-surface-700 dark:text-surface-300">Title</label>
                <input value={composer.title} onChange={(e) => setComposer({ ...composer, title: e.target.value })} maxLength={150} placeholder="What's on your mind?" className="input" /></div>
              <div><label className="block text-sm font-medium mb-1.5 text-surface-700 dark:text-surface-300">Topic</label>
                <select value={composer.domain} onChange={(e) => setComposer({ ...composer, domain: e.target.value })} className="input">
                  {FORUM_DOMAINS.map((d) => <option key={d}>{d}</option>)}
                </select></div>
              <div><label className="block text-sm font-medium mb-1.5 text-surface-700 dark:text-surface-300">Details</label>
                <textarea value={composer.body} onChange={(e) => setComposer({ ...composer, body: e.target.value })} rows={5} placeholder="Share your question or insight…" className="input resize-none" /></div>
              <div className="flex gap-2 pt-1">
                <button onClick={() => setComposer({ ...composer, show: false })} className="flex-1 btn-outline py-2.5">Cancel</button>
                <button onClick={createPost} disabled={composer.saving} className="flex-1 btn-primary py-2.5">{composer.saving ? 'Posting…' : 'Post'}</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Mentor request modal ────────────────────────────── */}
      {mentorModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" role="dialog" aria-modal="true">
          <div className="card p-6 w-full max-w-md">
            <div className="flex items-center gap-3 mb-4">
              <Avatar user={mentorModal.mentor} />
              <div>
                <h3 className="font-display text-lg font-700 text-surface-900 dark:text-white">Ask {mentorModal.mentor.name?.split(' ')[0]} to mentor you</h3>
                <p className="text-xs text-surface-400">Add a short note so they know what you're after</p>
              </div>
            </div>
            <textarea value={mentorModal.message} onChange={(e) => setMentorModal({ ...mentorModal, message: e.target.value })} rows={4} maxLength={500}
              placeholder="e.g. I'm preparing for interviews and would love advice on…" className="input resize-none mb-4" />
            <div className="flex gap-2">
              <button onClick={() => setMentorModal(null)} className="flex-1 btn-outline py-2.5">Cancel</button>
              <button onClick={sendRequest} disabled={busyId === mentorModal.mentor._id} className="flex-1 btn-primary py-2.5">{busyId === mentorModal.mentor._id ? 'Sending…' : 'Send request'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
