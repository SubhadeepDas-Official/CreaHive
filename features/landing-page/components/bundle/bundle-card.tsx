"use client"

import { bundles } from "@/features/landing-page/components/bundle/bundle-content"
import { usePointerTilt } from "@/hooks/use-pointer-tilt"

/** One gradient package card. A mouse hover tilts it toward the cursor. */

type Bundle = (typeof bundles)[number]

const dots = [
  [12, 4],
  [18, 4],
  [24, 4],
  [30, 4],
  [36, 4],
  [42, 4],
  [12, 10],
  [18, 10],
  [24, 10],
  [30, 10],
  [36, 10],
  [42, 10],
  [12, 16],
  [18, 16],
  [24, 16],
  [30, 16],
  [36, 16],
  [42, 16],
  [18, 22],
  [24, 22],
  [30, 22],
  [36, 22],
  [42, 22],
  [24, 28],
  [30, 28],
  [36, 28],
  [42, 28],
  [36, 34],
  [42, 34],
] as const

export function BundleCard({ bundle }: { bundle: Bundle }) {
  const { tiltTo, resetTilt, style } = usePointerTilt()

  return (
    <article
      className="relative flex h-[340px] flex-col justify-end overflow-hidden rounded-[28px] px-6 pt-6 pb-7 text-white sm:px-7 md:h-[520px]"
      style={{ ...style, background: bundle.background, boxShadow: bundle.shadow }}
      onPointerMove={tiltTo}
      onPointerLeave={resetTilt}
    >
      <DotCluster />
      <h3 className="text-[clamp(1.6rem,2vw,2.25rem)] leading-[1.05] font-light tracking-[-0.03em]">
        {bundle.title[0]}
        <br />
        {bundle.title[1]}
      </h3>
      <p className="mt-3 text-[13px] leading-snug text-white/85 sm:text-sm">
        {bundle.body[0]}
        <br />
        {bundle.body[1]}
      </p>
    </article>
  )
}

function DotCluster() {
  return (
    <svg viewBox="0 0 48 42" className="absolute top-5 right-5 size-14 sm:size-16" aria-hidden>
      {dots.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="1.35" fill="white" />
      ))}
    </svg>
  )
}
