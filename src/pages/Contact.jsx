import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, Clock, MessageSquare, CheckCircle2, Send, Loader2 } from 'lucide-react'
import StaticPage from '@components/common/StaticPage'
import { contactService } from '@services/index'
import { useAuthStore } from '@store/authStore'
import toast from 'react-hot-toast'
import clsx from 'clsx'

const SUBJECTS = ['General enquiry', 'Technical support', 'Recruiter / partnerships', 'Report a problem', 'Feedback']
const SUPPORT_EMAIL = 'hello@careerai.dev'

export default function Contact() {
  const { user } = useAuthStore()
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', subject: SUBJECTS[0], message: '' })
  const [errors, setErrors] = useState({})
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)

  const set = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); if (errors[k]) setErrors((x) => ({ ...x, [k]: '' })) }

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Please enter your name'
    if (!form.email.trim()) e.email = 'Please enter your email'
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'That email doesn’t look right'
    if (form.message.trim().length < 10) e.message = 'Please write at least 10 characters'
    setErrors(e)
    return !Object.keys(e).length
  }

  const submit = async (ev) => {
    ev.preventDefault()
    if (!validate()) return
    setSending(true)
    try {
      await contactService.send(form)
      setSent(true)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not send your message. Please try again.')
    } finally { setSending(false) }
  }

  const field = 'block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5'

  return (
    <StaticPage eyebrow="Contact" title="We'd love to hear from you" subtitle="Questions, feedback or partnership ideas? Send us a note and we'll reply as soon as we can." wide>
      <div className="grid lg:grid-cols-5 gap-8">
        <aside className="lg:col-span-2 space-y-4">
          {[
            { icon: Mail,          title: 'Email',          text: SUPPORT_EMAIL, href: `mailto:${SUPPORT_EMAIL}` },
            { icon: Clock,         title: 'Response time',  text: 'Usually within 1–2 business days' },
            { icon: MessageSquare, title: 'Looking for help?', text: 'Browse the documentation', to: '/docs' },
          ].map(({ icon: Icon, title, text, href, to }) => (
            <div key={title} className="card p-5 flex gap-4">
              <div className="w-10 h-10 rounded-xl bg-navy-50 dark:bg-navy-900/40 flex items-center justify-center shrink-0"><Icon size={18} className="text-navy-600 dark:text-navy-300" /></div>
              <div>
                <p className="font-display text-sm font-700 text-surface-900 dark:text-white">{title}</p>
                {href ? <a href={href} className="text-sm text-navy-600 dark:text-navy-300 hover:underline">{text}</a>
                  : to ? <Link to={to} className="text-sm text-navy-600 dark:text-navy-300 hover:underline">{text} →</Link>
                  : <p className="text-sm text-surface-500">{text}</p>}
              </div>
            </div>
          ))}
        </aside>

        <div className="lg:col-span-3 card p-6 sm:p-8">
          {sent ? (
            <div className="text-center py-10" role="status">
              <div className="w-16 h-16 rounded-2xl gradient-brand-bg flex items-center justify-center mx-auto mb-5"><CheckCircle2 size={30} className="text-white" /></div>
              <h2 className="font-display text-2xl font-700 text-surface-900 dark:text-white mb-2">Message sent!</h2>
              <p className="text-sm text-surface-500 mb-6">Thanks for reaching out — we'll reply to <strong className="text-surface-700 dark:text-surface-300">{form.email}</strong> soon.</p>
              <button className="btn-outline px-6 py-2.5" onClick={() => { setSent(false); setForm((f) => ({ ...f, message: '' })) }}>Send another message</button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="c-name" className={field}>Your name</label>
                  <input id="c-name" value={form.name} onChange={set('name')} className={clsx('input', errors.name && 'border-red-400')} autoComplete="name" />
                  {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
                </div>
                <div>
                  <label htmlFor="c-email" className={field}>Email</label>
                  <input id="c-email" type="email" value={form.email} onChange={set('email')} className={clsx('input', errors.email && 'border-red-400')} autoComplete="email" />
                  {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
                </div>
              </div>
              <div>
                <label htmlFor="c-subject" className={field}>Topic</label>
                <select id="c-subject" value={form.subject} onChange={set('subject')} className="input">{SUBJECTS.map((s) => <option key={s}>{s}</option>)}</select>
              </div>
              <div>
                <label htmlFor="c-msg" className={field}>Message</label>
                <textarea id="c-msg" rows={6} maxLength={4000} value={form.message} onChange={set('message')} placeholder="How can we help?" className={clsx('input resize-none', errors.message && 'border-red-400')} />
                <div className="flex justify-between mt-1">
                  <p className="text-xs text-red-500">{errors.message}</p>
                  <p className="text-xs text-surface-400">{form.message.length}/4000</p>
                </div>
              </div>
              <button type="submit" disabled={sending} className="btn-primary w-full py-3 rounded-xl text-base">
                {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />} {sending ? 'Sending…' : 'Send message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </StaticPage>
  )
}
