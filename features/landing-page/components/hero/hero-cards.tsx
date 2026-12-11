import Image from "next/image"
import { cn } from "cn"
import { landingCopy } from "@/features/landing-page/constants"

/** Floating profile, campaign, and pill cards from the hero design. */

function ProgressBar() {
  return (
    <div className="mt-3 h-[7px] overflow-hidden rounded-full bg-[#ece8f2]">
      <div className="h-full w-[70%] rounded-full bg-[#7B3FF2]" />
    </div>
  )
}

function VerifiedBadge() {
  return (
    <span className="inline-flex size-[18px] items-center justify-center rounded-full bg-[#7B3FF2] text-white">
      <svg viewBox="0 0 12 12" className="size-2.5" aria-hidden>
        <path
          d="M2.2 6.2 4.6 8.6 9.8 3.4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  )
}

export function CreatorProfileCard({ className }: { className?: string }) {
  const card = landingCopy.creatorCard

  return (
    <article className={cn("w-[248px] rounded-[22px] bg-white px-3.5 py-3 shadow-[0_18px_40px_rgba(70,40,110,0.12)]", className)}>
      <div className="flex items-center gap-3">
        <Image
          src="/marketing/creator-tasha.png"
          alt={card.imageAlt}
          width={48}
          height={48}
          className="size-12 rounded-full object-cover"
        />
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-[15px] font-semibold leading-none text-neutral-950">
            {card.title}
            <VerifiedBadge />
          </p>
          <p className="mt-1 text-[13px] leading-none text-neutral-500">{card.handle}</p>
          <p className="mt-1.5 text-[13px] font-medium leading-none text-neutral-800">{card.stat}</p>
        </div>
      </div>
      <ProgressBar />
    </article>
  )
}

export function BrandCampaignCard({ className }: { className?: string }) {
  const card = landingCopy.brandCard

  return (
    <article className={cn("w-[250px] rounded-[22px] bg-white px-3.5 py-3 shadow-[0_18px_40px_rgba(70,40,110,0.12)]", className)}>
      <div className="flex items-center gap-3">
        <Image
          src="/marketing/brand-nike.png"
          alt=""
          width={48}
          height={48}
          className="size-12 shrink-0 object-contain"
        />
        <div className="min-w-0">
          <p className="text-[15px] font-semibold leading-none text-neutral-950">{card.title}</p>
          <p className="mt-1 text-[13px] leading-none text-neutral-500">{card.name}</p>
          <p className="mt-1.5 text-[13px] leading-none text-neutral-700">{card.meta}</p>
        </div>
      </div>
      <ProgressBar />
    </article>
  )
}

export function NewCampaignCard({ className }: { className?: string }) {
  const card = landingCopy.campaign

  return (
    <article
      className={cn("w-[168px] rounded-[22px] border border-white/80 bg-gradient-to-b from-[#eadcff] via-[#f4ecff] to-white px-3.5 py-3 shadow-[0_16px_36px_rgba(90,50,160,0.16)]", className)}
    >
      <p className="flex items-center gap-1.5 text-[11px] font-medium text-neutral-600">
        <svg viewBox="0 0 16 16" className="size-3.5 text-[#7B3FF2]" aria-hidden>
          <path fill="currentColor" d="M2 3.5h5v5H2zm7 0h5v5H9zM2 9.5h5v4H2zm7 0h5v4H9z" />
        </svg>
        {card.eyebrow}
      </p>
      <p className="mt-1 text-[13px] font-semibold leading-tight text-neutral-950">{card.title}</p>
      <div className="mt-2.5 flex gap-1.5">
        <span className="rounded-full bg-[#efe6ff] px-2.5 py-1 text-[11px] font-medium text-[#6840b5]">
          {card.tagUgc}
        </span>
        <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-neutral-800 shadow-[0_2px_8px_rgba(40,20,70,0.08)]">
          {card.tagPaid}
        </span>
      </div>
      <p className="mt-3 flex items-center gap-1.5 text-[11px] text-neutral-500">
        <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
          <rect x="2" y="3" width="12" height="11" rx="2" fill="none" stroke="currentColor" strokeWidth="1.4" />
          <path d="M2 6.5h12M5 2v2.5M11 2v2.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
        {card.deadline}
      </p>
    </article>
  )
}

export function CreatorHandlePill({ className }: { className?: string }) {
  const pill = landingCopy.creatorPill

  return (
    <div className={cn("inline-flex items-center gap-2.5 rounded-full bg-neutral-950 py-1.5 pl-1.5 pr-4 text-white shadow-[0_12px_28px_rgba(0,0,0,0.18)]", className)}>
      <Image
        src="/marketing/creator-journal.png"
        alt={pill.imageAlt}
        width={40}
        height={40}
        className="size-10 rounded-full object-cover"
      />
      <span className="leading-tight">
        <span className="block text-[13px] font-semibold">{pill.role}</span>
        <span className="block text-[12px] text-white/75">{pill.handle}</span>
      </span>
    </div>
  )
}

export function BrandHandlePill({ className }: { className?: string }) {
  const pill = landingCopy.brandPill

  return (
    <div className={cn("inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#7C3AED] py-1.5 pl-1.5 pr-4 text-white shadow-[0_12px_28px_rgba(110,60,220,0.28)] ring-4 ring-white", className)}>
      <span className="inline-flex size-10 items-center justify-center rounded-full bg-white/15">
        <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
          <path
            fill="currentColor"
            d="M12 3.2 20 7.6v8.8L12 20.8 4 16.4V7.6L12 3.2zm0 2.2L6.4 8.6 12 11.6l5.6-3L12 5.4zM5.6 10.1v5.4L11.2 18.6V13L5.6 10.1zm12.8 0L12.8 13v5.6l5.6-3.1v-5.4z"
          />
        </svg>
      </span>
      <span className="leading-tight">
        <span className="block text-[13px] font-semibold">{pill.role}</span>
        <span className="block text-[12px] text-white/80">{pill.handle}</span>
      </span>
    </div>
  )
}
