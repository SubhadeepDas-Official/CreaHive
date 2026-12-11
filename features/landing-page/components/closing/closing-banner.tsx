"use client"

import type { PointerEvent, ReactNode } from "react"

/**
 * Closing campaign card. Hovering fades in a soft vertical wash
 * that is one tone deeper than the card. The wash trails the pointer.
 */

const stripes = [
  "repeating-linear-gradient(90deg, rgba(255,255,255,0.42) 0px, rgba(255,255,255,0.42) 9px, rgba(255,255,255,0) 9px, rgba(255,255,255,0) 10px)",
  "linear-gradient(105deg, #f7f5ff 0%, #e4dcff 46%, #c9b6ff 100%)",
].join(",")

export function ClosingBanner({ children }: { children: ReactNode }) {
  function place(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty("--spot-x", `${event.clientX - box.left}px`)
  }

  return (
    <div
      className="closing-banner relative overflow-hidden rounded-[1.7rem] px-6 py-9 shadow-[0_22px_50px_rgba(150,130,220,0.16)] sm:px-10 sm:py-11 md:px-12"
      style={{ backgroundImage: stripes }}
      onPointerEnter={place}
      onPointerMove={place}
    >
      <div className="banner-glow pointer-events-none absolute inset-0" aria-hidden />
      <div className="relative z-10">{children}</div>
      <style>{spotlight}</style>
    </div>
  )
}

const spotlight = `
@property --spot-x {
  syntax: "<length>";
  inherits: true;
  initial-value: 50%;
}
.closing-banner { --spot-x: 50%; }
.banner-glow {
  background: linear-gradient(105deg, #e8dcfb 0%, #d0c0f6 46%, #b096f0 100%);
  opacity: 0;
  -webkit-mask-image: linear-gradient(90deg, transparent 0%, rgba(0, 0, 0, 0.28) 24%, #000 50%, rgba(0, 0, 0, 0.28) 76%, transparent 100%);
  mask-image: linear-gradient(90deg, transparent 0%, rgba(0, 0, 0, 0.28) 24%, #000 50%, rgba(0, 0, 0, 0.28) 76%, transparent 100%);
  -webkit-mask-size: 220px 100%;
  mask-size: 220px 100%;
  -webkit-mask-position: calc(var(--spot-x) - 110px) 0;
  mask-position: calc(var(--spot-x) - 110px) 0;
  -webkit-mask-repeat: no-repeat;
  mask-repeat: no-repeat;
  transition: opacity 0.55s ease, --spot-x 1.05s ease;
}
.closing-banner:hover .banner-glow {
  opacity: 1;
  transition: opacity 1.15s ease 0.2s, --spot-x 1.05s ease;
}
`
