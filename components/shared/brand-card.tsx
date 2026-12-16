/** A brand tile that opens the brand placeholder page. */

import Link from "next/link"
import { glassPanel } from "@/components/shared/glass"

export function BrandCard({
  href,
  name,
  initials,
  category,
  city,
  stage,
}: {
  href: string
  name: string
  initials: string
  category: string
  city: string
  stage: string
}) {
  return (
    <Link href={href} prefetch={true} className={`flex flex-col gap-3 p-4 hover:border-hive-lime ${glassPanel}`}>
      <span className="grid size-12 place-items-center rounded-2xl bg-hive-lime text-sm font-semibold text-zinc-950">
        {initials}
      </span>
      <span className="text-base font-semibold">{name}</span>
      <span className="text-sm text-white/70">
        {category} · {city}
      </span>
      <span className="text-xs font-medium text-hive-lime">{stage}</span>
    </Link>
  )
}
