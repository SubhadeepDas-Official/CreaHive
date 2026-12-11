import type { CSSProperties } from "react"
import Image from "next/image"

/** Small drawn marks from the hero: lime burst, scribble, ink spot, cursor, and grid pluses. */

/** Grid crossings for the pluses. Wide spots suit the desktop hero; narrow spots sit in the phone gaps. */
const heroPlusCells: Array<[number, number, "wide" | "narrow"]> = [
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

/** Soft gray pluses on hero grid crossings. Positions use the same 56px grid as the backdrop. */
export function HeroGridPluses() {
  return (
    <div className="pointer-events-none absolute inset-0 z-[1]" aria-hidden>
      {heroPlusCells.map(([col, row, screen]) => (
        <span
          key={`${screen}-${col}-${row}`}
          className="hero-plus absolute"
          data-screen={screen}
          style={{ "--plus-col": col, "--plus-row": row } as CSSProperties}
        />
      ))}
    </div>
  )
}

export function LimeSpark({ className }: { className?: string }) {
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

/** The shared neon underline. Every landing scribble uses this one file. */
export function LimeScribble({ className }: { className?: string }) {
  return (
    <Image
      src="/marketing/neon-line.png"
      alt=""
      width={1024}
      height={341}
      className={`pointer-events-none object-contain ${className ?? ""}`}
    />
  )
}

export function InkSplat({ className }: { className?: string }) {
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

/** The purple pointer beside the brand pill. */
export function PurpleCursor({ className }: { className?: string }) {
  return (
    <Image
      src="/marketing/hero-cursor.png"
      alt=""
      width={1024}
      height={899}
      className={`pointer-events-none object-contain ${className ?? ""}`}
    />
  )
}
