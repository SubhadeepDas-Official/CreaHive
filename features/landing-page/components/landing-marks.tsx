import type { CSSProperties } from "react"

import { InkSplat } from "@/features/landing-page/components/hero/hero-marks"

/** Gray pluses and black ink clouds for the page below the hero. They sit on the same 56px grid. */

type Side = "start" | "end"
type Screen = "wide" | "narrow"
type CloudShape = 0 | 1 | 2

type PlusMark = {
  col: number
  row: number
  screen: Screen
  side: Side
}

type CloudMark = PlusMark & {
  shape: CloudShape
  className: string
}

/** Continue the hero pluses downward, in the side margins, not through the cards. */
function pagePluses(): PlusMark[] {
  const marks: PlusMark[] = []
  for (let step = 0; step < 26; step += 1) {
    const row = 20 + step * 6
    marks.push({ col: (step % 3) + 1, row, screen: "wide", side: "start" })
    marks.push({ col: ((step + 1) % 3) + 1, row: row + 3, screen: "wide", side: "end" })
    if (step % 2 === 0) {
      marks.push({
        col: 0,
        row: row + 1,
        screen: "narrow",
        side: step % 4 === 0 ? "start" : "end",
      })
    }
  }
  return marks
}

const clouds: CloudMark[] = [
  { shape: 0, col: 1, row: 24, side: "end", screen: "wide", className: "h-6 w-8 -rotate-12" },
  { shape: 1, col: 1, row: 36, side: "start", screen: "wide", className: "h-11 w-14 rotate-6" },
  { shape: 2, col: 2, row: 48, side: "end", screen: "wide", className: "h-16 w-20 rotate-[16deg]" },
  { shape: 0, col: 2, row: 62, side: "start", screen: "wide", className: "h-8 w-11 -rotate-[20deg] -scale-x-100" },
  { shape: 1, col: 3, row: 74, side: "end", screen: "wide", className: "h-7 w-9 rotate-[38deg]" },
  { shape: 2, col: 1, row: 88, side: "start", screen: "wide", className: "h-12 w-16 -rotate-6" },
  { shape: 0, col: 2, row: 102, side: "end", screen: "wide", className: "h-5 w-7 rotate-12" },
  { shape: 1, col: 1, row: 116, side: "start", screen: "wide", className: "h-14 w-18 rotate-[8deg]" },
  { shape: 2, col: 2, row: 130, side: "end", screen: "wide", className: "h-9 w-12 -rotate-[14deg]" },
  { shape: 0, col: 1, row: 144, side: "start", screen: "wide", className: "h-10 w-14 rotate-[22deg]" },
  { shape: 1, col: 2, row: 158, side: "end", screen: "wide", className: "h-6 w-8 -rotate-3" },
  { shape: 0, col: 0, row: 30, side: "end", screen: "narrow", className: "h-5 w-7 rotate-12" },
  { shape: 2, col: 0, row: 54, side: "start", screen: "narrow", className: "h-8 w-10 -rotate-6" },
  { shape: 1, col: 0, row: 80, side: "end", screen: "narrow", className: "h-6 w-8 rotate-[18deg]" },
  { shape: 0, col: 0, row: 108, side: "start", screen: "narrow", className: "h-5 w-7 -rotate-12" },
  { shape: 2, col: 0, row: 134, side: "end", screen: "narrow", className: "h-7 w-9 rotate-6" },
]

/** Page-wide copies of the hero plus and the black ink cloud. */
export function LandingMarks() {
  return (
    <div className="landing-marks" aria-hidden>
      {pagePluses().map((mark) => (
        <span
          key={`plus-${mark.screen}-${mark.side}-${mark.row}`}
          className="landing-mark hero-plus absolute"
          data-screen={mark.screen}
          data-side={mark.side}
          style={{ "--plus-col": mark.col, "--plus-row": mark.row } as CSSProperties}
        />
      ))}
      {clouds.map((mark) => (
        <span
          key={`cloud-${mark.screen}-${mark.side}-${mark.row}`}
          className="landing-mark landing-cloud"
          data-screen={mark.screen}
          data-side={mark.side}
          style={{ "--mark-col": mark.col, "--mark-row": mark.row } as CSSProperties}
        >
          <InkCloud shape={mark.shape} className={mark.className} />
        </span>
      ))}
    </div>
  )
}

function InkCloud({ shape, className }: { shape: CloudShape; className: string }) {
  if (shape === 0) return <InkSplat className={className} />
  if (shape === 1) return <WideCloud className={className} />
  return <TallCloud className={className} />
}

function WideCloud({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 48 28" className={className} aria-hidden>
      <path
        fill="#161616"
        d="M6 16c.4-6 7-10 13-7 2-5 9-6 12-.6 6-1.4 11 3 9 8 4 .8 5.2 6.2.4 8.8-2 4-8 5-12 2.4-3.2 3-9.4 2.4-12.2-1.4C10 24.4 5.4 20 6 16z"
      />
      <circle cx="8" cy="8" r="2.4" fill="#161616" />
    </svg>
  )
}

function TallCloud({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 34 40" className={className} aria-hidden>
      <path
        fill="#161616"
        d="M14 6c4.2-4 10.4-2.2 12 3.2 5.2-.8 9.4 4 7.2 9.2 3.4 2.2 3.2 8.2-1.2 10.4-1.6 5.4-8.6 7-13.2 3.6-5.2 2.6-11.2-1.2-10.2-7.2-4.4-1.2-6.4-7.2-3-11.4C7.6 10 10.2 6.4 14 6z"
      />
      <circle cx="28" cy="8" r="2" fill="#161616" />
      <circle cx="7" cy="30" r="1.6" fill="#161616" />
    </svg>
  )
}
