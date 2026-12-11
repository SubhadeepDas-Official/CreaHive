"use client"

import Image from "next/image"
import { useEffect, useState } from "react"
import { GALLERY_AUTO_MS, gallerySlides } from "@/features/landing-page/components/gallery/gallery-content"

/**
 * Coverflow of the showcase photos.
 * It advances on its own, and the two buttons move one card at a time.
 * This file is a Client Component because the visible card changes over time.
 */

// shift is a percent of that card's own width, so each one stays tucked
// under the card in front of it on every screen size.
const SLOT = {
  0: { shift: 0, scale: 1, z: 40 },
  1: { shift: 66, scale: 0.86, z: 30 },
  2: { shift: 127, scale: 0.74, z: 20 },
  3: { shift: 205, scale: 0.64, z: 10 },
} as const

export function GalleryCarousel() {
  const [active, setActive] = useState(2)
  const count = gallerySlides.length

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    if (media.matches) return

    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % count)
    }, GALLERY_AUTO_MS)

    return () => window.clearInterval(timer)
  }, [active, count])

  function step(direction: number) {
    setActive((current) => (current + direction + count) % count)
  }

  return (
    <div className="mt-10" aria-roledescription="carousel" aria-label="UGC content gallery">
      <div className="relative mx-auto w-full overflow-x-clip pb-8">
        <div className="relative h-[300px] sm:h-[420px] lg:h-[500px]">
          {gallerySlides.map((slide, index) => (
            <GalleryCard key={slide.src} slide={slide} index={index} active={active} count={count} />
          ))}
        </div>
      </div>
      <div className="mt-6 flex items-center justify-center gap-3">
        <ArrowButton label="Previous showcase" onClick={() => step(-1)} direction="left" />
        <ArrowButton label="Next showcase" onClick={() => step(1)} direction="right" />
      </div>
    </div>
  )
}

function GalleryCard({
  slide,
  index,
  active,
  count,
}: {
  slide: (typeof gallerySlides)[number]
  index: number
  active: number
  count: number
}) {
  const delta = wrapDelta(index - active, count)
  const distance = Math.abs(delta)
  // Seven cards stay on screen: the current one, plus three tucked behind on each side.
  if (distance > 3) return null
  const slot = SLOT[distance as 0 | 1 | 2 | 3]
  const nudge = Math.sign(delta) * slot.shift

  return (
    <article
      className="absolute top-1/2 left-1/2 aspect-[5/6] rounded-[28px] border border-white/80 bg-white/35 p-1.5 shadow-[0_10px_18px_rgba(24,20,40,0.16)] backdrop-blur-md transition-[height,transform] duration-500 ease-out"
      style={{
        height: `${slot.scale * 100}%`,
        zIndex: slot.z,
        transform: `translate(calc(-50% + ${nudge}%), -50%)`,
      }}
    >
      <div className="relative h-full w-full overflow-hidden rounded-[22px]">
        <Image src={slide.src} alt={slide.alt} fill className="object-cover" sizes="40vw" />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/30 via-white/5 to-white/15"
        />
        {slide.hasPlay ? <PlayMark /> : null}
      </div>
    </article>
  )
}

function wrapDelta(delta: number, count: number) {
  if (delta > count / 2) return delta - count
  if (delta < -count / 2) return delta + count
  return delta
}

function PlayMark() {
  return (
    <span className="absolute right-4 bottom-4 grid size-9 place-items-center rounded-full bg-white text-neutral-950 shadow-md">
      <svg viewBox="0 0 12 12" className="ml-0.5 size-3.5" aria-hidden>
        <path d="M2.2 1.2v9.6L10.6 6z" fill="currentColor" />
      </svg>
    </span>
  )
}

function ArrowButton({
  label,
  onClick,
  direction,
}: {
  label: string
  onClick: () => void
  direction: "left" | "right"
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="group relative grid size-11 place-items-center overflow-hidden rounded-full border border-neutral-800 bg-white text-neutral-950"
    >
      <span
        aria-hidden
        className="absolute inset-0 origin-center scale-0 rounded-full bg-neutral-950 transition-transform duration-200 ease-out group-hover:scale-100 group-focus-visible:scale-100 group-active:scale-100"
      />
      <svg viewBox="0 0 16 16" className="relative z-10 size-4 transition-colors duration-200 group-hover:text-white group-focus-visible:text-white group-active:text-white" aria-hidden>
        {direction === "left" ? (
          <path d="M10 3.5 5.5 8 10 12.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
        ) : (
          <path d="M6 3.5 10.5 8 6 12.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
        )}
      </svg>
    </button>
  )
}
