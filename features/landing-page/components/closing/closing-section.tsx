import Link from "next/link"
import { BrandMark } from "@/features/landing-page/components/brand-mark"

import { closingBanner, closingLinks } from "@/features/landing-page/components/closing/closing-content"
import { ClosingBanner } from "@/features/landing-page/components/closing/closing-banner"
import { ClosingWordmark } from "@/features/landing-page/components/closing/closing-wordmark"

/** Last homepage section: the striped banner, footer links, and wordmark. */

const ink = "#1b1438"
const muted = "#7a748f"
const purple = "#6456fb"

export function ClosingSection() {
  return (
    <section id="get-started" className="overflow-hidden bg-white pt-16">
      <div className="mx-auto w-[90vw]">
        <ClosingBanner>
          <h2
            className="text-[clamp(1.7rem,3.1vw,2.65rem)] leading-[1.12] font-bold tracking-tight"
            style={{ color: ink }}
          >
            {closingBanner.titleLead}
            <br />
            {closingBanner.titleRest}
          </h2>
          <p className="mt-3 text-sm" style={{ color: muted }}>
            {closingBanner.body}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={closingBanner.campaignHref}
              className="inline-flex h-10 items-center gap-2 rounded-full px-5 text-sm font-medium text-white"
              style={{ background: purple }}
            >
              {closingBanner.campaign}
              <Arrow />
            </Link>
            <Link
              href={closingBanner.creatorHref}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-white px-5 text-sm font-medium shadow-[0_8px_18px_rgba(120,100,190,0.12)]"
              style={{ color: ink }}
            >
              {closingBanner.creator}
              <Arrow />
            </Link>
          </div>
        </ClosingBanner>

        <div className="relative z-10 mt-12 border-t border-[#efeaf8] pt-8">
          <div className="flex flex-col items-start gap-8 sm:flex-row sm:items-center sm:justify-between">
            <BrandMark size={64} />
            <nav aria-label="Footer" className="flex flex-wrap gap-x-12 gap-y-6 sm:gap-x-16">
              {closingLinks.map((column) => (
                <ul key={column[0].label} className="space-y-2.5">
                  {column.map((item) => (
                    <li key={item.label}>
                      <Link href={item.href} className="text-[13px]" style={{ color: "#4c4668" }}>
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              ))}
            </nav>
            <div className="flex gap-2.5">
              <SocialMark name="instagram" />
              <SocialMark name="facebook" />
              <SocialMark name="youtube" />
            </div>
          </div>
        </div>
      </div>

      <ClosingWordmark />
    </section>
  )
}

function Arrow() {
  return (
    <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
      <path
        d="M3 8h10M9 4l4 4-4 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function SocialMark({ name }: { name: "instagram" | "facebook" | "youtube" }) {
  return (
    <span className="group relative grid size-9 place-items-center overflow-hidden rounded-full border border-[#ddd6f2] text-[#6a5ce0]">
      <span
        aria-hidden
        className="absolute inset-0 origin-center scale-0 rounded-full bg-[#6a5ce0] transition-transform duration-200 ease-out group-hover:scale-100"
      />
      <svg viewBox="0 0 16 16" className="relative z-10 size-3.5 transition-colors duration-200 group-hover:text-white">
        {name === "instagram" ? <Instagram /> : null}
        {name === "facebook" ? <Facebook /> : null}
        {name === "youtube" ? <Youtube /> : null}
      </svg>
    </span>
  )
}

function Instagram() {
  return (
    <>
      <rect x="2.2" y="2.2" width="11.6" height="11.6" rx="3.2" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="8" cy="8" r="2.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="11.3" cy="4.7" r="0.6" fill="currentColor" />
    </>
  )
}

function Facebook() {
  return (
    <path
      d="M9.2 13.5V8.7h1.5l.2-1.7H9.2V5.9c0-.5.2-.8.8-.8h.9V3.5c-.2 0-.7-.1-1.3-.1-1.3 0-2.2.8-2.2 2.2v1.4H5.8v1.7h1.6v4.8h1.8Z"
      fill="currentColor"
    />
  )
}

function Youtube() {
  return (
    <>
      <rect x="1.8" y="4" width="12.4" height="8" rx="2" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <path d="M7 6.4v3.2L10.2 8 7 6.4Z" fill="currentColor" />
    </>
  )
}
