import { useId } from 'react'
import clsx from 'clsx'

export function LogoMark({ size = 36, tone = 'gradient', className }) {
  const uid = useId().replace(/:/g, '')
  const light = tone === 'light'
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" role="img"
         aria-label="CareerAI logo" className={clsx('shrink-0', className)}>
      <defs>
        <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#2557C7" />
          <stop offset="1" stopColor="#0D9488" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="13" fill={light ? '#FFFFFF' : `url(#bg-${uid})`} />
      <path d="M33.96 15.64 A13 13 0 1 0 33.96 32.36" fill="none" strokeWidth="4.6"
            strokeLinecap="round" stroke={light ? `url(#bg-${uid})` : '#FFFFFF'} />
      <path d="M32.5 19.4 L34 22.5 L37.1 24 L34 25.5 L32.5 28.6 L31 25.5 L27.9 24 L31 22.5 Z"
            fill={light ? '#F59E0B' : '#FDE68A'} />
    </svg>
  )
}

export default function Logo({ size = 36, tone = 'gradient', wordmark = 'auto', className }) {
  const text = {
    auto:   { career: 'text-surface-900 dark:text-white', ai: 'gradient-text' },
    white:  { career: 'text-white', ai: 'text-white' },
    onDark: { career: 'text-white', ai: 'gradient-text-light' },
  }[wordmark]
  return (
    <span className={clsx('inline-flex items-center gap-2.5', className)}>
      <LogoMark size={size} tone={tone} />
      <span className={clsx('font-display font-800 tracking-tight leading-none', text.career)}
            style={{ fontSize: Math.round(size * 0.56) }}>
        Career<span className={text.ai}>AI</span>
      </span>
    </span>
  )
}