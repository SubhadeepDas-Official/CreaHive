/** Discovery card also supports applicant content without exposing starting prices. */
import type { CSSProperties } from "react"
import Link from "next/link"
import { glassPanel } from "@/components/shared/glass"
import { CreatorIdentity } from "@/components/shared/creator-identity"

export function CreatorCard({
  profile,
  href,
  onView,
  footer,
  selection,
  children,
  compact = false,
  fill,
}: {
  compact?: boolean
  profile: {
    name: string
    photo: string
    location: string
    followers: string
    niches: string[]
    languages: string[]
    price?: string
    turnaround?: string
  }
  href?: string
  onView?: () => void
  footer?: React.ReactNode
  selection?: React.ReactNode
  children?: React.ReactNode
  /** Background for this card. Set per creator so neighbors are not a repeating sequence. */
  fill?: string
}) {
  const identity = (
    <CreatorIdentity
      name={profile.name}
      photo={profile.photo}
      location={profile.location}
      compact={compact}
    />
  )
  const identityAction = href ? (
    <Link href={href} prefetch={true}>
      {identity}
    </Link>
  ) : onView ? (
    <button type="button" onClick={onView} className="min-w-0 text-left">
      {identity}
    </button>
  ) : identity
  return (
    <article
      aria-label={`${profile.name} creator`}
      className={`${fill ? "creator-card-fill" : ""} flex min-w-0 flex-col ${compact ? "gap-2 p-3" : "gap-3 p-4"} ${glassPanel}`}
      style={fill ? ({ "--card-fill": fill } as CSSProperties) : undefined}
    >
      {selection ? (
        <div className="flex min-w-0 items-start gap-2">
          <div className="min-w-0 flex-1">{identityAction}</div>
          {selection}
        </div>
      ) : identityAction}
      <p
        className={`${compact ? "text-xs font-semibold" : "text-sm"} text-hive-lime`}
      >
        {profile.followers} followers
      </p>
      <p
        title={profile.niches.join(" · ")}
        className={`${compact ? "line-clamp-1 text-xs" : "text-sm"} text-white/80`}
      >
        {profile.niches.join(" · ")}
      </p>
      <p
        title={profile.languages.join(" · ")}
        className={`${compact ? "truncate" : ""} text-xs text-white/60`}
      >
        {profile.languages.join(" · ")}
      </p>
      {(profile.price || profile.turnaround) && (
        <p className={compact ? "text-xs" : "text-sm"}>
          <span className="font-semibold">{profile.price}</span>
          {profile.turnaround && (
            <span className="text-white/65"> · {profile.turnaround}</span>
          )}
        </p>
      )}
      {children}
      {footer && (
        <div className={`mt-auto grid gap-2 ${compact ? "pt-1" : "pt-2"}`}>
          {footer}
        </div>
      )}
    </article>
  )
}
