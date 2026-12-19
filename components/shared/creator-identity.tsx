/** Public creator identity, shared by discovery, applicants, and reviews. */
import { ProfilePhoto } from "@/components/shared/profile-photo"
import { initials } from "@/lib/profile-labels"

export function CreatorIdentity({
  name,
  photo,
  location,
  compact = false,
}: {
  name: string
  photo: string
  compact?: boolean
  location: string
}) {
  return (
    <div className={`flex min-w-0 items-center ${compact ? "gap-2" : "gap-3"}`}>
      <ProfilePhoto
        src={photo}
        initials={initials(name)}
        className={`${compact ? "size-10 rounded-xl text-xs" : "size-12 rounded-2xl text-sm"} shrink-0 overflow-hidden border-2 border-black bg-white font-bold text-zinc-950`}
      />
      <div className="min-w-0">
        <h3
          title={name}
          className={
            compact
              ? "truncate text-sm font-semibold"
              : "font-semibold break-words"
          }
        >
          {name}
        </h3>
        <p
          title={location}
          className={`${compact ? "truncate text-xs" : "text-sm"} text-white/65`}
        >
          {location}
        </p>
      </div>
    </div>
  )
}
