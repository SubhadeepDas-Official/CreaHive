import type { ReactNode } from "react"

/** Small icons for the creator opportunities bento. */

const lime = "#e3fb67"

export function CircleButton({ children, label }: { children: ReactNode; label: string }) {
  return (
    <span aria-label={label} className="grid size-10 place-items-center rounded-full bg-white text-neutral-950 shadow-sm">
      {children}
    </span>
  )
}

export function ChartLine() {
  return (
    <svg viewBox="0 0 220 120" className="absolute right-0 bottom-0 left-0 h-[7.25rem] w-full" aria-hidden>
      <defs>
        <linearGradient id="opportunity-chart-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={lime} stopOpacity="0.9" />
          <stop offset="48%" stopColor="#3a520c" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#000" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M0 92 C 34 94, 58 86, 92 58 S 124 28, 136 30 S 164 64, 220 50 L 220 120 L 0 120 Z"
        fill="url(#opportunity-chart-fill)"
      />
      <path
        d="M0 92 C 34 94, 58 86, 92 58 S 124 28, 136 30 S 164 64, 220 50"
        fill="none"
        stroke={lime}
        strokeWidth="2.6"
      />
      <circle cx="136" cy="30" r="5" fill="#fff" />
    </svg>
  )
}

export function BellIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-4" aria-hidden>
      <path
        d="M8 2.2a3.2 3.2 0 0 0-3.2 3.2v1.6c0 .5-.2 1-.5 1.4L3.2 10h9.6l-1.1-1.6a2 2 0 0 1-.5-1.4V5.4A3.2 3.2 0 0 0 8 2.2zM6.6 11.2a1.4 1.4 0 0 0 2.8 0"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
      />
    </svg>
  )
}

export function InfoIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-4" aria-hidden>
      <circle cx="8" cy="8" r="5.2" fill="none" stroke="currentColor" strokeWidth="1.3" />
      <path d="M8 7.2V11M8 5.2v.6" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  )
}

export function DocIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-4" aria-hidden>
      <rect x="3.2" y="2.4" width="9.6" height="11.2" rx="2" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <path d="M5.5 6.2h5M5.5 8.4h5M5.5 10.6h3" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  )
}

export function ChevronIcon() {
  return (
    <svg viewBox="0 0 12 12" className="size-3" aria-hidden>
      <path d="M3 4.5 6 7.5 9 4.5" fill="none" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  )
}

export function PlaneIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-4" aria-hidden>
      <path
        d="M2.5 8.2 13.5 3.2 8.8 13.2 7.4 9.2z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function CalendarIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
      <rect x="2.5" y="3.2" width="11" height="10" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <path d="M2.5 6.2h11M5.2 2.2v2M10.8 2.2v2" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  )
}

export function PlusIcon() {
  return (
    <svg viewBox="0 0 12 12" className="size-3" aria-hidden>
      <path d="M6 2.2v7.6M2.2 6h7.6" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  )
}

export function ClockIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-4 shrink-0" aria-hidden>
      <circle cx="8" cy="8" r="5.2" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <path d="M8 5.2V8l2 1.4" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  )
}

export function ArrowIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className ?? "size-3.5"} aria-hidden>
      <path d="M4 12 12 4M6 4h6v6" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  )
}
