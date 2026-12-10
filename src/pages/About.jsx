import { Link } from 'react-router-dom'
import { Brain, Map, FileText, Mic, Briefcase, Users, MessageSquare, Library, Target, Heart, Zap, ArrowRight } from 'lucide-react'
import StaticPage from '@components/common/StaticPage'

const FEATURES = [
  { icon: Brain,         title: 'Skill assessments',    text: 'Domain quizzes across tech, business, design, finance and more — with instant scoring and gap analysis.' },
  { icon: Map,           title: 'AI career roadmaps',   text: 'A step-by-step plan to your target role, with milestones, resources and progress tracking.' },
  { icon: FileText,      title: 'Resume builder + ATS', text: 'Build a polished resume, check it against a job description, and improve bullet points with AI.' },
  { icon: Mic,           title: 'Mock interviews',      text: 'Practise role-specific questions and get scored, constructive feedback on every answer.' },
  { icon: Briefcase,     title: 'Job matching',         text: 'See openings ranked by how well they fit your skills, and track every application in one place.' },
  { icon: MessageSquare, title: 'AI career advisor',    text: 'A chat advisor that tailors its guidance to your field, goals and experience level.' },
  { icon: Users,         title: 'Mentors & community',  text: 'Request mentorship, join forum discussions, and see how you rank on the leaderboard.' },
  { icon: Library,       title: 'Curated resources',    text: 'A community-vetted library of courses, books and tools — submit your own for review.' },
]

const VALUES = [
  { icon: Target, title: 'Useful over flashy', text: 'Every feature exists to move you one step closer to a concrete career outcome.' },
  { icon: Heart,  title: 'For every field',    text: 'Not just software — law, healthcare, design, finance, education and beyond.' },
  { icon: Zap,    title: 'Honest AI',          text: 'AI suggests; you decide. We keep a human in the loop, and show you how we reach recommendations.' },
]

export default function About() {
  return (
    <StaticPage eyebrow="About us" title="Career guidance that meets you where you are" subtitle="CareerAI combines assessments, personalised roadmaps and AI coaching so students and professionals in any field can plan their next move with confidence." wide>
      <section className="grid md:grid-cols-3 gap-5 mb-16">
        {VALUES.map(({ icon: Icon, title, text }) => (
          <div key={title} className="card p-6">
            <div className="w-10 h-10 rounded-xl bg-navy-50 dark:bg-navy-900/40 flex items-center justify-center mb-4"><Icon size={18} className="text-navy-600 dark:text-navy-300" /></div>
            <h3 className="font-display text-lg font-700 text-surface-900 dark:text-white mb-1.5">{title}</h3>
            <p className="text-sm text-surface-600 dark:text-surface-400 leading-relaxed">{text}</p>
          </div>
        ))}
      </section>

      <section className="mb-16 max-w-3xl mx-auto text-center">
        <h2 className="font-display text-3xl font-700 text-surface-900 dark:text-white mb-4">Our mission</h2>
        <p className="text-md text-surface-600 dark:text-surface-400 leading-relaxed">
          Good career advice has always depended on who you know. We're building a platform where anyone — regardless of background or field — can understand their strengths, see a clear path forward, and practise the skills that get them hired.
        </p>
      </section>

      <section className="mb-16">
        <h2 className="font-display text-3xl font-700 text-surface-900 dark:text-white mb-8 text-center">Everything in one place</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="card p-5 hover:shadow-lifted hover:-translate-y-0.5 transition-all">
              <Icon size={20} className="text-teal-600 dark:text-teal-300 mb-3" />
              <h3 className="font-display text-base font-700 text-surface-900 dark:text-white mb-1">{title}</h3>
              <p className="text-sm text-surface-500 leading-relaxed">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-3xl gradient-brand-bg p-10 sm:p-14 text-center text-white shadow-glow">
        <h2 className="font-display text-3xl font-800 mb-3">Ready to plan your next move?</h2>
        <p className="text-white/85 mb-7 max-w-xl mx-auto">Create a free account, take a quick assessment, and get your personalised roadmap in minutes.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link to="/register" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-navy-700 font-600 hover:bg-surface-50 transition-all">Get started free <ArrowRight size={16} /></Link>
          <Link to="/contact" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/15 border border-white/30 font-medium hover:bg-white/25 transition-all">Talk to us</Link>
        </div>
      </section>
    </StaticPage>
  )
}
