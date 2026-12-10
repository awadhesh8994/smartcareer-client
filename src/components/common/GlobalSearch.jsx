import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, CornerDownLeft } from 'lucide-react'
import { getNavFor, EXTRA_SEARCH_ITEMS } from './navConfig'
import { useAuthStore } from '@store/authStore'
import clsx from 'clsx'

// Quick "go to page" search. Focus with Ctrl/Cmd + K, navigate with ↑ ↓ Enter, close with Esc.
export default function GlobalSearch() {
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const inputRef = useRef(null)
  const wrapRef = useRef(null)

  const all = useMemo(() => {
    const fromNav = getNavFor(user?.role).flatMap((s) => s.items.map((i) => ({ ...i, section: s.label })))
    const extras = user?.role === 'recruiter' ? EXTRA_SEARCH_ITEMS.filter((e) => e.href === '/notifications') : EXTRA_SEARCH_ITEMS
    return [...fromNav, ...extras]
  }, [user?.role])

  const results = useMemo(() => {
    const term = q.trim().toLowerCase()
    return (term ? all.filter((i) => `${i.label} ${i.section}`.toLowerCase().includes(term)) : all).slice(0, 7)
  }, [q, all])

  useEffect(() => setActive(0), [q])

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); inputRef.current?.focus(); setOpen(true) }
    }
    const onDown = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false) }
    window.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onDown)
    return () => { window.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onDown) }
  }, [])

  const go = (item) => { if (!item) return; navigate(item.href); setQ(''); setOpen(false); inputRef.current?.blur() }

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)) }
    else if (e.key === 'Enter') { e.preventDefault(); go(results[active]) }
    else if (e.key === 'Escape') { setOpen(false); inputRef.current?.blur() }
  }

  return (
    <div className="relative hidden sm:block flex-1 max-w-xs" ref={wrapRef}>
      <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400 pointer-events-none" />
      <input
        ref={inputRef}
        value={q}
        onChange={(e) => { setQ(e.target.value); setOpen(true) }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-label="Search pages"
        placeholder="Jump to page…"
        className="input text-xs py-1.5 h-8 pl-8 pr-12"
      />
      <kbd className="absolute right-2 top-1/2 -translate-y-1/2 text-2xs text-surface-400 border border-surface-200 dark:border-surface-600 rounded px-1 pointer-events-none">Ctrl K</kbd>

      {open && (
        <div className="absolute left-0 right-0 mt-1.5 card shadow-lifted z-50 py-1 overflow-hidden" role="listbox">
          {results.length === 0 && <p className="px-3 py-3 text-xs text-surface-400">No pages match “{q}”.</p>}
          {results.map((item, i) => {
            const Icon = item.icon
            return (
              <button
                key={item.href}
                role="option"
                aria-selected={i === active}
                onMouseEnter={() => setActive(i)}
                onClick={() => go(item)}
                className={clsx('w-full flex items-center gap-2.5 px-3 py-2 text-left text-sm transition-colors',
                  i === active ? 'bg-navy-50 dark:bg-navy-900/40 text-navy-700 dark:text-navy-200' : 'text-surface-700 dark:text-surface-300')}
              >
                <Icon size={14} className="shrink-0" />
                <span className="flex-1 truncate">{item.label}</span>
                <span className="text-2xs text-surface-400">{item.section}</span>
                {i === active && <CornerDownLeft size={11} className="text-surface-400" />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
