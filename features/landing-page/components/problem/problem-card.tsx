"use client"

import Image from "next/image"
import { cn } from "cn"
import { LimeScribble } from "@/features/landing-page/components/hero/hero-marks"
import { problemCards } from "@/features/landing-page/constants"
import { usePointerTilt } from "@/hooks/use-pointer-tilt"

/** One tile in the problem grid. A mouse hover tilts the card toward the cursor. */

type ProblemCardData = (typeof problemCards)[number]

export function ProblemCard({ card }: { card: ProblemCardData }) {
  const isTitle = "title" in card
  const wash = "wash" in card ? card.wash : undefined
  const isGlass = "glass" in card && card.glass
  const { tiltTo, resetTilt, style } = usePointerTilt()

  return (
    <article
      className={cn(
        "relative aspect-square w-full overflow-hidden rounded-[28px] border border-white/80 @container",
        isGlass
          ? "border-white/70 bg-transparent shadow-[inset_0_1px_0_rgba(255,255,255,0.75),inset_0_0_24px_rgba(255,255,255,0.28)]"
          : "shadow-[inset_0_1px_0_rgba(255,255,255,0.95),inset_0_0_0_1px_rgba(255,255,255,0.45),0_12px_32px_rgba(80,60,120,0.06)]",
        !isGlass &&
          (wash === "green"
            ? "bg-[linear-gradient(160deg,rgba(255,255,255,0.72)_18%,rgba(228,247,196,0.72)_100%)]"
            : wash === "purple"
              ? "bg-[linear-gradient(160deg,rgba(255,255,255,0.7)_12%,rgba(176,92,255,0.86)_100%)]"
              : wash === "neon"
                ? "bg-[linear-gradient(160deg,rgba(255,255,255,0.68)_12%,rgba(180,255,70,0.92)_100%)]"
                : "bg-white/60"),
      )}
      style={style}
      onPointerMove={tiltTo}
      onPointerLeave={resetTilt}
    >
      {"eyebrow" in card ? <BottomWhiteWash /> : null}
      {isTitle ? <TitleFace title={card.title} /> : <StoryFace card={card} />}
    </article>
  )
}

function TitleFace({ title }: { title: string }) {
  const [first, second, third] = title.split("\n")

  return (
    <div className="flex h-full flex-col justify-center px-[8%] py-[8%]">
      <h2 className="text-[14.5cqw] leading-[0.9] font-extrabold tracking-[-0.045em] text-neutral-950">
        <span className="block">{first}</span>
        <span className="relative block w-fit">
          {second}
          <TickMarks />
        </span>
        <span className="block">{third}</span>
      </h2>
      <LimeScribble className="mt-[6cqw] h-[14cqw] w-[62cqw]" />
    </div>
  )
}

function TickMarks() {
  return (
    <svg viewBox="0 0 36 28" className="absolute top-[0.12em] left-[calc(100%+0.12em)] h-[0.55em] w-[0.75em]" aria-hidden>
      <path
        d="M8 20 12 8M18 22l5-12M28 18l5-10"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  )
}

/** White wash on the For Brands and For Creators cards: solid at the bottom, gone by the middle. */
function BottomWhiteWash() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(255,255,255,0.96)_0%,rgba(255,255,255,0.72)_22%,rgba(255,255,255,0)_50%)]"
    />
  )
}

function StoryFace({ card }: { card: Exclude<ProblemCardData, { title: string }> }) {
  return (
    <div className="relative z-10 flex h-full flex-col p-[7%]">
      {"eyebrow" in card ? <Eyebrow label={card.eyebrow} /> : null}
      <p className="max-w-[96%] text-[7.6cqw] leading-[1.12] font-semibold tracking-[-0.02em] text-neutral-950">
        {card.text}
      </p>
      <div className="relative mt-[3cqw] min-h-0 flex-1">
        <Image
          src={card.icon}
          alt={card.iconAlt}
          fill
          sizes="(min-width: 1024px) 220px, 70vw"
          className="object-contain object-right-bottom"
        />
      </div>
    </div>
  )
}

function Eyebrow({ label }: { label: string }) {
  const isBrand = label === "For Brands"

  return (
    <p className="mb-[3cqw] inline-flex w-fit items-center gap-1.5 self-start rounded-full bg-[#dff56a] px-[2.4cqw] py-[1cqw] text-[3.5cqw] font-semibold text-neutral-950">
      {isBrand ? <StoreIcon /> : <PersonIcon />}
      {label}
    </p>
  )
}

function StoreIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-[1.15em]" aria-hidden>
      <path fill="currentColor" d="M2 6.5 3.2 3h9.6L14 6.5V8H2V6.5zm1 2.5h10v4.2H3V9z" />
    </svg>
  )
}

function PersonIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-[1.15em]" aria-hidden>
      <circle cx="8" cy="5" r="2.2" fill="currentColor" />
      <path fill="currentColor" d="M3.5 13c.6-2.2 2.3-3.2 4.5-3.2S12 10.8 12.5 13H3.5z" />
    </svg>
  )
}
