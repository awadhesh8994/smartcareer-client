import { Link } from 'react-router-dom'
import { Sparkles, Github, Linkedin, Twitter, Mail } from 'lucide-react'

// Every link here points to a page that exists. Pages behind login redirect to /login first.
const FOOTER_LINKS = {
  Platform: [
    { label: 'Skill Assessment', to: '/assessment' },
    { label: 'Career Roadmap',   to: '/roadmap' },
    { label: 'Resume Builder',   to: '/resume' },
    { label: 'Mock Interview',   to: '/interview' },
    { label: 'AI Chatbot',       to: '/chatbot' },
  ],
  Community: [
    { label: 'Mentor Network', to: '/network' },
    { label: 'Forums',         to: '/network#forum' },
    { label: 'Leaderboard',    to: '/network#leaderboard' },
    { label: 'Resources',      to: '/resources' },
  ],
  Resources: [
    { label: 'Learning Hub',  to: '/learning' },
    { label: 'Documentation', to: '/docs' },
    { label: 'API Docs',      to: '/api-docs' },
    { label: 'Jobs',          to: '/jobs' },
  ],
  Company: [
    { label: 'About us', to: '/about' },
    { label: 'Contact',  to: '/contact' },
    { label: 'Privacy',  to: '/privacy' },
    { label: 'Terms',    to: '/terms' },
  ],
}

// Factual highlights (replaces unverifiable marketing numbers)
const HIGHLIGHTS = [
  { value: '10+',  label: 'Career fields supported' },
  { value: '12+',  label: 'Skill assessment domains' },
  { value: 'AI',   label: 'Mock interviews & mentor chat' },
  { value: 'Free', label: 'To get started' },
]

// Replace these with your real profiles
const SOCIALS = [
  { icon: Github,   href: 'https://github.com',           label: 'GitHub' },
  { icon: Linkedin, href: 'https://www.linkedin.com',     label: 'LinkedIn' },
  { icon: Twitter,  href: 'https://x.com',                label: 'X (Twitter)' },
]

export default function Footer() {
  return (
    <footer className="bg-surface-900 dark:bg-black text-surface-300">
      <div className="border-b border-surface-700/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {HIGHLIGHTS.map(({ value, label }) => (
              <div key={label} className="text-center">
                <div className="font-display text-3xl font-700 gradient-text mb-1">{value}</div>
                <div className="text-sm text-surface-400">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-10 lg:gap-12">
          <div className="col-span-2">
            <Link to="/" className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-xl gradient-brand-bg flex items-center justify-center"><Sparkles size={18} className="text-white" /></div>
              <span className="font-display text-xl font-700 text-white">Career<span className="gradient-text">AI</span></span>
            </Link>
            <p className="text-sm text-surface-400 leading-relaxed mb-6 max-w-xs">
              AI-driven career guidance for students and professionals — from skill discovery to your next big opportunity.
            </p>
            <div className="bg-surface-800 border border-surface-700 rounded-xl p-4 mb-6 max-w-sm">
              <div className="text-xs font-medium text-navy-300 mb-1.5 uppercase tracking-wider">Our Mission</div>
              <p className="text-sm text-surface-300 leading-relaxed">Make world-class career guidance accessible to everyone, powered by AI.</p>
            </div>
            <div className="flex items-center gap-3">
              {SOCIALS.map(({ icon: Icon, href, label }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}
                  className="w-9 h-9 rounded-lg bg-surface-800 border border-surface-700 flex items-center justify-center text-surface-400 hover:text-white hover:bg-surface-700 transition-all">
                  <Icon size={15} />
                </a>
              ))}
              <Link to="/contact" aria-label="Contact us"
                className="w-9 h-9 rounded-lg bg-surface-800 border border-surface-700 flex items-center justify-center text-surface-400 hover:text-white hover:bg-surface-700 transition-all">
                <Mail size={15} />
              </Link>
            </div>
          </div>

          {Object.entries(FOOTER_LINKS).map(([group, links]) => (
            <div key={group}>
              <h4 className="text-sm font-600 text-white mb-4">{group}</h4>
              <ul className="space-y-2.5">
                {links.map(({ label, to }) => (
                  <li key={label}>
                    <Link to={to} className="text-sm text-surface-400 hover:text-white transition-colors">{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-surface-700/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-surface-500">© {new Date().getFullYear()} CareerAI Platform. All rights reserved.</p>
          <div className="flex items-center gap-4 text-xs text-surface-500">
            <Link to="/privacy" className="hover:text-white">Privacy</Link>
            <Link to="/terms" className="hover:text-white">Terms</Link>
            <Link to="/contact" className="hover:text-white">Contact</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
