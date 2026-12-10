import StaticPage from './StaticPage'

// Renders numbered legal sections with a sticky table of contents.
export default function LegalDoc({ title, subtitle, updated, sections }) {
  return (
    <StaticPage eyebrow="Legal" title={title} subtitle={subtitle} wide>
      <div className="grid lg:grid-cols-4 gap-10">
        <nav className="hidden lg:block" aria-label="On this page">
          <div className="sticky top-24 space-y-1">
            <p className="text-xs font-600 uppercase tracking-widest text-surface-400 mb-2">On this page</p>
            {sections.map((s, i) => (
              <a key={s.id} href={`#${s.id}`} className="block text-sm text-surface-600 dark:text-surface-400 hover:text-navy-600 dark:hover:text-navy-300 py-1">
                {i + 1}. {s.title}
              </a>
            ))}
          </div>
        </nav>

        <article className="lg:col-span-3 space-y-10">
          <p className="text-sm text-surface-500">Last updated: {updated}</p>
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} className="scroll-mt-24">
              <h2 className="font-display text-xl font-700 text-surface-900 dark:text-white mb-3">{i + 1}. {s.title}</h2>
              <div className="space-y-3 text-sm text-surface-600 dark:text-surface-300 leading-relaxed">
                {s.body.map((b, j) => Array.isArray(b)
                  ? <ul key={j} className="list-disc pl-5 space-y-1.5">{b.map((li, k) => <li key={k}>{li}</li>)}</ul>
                  : <p key={j}>{b}</p>)}
              </div>
            </section>
          ))}
        </article>
      </div>
    </StaticPage>
  )
}
