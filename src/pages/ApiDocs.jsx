import { useMemo, useState } from 'react'
import { Search, Lock, Globe, Shield } from 'lucide-react'
import StaticPage from '@components/common/StaticPage'
import { API_URL } from '@services/axiosInstance'
import clsx from 'clsx'

// Access levels: pub = no token, user = any signed-in user, rec = recruiter/admin, admin = admin only
const G = (name, prefix, rows) => ({ name, prefix, rows })
const GROUPS = [
  G('Authentication', '/auth', [
    ['POST', '/register', 'pub', 'Create a student account, or a recruiter account (pending approval)'],
    ['POST', '/login', 'pub', 'Sign in; returns a JWT'],
    ['GET', '/me', 'user', 'Current user'],
    ['POST', '/forgot-password', 'pub', 'Email a reset link (always responds the same, to prevent account enumeration)'],
    ['POST', '/reset-password/:token', 'pub', 'Set a new password using the emailed token'],
    ['GET', '/google', 'pub', 'Start Google OAuth sign-in'],
  ]),
  G('Users', '/users', [
    ['GET', '/profile', 'user', 'Get your profile'],
    ['PUT', '/profile', 'user', 'Update profile fields (whitelisted)'],
    ['POST', '/avatar', 'user', 'Upload a profile photo (multipart field "avatar", JPG/PNG/WebP)'],
    ['PATCH', '/onboarding', 'user', 'Save onboarding answers'],
    ['GET', '/stats', 'user', 'Dashboard statistics'],
    ['DELETE', '/account', 'user', 'Permanently delete your account and data'],
  ]),
  G('Assessments', '/assessments', [
    ['GET', '/domains', 'user', 'Domains available for your field'],
    ['POST', '/start', 'user', 'Start an assessment { domain }'],
    ['POST', '/submit/:id', 'user', 'Submit answers and receive results'],
    ['GET', '/history', 'user', 'Completed assessments'],
    ['GET', '/:id', 'user', 'One assessment (answers hidden until completed)'],
  ]),
  G('Roadmaps', '/roadmaps', [
    ['POST', '/generate', 'user', 'Generate a roadmap { targetRole }'],
    ['GET', '/', 'user', 'Your active roadmap'],
    ['PATCH', '/milestone/:milestoneId', 'user', 'Mark a milestone complete / incomplete'],
    ['DELETE', '/:id', 'user', 'Delete a roadmap'],
  ]),
  G('Learning', '/learning', [
    ['GET', '/', 'user', 'Your learning plan, bookmarks and streak data'],
    ['POST', '/study-plan', 'user', 'Generate a study plan { topic, daysAvailable }'],
    ['POST', '/bookmarks', 'user', 'Add a bookmark'],
    ['DELETE', '/bookmarks/:bookmarkId', 'user', 'Remove a bookmark'],
    ['POST', '/playlists', 'user', 'Create a playlist'],
    ['PATCH', '/topics/:topicId', 'user', 'Update topic progress'],
    ['PATCH', '/daily-goal/:planId/:day', 'user', 'Mark a daily goal complete'],
    ['POST', '/streak', 'user', 'Log today as a study day'],
  ]),
  G('Resumes', '/resumes', [
    ['POST', '/', 'user', 'Create a resume'],
    ['GET', '/', 'user', 'List your resumes'],
    ['GET', '/:id', 'user', 'Get a resume'],
    ['PUT', '/:id', 'user', 'Replace resume fields'],
    ['PATCH', '/:id', 'user', 'Partially update (deep-merge)'],
    ['DELETE', '/:id', 'user', 'Delete a resume'],
    ['POST', '/:id/ats-score', 'user', 'ATS score against a job description'],
    ['POST', '/improve-bullet', 'user', 'AI-improve a bullet point'],
    ['POST', '/upload-parse', 'user', 'Extract text from a PDF (multipart field "resume")'],
    ['GET', '/:id/export-pdf', 'user', 'Resume data for PDF export'],
  ]),
  G('Jobs', '/jobs', [
    ['GET', '/', 'user', 'Search and filter jobs'],
    ['GET', '/matched', 'user', 'Jobs ranked by fit with your profile'],
    ['GET', '/applications', 'user', 'Your saved and applied jobs'],
    ['GET', '/:id', 'user', 'One job'],
    ['POST', '/:id/apply', 'user', 'Apply'],
    ['POST', '/:id/save', 'user', 'Save for later'],
    ['POST', '/applications/:id', 'user', 'Update application status / notes'],
    ['DELETE', '/applications/:id', 'user', 'Remove an application'],
  ]),
  G('Interviews', '/interviews', [
    ['POST', '/start', 'user', 'Start a mock interview { role, type }'],
    ['POST', '/:id/answer', 'user', 'Submit and score an answer'],
    ['POST', '/:id/complete', 'user', 'Finish and receive overall feedback'],
    ['GET', '/history', 'user', 'Past interviews'],
    ['GET', '/:id', 'user', 'One interview'],
  ]),
  G('Chat', '/chat', [
    ['POST', '/message', 'user', 'Send a message to the AI advisor'],
    ['GET', '/history', 'user', 'Conversation history'],
    ['DELETE', '/history', 'user', 'Clear history'],
  ]),
  G('Network', '/network', [
    ['GET', '/mentors', 'user', 'Suggested mentors'],
    ['POST', '/mentor-request', 'user', 'Ask someone to mentor you'],
    ['PATCH', '/mentor-request/:id', 'user', 'Accept / decline a request sent to you'],
    ['DELETE', '/mentor-request/:id', 'user', 'Cancel a pending request you sent'],
    ['GET', '/requests', 'user', 'Incoming and sent requests'],
    ['GET', '/my-mentors', 'user', 'Your active mentors'],
    ['GET', '/my-students', 'user', 'Your active mentees'],
    ['GET', '/forum', 'user', 'Forum posts (search, filter, paginate)'],
    ['POST', '/forum', 'user', 'Create a post'],
    ['POST', '/forum/:id/reply', 'user', 'Reply to a post'],
    ['POST', '/forum/:id/like', 'user', 'Toggle like'],
    ['GET', '/leaderboard', 'user', 'Top students'],
  ]),
  G('Resources', '/resources', [
    ['GET', '/', 'user', 'Browse approved resources'],
    ['POST', '/', 'user', 'Submit a resource for review'],
    ['POST', '/:id/upvote', 'user', 'Toggle upvote'],
    ['POST', '/:id/complete', 'user', 'Toggle completed'],
    ['GET', '/pending', 'admin', 'Resources awaiting review'],
    ['PATCH', '/:id/approve', 'admin', 'Approve'],
    ['PATCH', '/:id/reject', 'admin', 'Reject'],
    ['PATCH', '/:id/pin', 'admin', 'Pin / unpin'],
    ['DELETE', '/:id', 'admin', 'Delete'],
  ]),
  G('Notifications', '/notifications', [
    ['GET', '/', 'user', 'Your notifications and unread count'],
    ['PATCH', '/:id/read', 'user', 'Mark one as read'],
    ['PATCH', '/read-all', 'user', 'Mark all as read'],
    ['DELETE', '/:id', 'user', 'Delete one'],
  ]),
  G('Recruiter', '/recruiter', [
    ['POST', '/setup', 'rec', 'Create the recruiter/company profile'],
    ['GET', '/profile', 'rec', 'Company profile'],
    ['GET', '/dashboard', 'rec', 'Hiring statistics'],
    ['POST', '/jobs', 'rec', 'Post a job'],
    ['GET', '/jobs', 'rec', 'Your jobs'],
    ['PUT', '/jobs/:id', 'rec', 'Update one of your jobs'],
    ['DELETE', '/jobs/:id', 'rec', 'Delete one of your jobs'],
    ['GET', '/jobs/:id/candidates', 'rec', 'Applicants (or suggested candidates)'],
    ['PATCH', '/applications/:id', 'rec', 'Change an applicant’s status (own jobs only)'],
  ]),
  G('Admin', '/admin', [
    ['GET', '/stats', 'admin', 'Platform statistics'],
    ['GET', '/users', 'admin', 'List / search users'],
    ['PATCH', '/users/:id/role', 'admin', 'Change a user’s role'],
    ['DELETE', '/users/:id', 'admin', 'Delete a user and their data'],
    ['GET', '/recruiters/pending', 'admin', 'Recruiters awaiting approval'],
    ['PATCH', '/recruiters/:id/approve', 'admin', 'Approve a recruiter'],
    ['PATCH', '/recruiters/:id/reject', 'admin', 'Reject a recruiter'],
    ['GET', '/questions', 'admin', 'Question bank'],
    ['POST', '/questions', 'admin', 'Add a question'],
    ['DELETE', '/questions/:id', 'admin', 'Delete a question'],
    ['GET', '/forum', 'admin', 'All forum posts'],
    ['DELETE', '/forum/:id', 'admin', 'Delete a forum post'],
    ['GET', '/contacts', 'admin', 'Contact-form inbox'],
    ['PATCH', '/contacts/:id', 'admin', 'Set message status'],
    ['DELETE', '/contacts/:id', 'admin', 'Delete a message'],
  ]),
  G('Contact & health', '', [
    ['POST', '/contact', 'pub', 'Send a message to the team (rate-limited)'],
    ['GET', '/health', 'pub', 'Service and database status'],
  ]),
]

const METHOD = {
  GET:    'bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-300',
  POST:   'bg-navy-100 text-navy-800 dark:bg-navy-900/50 dark:text-navy-200',
  PUT:    'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
  PATCH:  'bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-300',
  DELETE: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300',
}
const ACCESS = {
  pub:   { icon: Globe,  label: 'Public',            cls: 'text-surface-500' },
  user:  { icon: Lock,   label: 'Signed in',         cls: 'text-navy-600 dark:text-navy-300' },
  rec:   { icon: Lock,   label: 'Recruiter / admin', cls: 'text-teal-700 dark:text-teal-300' },
  admin: { icon: Shield, label: 'Admin',             cls: 'text-red-600 dark:text-red-400' },
}

export default function ApiDocs() {
  const [q, setQ] = useState('')
  const groups = useMemo(() => {
    const term = q.trim().toLowerCase()
    if (!term) return GROUPS
    return GROUPS.map((g) => ({ ...g, rows: g.rows.filter(([m, p, , d]) => `${m} ${g.prefix}${p} ${d} ${g.name}`.toLowerCase().includes(term)) })).filter((g) => g.rows.length)
  }, [q])
  const total = GROUPS.reduce((n, g) => n + g.rows.length, 0)

  return (
    <StaticPage eyebrow="Developers" title="API reference" subtitle={`${total} REST endpoints powering the CareerAI app. JSON in, JSON out.`} wide>
      <div className="grid md:grid-cols-3 gap-4 mb-10">
        <div className="card p-5">
          <p className="text-xs font-600 uppercase tracking-widest text-surface-400 mb-2">Base URL</p>
          <code className="text-sm text-navy-700 dark:text-navy-200 break-all">{API_URL}</code>
        </div>
        <div className="card p-5">
          <p className="text-xs font-600 uppercase tracking-widest text-surface-400 mb-2">Authentication</p>
          <p className="text-sm text-surface-600 dark:text-surface-300">Send <code className="text-navy-700 dark:text-navy-200">Authorization: Bearer &lt;token&gt;</code> using the token returned by login.</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-600 uppercase tracking-widest text-surface-400 mb-2">Responses</p>
          <p className="text-sm text-surface-600 dark:text-surface-300"><code>{'{ success, data, message }'}</code>. Errors use the same shape with a matching HTTP status (400, 401, 403, 404, 409, 429).</p>
        </div>
      </div>

      <div className="card p-5 mb-10 text-sm text-surface-600 dark:text-surface-300 leading-relaxed">
        <p className="font-display font-700 text-surface-900 dark:text-white mb-1.5">Rate limits</p>
        General API: 1000 requests / 15 min per IP · Auth endpoints: 40 / 15 min · AI endpoints (chat, roadmaps): 30 / min · Contact form: 8 / hour. Exceeding a limit returns <code>429</code>.
      </div>

      <div className="relative mb-8 max-w-md">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter endpoints… e.g. resume, POST, admin" className="input pl-9" aria-label="Filter endpoints" />
      </div>

      <div className="space-y-8">
        {groups.length === 0 && <p className="text-sm text-surface-500">No endpoints match “{q}”.</p>}
        {groups.map((g) => (
          <section key={g.name}>
            <h2 className="font-display text-lg font-700 text-surface-900 dark:text-white mb-3">{g.name} <span className="text-xs font-normal text-surface-400">{g.prefix || '/'}</span></h2>
            <div className="card divide-y divide-surface-100 dark:divide-surface-700/60 overflow-hidden">
              {g.rows.map(([method, path, access, desc]) => {
                const A = ACCESS[access]
                return (
                  <div key={method + path} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 px-4 py-3">
                    <div className="flex items-center gap-3 sm:w-[22rem] shrink-0 min-w-0">
                      <span className={clsx('text-2xs font-700 px-2 py-0.5 rounded w-14 text-center shrink-0', METHOD[method])}>{method}</span>
                      <code className="text-sm text-surface-800 dark:text-surface-100 truncate">{g.prefix}{path === '/' ? '' : path}</code>
                    </div>
                    <p className="text-sm text-surface-500 flex-1">{desc}</p>
                    <span className={clsx('inline-flex items-center gap-1 text-xs shrink-0', A.cls)}><A.icon size={12} /> {A.label}</span>
                  </div>
                )
              })}
            </div>
          </section>
        ))}
      </div>
    </StaticPage>
  )
}
