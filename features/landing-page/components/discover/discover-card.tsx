import Image from "next/image"
import { cn } from "cn"
import { discoverCreators } from "@/features/landing-page/components/discover/discover-content"

/** One creator card in the Discover Creators fan. */

type Creator = (typeof discoverCreators)[number]

const nicheClass = {
  violet: "bg-[#efe4ff] text-[#6d4aff]",
  pink: "bg-[#ffe4f1] text-[#d4538a]",
  peach: "bg-[#ffe8d6] text-[#e07a3d]",
  green: "bg-[#e5f8df] text-[#3c9a4a]",
} as const

const priceClass = {
  sand: "bg-[#f8ead8]",
  lilac: "bg-[#efe6ff]",
} as const

const frameClass = {
  outer: "shadow-[0_10px_16px_-4px_rgba(40,30,60,0.2)]",
  inner: "shadow-[0_12px_18px_-4px_rgba(40,30,60,0.2)]",
  center: "shadow-[0_16px_22px_-6px_rgba(40,30,60,0.24)]",
} as const

export function DiscoverCard({ creator }: { creator: Creator }) {
  return (
    <article
      className={cn(
        "relative flex w-full shrink-0 flex-col rounded-[28px] bg-white p-3",
        frameClass[creator.rank],
      )}
    >
      {creator.rank === "center" ? <Spark className="absolute -top-3 -right-2" /> : null}
      <div className="relative aspect-[5/4.45] overflow-hidden rounded-[20px]">
        <Image
          src={creator.photo}
          alt={creator.photoAlt}
          fill
          className="scale-110 object-cover object-[center_22%]"
          sizes="280px"
        />
        <span className="absolute top-2.5 right-2.5 grid size-7 place-items-center rounded-full bg-white shadow-sm">
          <PlayIcon />
        </span>
      </div>
      <div className="mt-3 flex items-center gap-1.5 px-1">
        <h3 className="whitespace-nowrap text-[17px] font-extrabold tracking-[-0.03em] text-neutral-950">
          {creator.name}
        </h3>
        <VerifiedMark />
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5 px-1">
        {creator.niches.map((niche) => (
          <span
            key={niche.label}
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[13px] font-bold",
              nicheClass[niche.tone],
            )}
          >
            <NicheIcon label={niche.label} />
            {niche.label}
          </span>
        ))}
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-x-2 gap-y-2.5 px-1">
        <Stat label="Followers" value={creator.followers} icon="person" />
        <Stat label="Avg. Views" value={creator.views} icon="play" />
        <div className="text-[13px] font-semibold text-neutral-700">
          <dt className="sr-only">Engagement</dt>
          <dd>Eng. {creator.engagement}</dd>
        </div>
        <div className="flex items-center gap-1 text-[13px] font-semibold text-neutral-700">
          <dt className="sr-only">Reach</dt>
          <BarsIcon />
          <dd>{creator.reach}</dd>
        </div>
      </dl>
      <div className="mt-3 grid h-12 grid-cols-4 gap-1.5 px-1">
        {creator.thumbs.map((src) => (
          <span key={src} className="relative h-full overflow-hidden rounded-lg">
            <Image src={src} alt="" fill className="object-cover" sizes="72px" />
          </span>
        ))}
        {creator.extraThumbs ? (
          <span className="grid h-full place-items-center rounded-lg bg-[#f3eefe] text-[13px] font-bold text-neutral-600">
            {creator.extraThumbs}
          </span>
        ) : null}
      </div>
      <div className="mt-auto flex items-center justify-between px-1 pt-3 pb-1">
        <p
          className={cn(
            "rounded-full px-3.5 py-1.5 text-[14px] font-bold whitespace-nowrap text-neutral-900",
            priceClass[creator.priceTone],
          )}
        >
          {creator.price}
        </p>
        <BookmarkIcon />
      </div>
    </article>
  )
}

function Stat({
  label,
  value,
  icon,
}: {
  label: string
  value: string
  icon: "person" | "play"
}) {
  return (
    <div>
      <dt className="sr-only">{label}</dt>
      <dd>
        <span className="flex items-center gap-1 text-[15px] font-bold text-neutral-950">
          {icon === "person" ? <PersonIcon /> : <TinyPlay />}
          {value}
        </span>
        <span className="mt-0.5 block pl-4 text-[12px] font-semibold text-neutral-500">{label}</span>
      </dd>
    </div>
  )
}

function Spark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 24" className={cn("size-6", className)} aria-hidden>
      <path
        d="M4 18 8 6M14 20 16 5M24 16l5-9"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

function NicheIcon({ label }: { label: string }) {
  const path = nichePaths[label]
  if (!path) return null
  return (
    <svg viewBox="0 0 12 12" className="size-3" aria-hidden>
      <path d={path} fill="currentColor" />
    </svg>
  )
}

const nichePaths: Record<string, string> = {
  Gaming: "M2 6.5h1.2l.6-1.2h1.4L6 6.5h4a1.2 1.2 0 0 1 0 2.4H3.2A1.2 1.2 0 0 1 2 7.7V6.5z",
  Fashion: "M6 1.5 4 3.2 2.2 2.6 3 8.2h6L9.8 2.6 8 3.2 6 1.5z",
  Food: "M2 5.2h8v1.2a4 4 0 0 1-8 0V5.2zM4 3.2v1.6M6 2.6v2.2M8 3.2v1.6",
  Travel: "M2 6.2 10 3.2 8.2 8.8 6.4 6.6 4.2 8.2 4.8 6.4 2 6.2z",
  Fitness: "M1.5 5h1.4v2H1.5V5zm7.6 0h1.4v2H9.1V5zM3.2 4.2h1.2v3.6H3.2V4.2zm4.4 0h1.2v3.6H7.6V4.2zM4.4 5.4h3.2v1.2H4.4V5.4z",
  Lifestyle: "M6 9.5C3.4 7.6 2 6.2 2 4.6A2.1 2.1 0 0 1 6 3.4 2.1 2.1 0 0 1 10 4.6C10 6.2 8.6 7.6 6 9.5z",
}

function BarsIcon() {
  return (
    <svg viewBox="0 0 12 12" className="size-3" aria-hidden>
      <path d="M2 7.5h1.4V10H2V7.5zm3.3-2.2h1.4V10H5.3V5.3zM8.6 3h1.4v7H8.6V3z" fill="currentColor" />
    </svg>
  )
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 12 12" className="size-3" aria-hidden>
      <path d="M3.5 2.2 10 6 3.5 9.8z" fill="currentColor" />
    </svg>
  )
}

function VerifiedMark() {
  return (
    <span className="grid size-4 place-items-center rounded-full bg-[#7c4dff] text-white" aria-label="Verified">
      <svg viewBox="0 0 12 12" className="size-2.5" aria-hidden>
        <path d="M2.5 6.2 4.8 8.4 9.5 3.6" fill="none" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    </span>
  )
}

function PersonIcon() {
  return (
    <svg viewBox="0 0 12 12" className="size-3" aria-hidden>
      <circle cx="6" cy="4" r="1.6" fill="currentColor" />
      <path d="M2.8 10c.4-1.6 1.6-2.3 3.2-2.3S8.8 8.4 9.2 10" fill="none" stroke="currentColor" />
    </svg>
  )
}

function TinyPlay() {
  return (
    <svg viewBox="0 0 12 12" className="size-3" aria-hidden>
      <path d="M4 2.5 9.5 6 4 9.5z" fill="currentColor" />
    </svg>
  )
}

function BookmarkIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-4 text-neutral-700" aria-hidden>
      <path
        d="M4 2.5h8v11l-4-2.4L4 13.5z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
      />
    </svg>
  )
}
