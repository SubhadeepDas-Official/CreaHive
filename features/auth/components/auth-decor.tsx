/** Hero backdrop for auth: grid, color spots, pluses, and small marks. No headline or cards. */

import type { CSSProperties } from "react"

const plusCells: Array<[number, number, "wide" | "narrow"]> = [
  [8, 3, "wide"],
  [4, 7, "wide"],
  [6, 6, "wide"],
  [2, 9, "wide"],
  [5, 13, "wide"],
  [4, 15, "wide"],
  [20, 2, "wide"],
  [22, 7, "wide"],
  [18, 11, "wide"],
  [21, 13, "wide"],
  [1, 4, "narrow"],
  [6, 4, "narrow"],
  [1, 8, "narrow"],
  [6, 8, "narrow"],
  [1, 11, "narrow"],
  [6, 11, "narrow"],
]

const spotColors = ["#c8f41b", "#d7a6ff", "#ffb3e0", "#8fd8ff"] as const

/** The spots that sit inside the first screen of the landing hero. */
const spots = Array.from({ length: 6 }, (_, index) => {
  const kind = index % 5 === 0 ? "patch" : index % 2 === 0 ? "bubble" : "dot"
  const size =
    kind === "dot" ? 7 + (index % 4) * 5 : kind === "bubble" ? 26 + (index % 5) * 18 : 54 + (index % 4) * 28
  return {
    kind,
    top: 40 + index * 170 + (index % 3) * 24,
    side: index % 2 === 0 ? "left" : "right",
    inset: 3 + ((index * 11) % 28),
    size,
    color: spotColors[index % spotColors.length],
  } as const
})

export function AuthDecor() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{ "--hero-grid": "56px" } as CSSProperties}
      aria-hidden
    >
      <div className="auth-hero-backdrop absolute inset-0" />
      {spots.map((spot) => (
        <span
          key={`${spot.kind}-${spot.top}`}
          className="absolute"
          style={spotStyle(spot)}
        />
      ))}
      <LimeBurst className="absolute top-[8%] left-[18%] h-12 w-16" />
      <InkDot className="absolute top-[22%] right-[8%] h-8 w-10" />
      <InkDot className="absolute bottom-[14%] left-[28%] h-6 w-8 -rotate-12" />
      {plusCells.map(([col, row, screen]) => (
        <span
          key={`${screen}-${col}-${row}`}
          className="hero-plus absolute z-[1]"
          data-screen={screen}
          style={{ "--plus-col": col, "--plus-row": row } as CSSProperties}
        />
      ))}
    </div>
  )
}

function spotStyle(spot: (typeof spots)[number]): CSSProperties {
  const opacity = spot.kind === "dot" ? 0.9 : spot.kind === "bubble" ? 0.55 : 0.42
  return {
    top: spot.top,
    [spot.side]: `${spot.inset}%`,
    width: spot.size,
    height: spot.kind === "patch" ? Math.round(spot.size * 0.72) : spot.size,
    borderRadius: spot.kind === "patch" ? "46% 54% 40% 60%" : "999px",
    background: spot.color,
    opacity,
    filter: spot.kind === "patch" ? "blur(12px)" : undefined,
    boxShadow: spot.kind === "bubble" ? "inset 0 0 0 6px rgba(255,255,255,0.35)" : undefined,
    zIndex: 1,
  }
}

function LimeBurst({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 70 48" className={className} aria-hidden>
      <g stroke="#C6F135" strokeWidth="7" strokeLinecap="round">
        <path d="M35 40 V16" />
        <path d="M18 36 28 16" />
        <path d="M52 36 42 16" />
      </g>
    </svg>
  )
}

function InkDot({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 36 28" className={className} aria-hidden>
      <path
        fill="#161616"
        d="M8 16c.2-5 4-8 8-6 1.2-4 6-5 8-.8 4-1.2 7 2.2 6 5.6 3.2.6 4.4 5 .6 7.2-1.4 3.4-6 4.2-9 2.2-2.4 2.4-7 2-9.2-1.2C8.6 21.4 7.6 18 8 16z"
      />
      <circle cx="30" cy="8" r="2.2" fill="#161616" />
    </svg>
  )
}
