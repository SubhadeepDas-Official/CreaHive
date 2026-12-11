import type { ReactNode } from "react"

/** Line icons for the Platform Features callouts. */

const stroke = "#6d5ce0"

export function FeatureIcon({ name }: { name: string }) {
  return (
    <span className="grid size-11 place-items-center rounded-2xl border border-white bg-white/80 shadow-[0_8px_18px_rgba(120,110,190,0.18)]">
      <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
        {paths[name]}
      </svg>
    </span>
  )
}

const paths: Record<string, ReactNode> = {
  shield: (
    <>
      <path d="M12 3.2 5.5 6v5.6c0 3.6 2.6 6 6.5 7.4 3.9-1.4 6.5-3.8 6.5-7.4V6z" fill="none" stroke={stroke} strokeWidth="1.4" />
      <path d="M9 12.1 11 14l4-4.2" fill="none" stroke={stroke} strokeWidth="1.4" />
    </>
  ),
  sliders: (
    <>
      <path d="M4 8h10M18 8h2M4 16h2M10 16h10" fill="none" stroke={stroke} strokeWidth="1.4" />
      <circle cx="16" cy="8" r="2" fill="none" stroke={stroke} strokeWidth="1.4" />
      <circle cx="8" cy="16" r="2" fill="none" stroke={stroke} strokeWidth="1.4" />
    </>
  ),
  layers: (
    <path d="M12 4 4 8.5 12 13l8-4.5zM6 12.2 12 15.6l6-3.4M6 15.4 12 18.8l6-3.4" fill="none" stroke={stroke} strokeWidth="1.4" strokeLinejoin="round" />
  ),
  chart: (
    <>
      <path d="M5 19V9M10 19V5M15 19v-6M20 19V8" fill="none" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  card: (
    <>
      <rect x="3.5" y="6" width="17" height="12" rx="2" fill="none" stroke={stroke} strokeWidth="1.4" />
      <path d="M3.5 10h17" stroke={stroke} strokeWidth="1.4" />
    </>
  ),
  play: (
    <>
      <rect x="4" y="5" width="16" height="14" rx="3" fill="none" stroke={stroke} strokeWidth="1.4" />
      <path d="M10 9.2v5.6L15.2 12z" fill={stroke} />
    </>
  ),
}
