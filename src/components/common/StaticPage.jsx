import { useEffect } from 'react'

// Shared hero + container for public content pages (About, Docs, Legal, …).
export default function StaticPage({ title, subtitle, eyebrow, children, wide = false }) {
  useEffect(() => {
    const prev = document.title
    document.title = `${title} — CareerAI`
    return () => { document.title = prev }
  }, [title])

  return (
    <div className="pt-16">
      <section className="relative overflow-hidden border-b border-surface-200 dark:border-surface-700 bg-gradient-to-b from-navy-50/80 to-surface-50 dark:from-navy-900/20 dark:to-surface-900">
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-navy-500/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-teal-500/10 blur-3xl pointer-events-none" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 py-14 sm:py-20 text-center">
          {eyebrow && <p className="text-xs font-600 uppercase tracking-widest text-teal-700 dark:text-teal-300 mb-3">{eyebrow}</p>}
          <h1 className="font-display text-4xl sm:text-5xl font-800 text-surface-900 dark:text-white mb-4 text-balance">{title}</h1>
          {subtitle && <p className="text-md text-surface-600 dark:text-surface-400 max-w-2xl mx-auto text-balance">{subtitle}</p>}
        </div>
      </section>
      <div className={`${wide ? 'max-w-6xl' : 'max-w-4xl'} mx-auto px-4 sm:px-6 py-12 sm:py-16`}>{children}</div>
    </div>
  )
}
