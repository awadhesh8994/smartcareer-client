import {
  LayoutDashboard, Brain, Map, BookOpen, FileText, BarChart3, MessageSquare,
  Library, Shield, Briefcase, Mic, Users, Bell, User, Building2,
} from 'lucide-react'

export const STUDENT_NAV = [
  {
    label: 'Main',
    items: [
      { icon: LayoutDashboard, label: 'Dashboard',  href: '/dashboard' },
      { icon: Brain,           label: 'Assessment', href: '/assessment' },
      { icon: Map,             label: 'Roadmap',    href: '/roadmap' },
      { icon: BookOpen,        label: 'Learning',   href: '/learning' },
    ],
  },
  {
    label: 'Career Tools',
    items: [
      { icon: FileText,  label: 'Resume Builder', href: '/resume' },
      { icon: Briefcase, label: 'Jobs',           href: '/jobs',      badge: 'New' },
      { icon: Mic,       label: 'Mock Interview', href: '/interview', badge: 'AI' },
    ],
  },
  {
    label: 'Community',
    items: [
      { icon: Users,     label: 'Network',    href: '/network' },
      { icon: Library,   label: 'Resources',  href: '/resources' },
    ],
  },
  {
    label: 'Insights',
    items: [
      { icon: BarChart3,     label: 'Analytics',  href: '/analytics' },
      { icon: MessageSquare, label: 'AI Chatbot', href: '/chatbot', badge: 'AI' },
    ],
  },
]

export const ADMIN_NAV = [
  { label: 'Admin', items: [{ icon: Shield, label: 'Admin Panel', href: '/admin' }] },
  {
    label: 'Student Tools',
    items: [
      { icon: LayoutDashboard, label: 'Dashboard',  href: '/dashboard' },
      { icon: Brain,           label: 'Assessment', href: '/assessment' },
      { icon: Map,             label: 'Roadmap',    href: '/roadmap' },
      { icon: BookOpen,        label: 'Learning',   href: '/learning' },
      { icon: FileText,        label: 'Resume',     href: '/resume' },
      { icon: Briefcase,       label: 'Jobs',       href: '/jobs' },
      { icon: Mic,             label: 'Interview',  href: '/interview' },
      { icon: Users,           label: 'Network',    href: '/network' },
      { icon: BarChart3,       label: 'Analytics',  href: '/analytics' },
      { icon: MessageSquare,   label: 'AI Chatbot', href: '/chatbot' },
      { icon: Library,         label: 'Resources',  href: '/resources' },
    ],
  },
]

export const RECRUITER_NAV = [
  { label: 'Recruiter', items: [{ icon: Building2, label: 'Dashboard', href: '/recruiter' }] },
]

// Extra destinations that are reachable from search but not shown in the sidebar
export const EXTRA_SEARCH_ITEMS = [
  { icon: User, label: 'My Profile',     href: '/profile',       section: 'Account' },
  { icon: Bell, label: 'Notifications',  href: '/notifications', section: 'Account' },
]

export const getNavFor = (role) =>
  role === 'admin' ? ADMIN_NAV : role === 'recruiter' ? RECRUITER_NAV : STUDENT_NAV
