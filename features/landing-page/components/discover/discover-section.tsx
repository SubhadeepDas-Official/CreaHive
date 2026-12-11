import Link from "next/link"
import { LimeScribble } from "@/features/landing-page/components/hero/hero-marks"
import { DiscoverFan } from "@/features/landing-page/components/discover/discover-fan"
import { discoverFilters } from "@/features/landing-page/components/discover/discover-content"
import { routes } from "@/config/routes"

/** Fourth homepage section: a fan of creator cards from the design. */

export function DiscoverSection() {
  return (
    <section id="discover" className="bg-[#f7f3fc] px-6 py-16 sm:px-10 lg:px-14">
      <header className="mx-auto max-w-[36rem] text-center">
        <h2 className="inline-flex flex-col items-center gap-0 text-[clamp(2.2rem,4.4vw,3.4rem)] leading-none font-extrabold tracking-[-0.045em] text-neutral-950">
          <span className="relative">
            <HeadingSpark className="absolute -top-4 -left-8" />
            Discover
          </span>
          <span className="relative -mt-[0.28em] text-[1.35em] text-[#bbfa05]">
            Creators
            <LimeScribble className="absolute -right-2 -bottom-7 h-9 w-[15.75rem] max-w-none" />
          </span>
        </h2>
        <p className="mt-10 text-[15px] leading-relaxed text-neutral-500">
          Find the right creators for your next campaign.
          <br />
          Filter by niche, audience, performance and more.
        </p>
      </header>

      <div className="mx-auto mt-8 flex max-w-[920px] flex-wrap items-center justify-center gap-2 rounded-full bg-white px-3 py-2 shadow-[0_10px_30px_rgba(80,60,120,0.06)]">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 px-3 py-1.5 text-[13px] font-semibold text-neutral-800">
          <SlidersIcon />
          Filters
        </span>
        {discoverFilters.map((label) => (
          <span
            key={label}
            className="inline-flex items-center gap-1 rounded-full border border-neutral-200 px-3 py-1.5 text-[13px] text-neutral-700"
          >
            {label}
            <Chevron />
          </span>
        ))}
        <span className="px-2 text-[13px] text-neutral-500">Clear All</span>
      </div>

      <DiscoverFan />

      <div className="mt-8 flex justify-center">
        <Link
          href={routes.findCreators}
          className="relative inline-flex h-12 items-center rounded-full bg-neutral-950 px-6 text-[15px] font-semibold text-white"
        >
          Find Your Creator
          <span aria-hidden className="ml-2">
            →
          </span>
          <LimeScribble className="absolute -right-6 -bottom-3 h-4 w-16" />
        </Link>
      </div>
    </section>
  )
}

function HeadingSpark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 32" className={`size-9 ${className ?? ""}`} aria-hidden>
      <path
        d="M6 22 12 8M16 26 18 10M26 24 30 8M34 20l6-8"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  )
}

function SlidersIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
      <path d="M2 4h12M2 8h12M2 12h12" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="5" cy="4" r="1.3" fill="white" stroke="currentColor" />
      <circle cx="10" cy="8" r="1.3" fill="white" stroke="currentColor" />
      <circle cx="7" cy="12" r="1.3" fill="white" stroke="currentColor" />
    </svg>
  )
}

function Chevron() {
  return (
    <svg viewBox="0 0 12 12" className="size-3 text-neutral-400" aria-hidden>
      <path d="M3 4.5 6 7.5 9 4.5" fill="none" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  )
}
