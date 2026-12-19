"use client"

/** Shows the uploaded profile photo, or the name initial when there is no photo. */

import { useState } from "react"

function httpsPhoto(src?: string) {
  if (!src) return ""
  try {
    return new URL(src).protocol === "https:" ? src : ""
  } catch {
    return ""
  }
}

export function ProfilePhoto({
  src,
  initials,
  className,
}: {
  src?: string
  initials: string
  className: string
}) {
  const photo = httpsPhoto(src)
  const [failed, setFailed] = useState(false)
  if (!photo || failed) {
    return <span className={`grid place-items-center ${className}`}>{initials}</span>
  }
  return (
    // Profile photos live on this project's public Storage URL.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={photo}
      alt=""
      className={`object-cover ${className}`}
      onError={() => setFailed(true)}
    />
  )
}
