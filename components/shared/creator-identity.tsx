/** Public creator identity, shared by discovery, applicants, and reviews. */
import Image from "next/image"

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
      <Image
        src={photo}
        alt=""
        width={compact ? 40 : 48}
        height={compact ? 40 : 48}
        className={`${compact ? "size-10 rounded-xl" : "size-12 rounded-2xl"} shrink-0 object-cover`}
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
