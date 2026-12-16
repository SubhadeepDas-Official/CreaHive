/** Compact brand tiles in the same grid as brand Explore. */

import Link from "next/link"
import { EmptyState } from "@/components/shared/empty-state"
import { glassPanel, limeButton } from "@/components/shared/glass"
import { exploreGrid } from "@/features/creator/constants"
import type { ExploreBrand } from "@/features/creator/types"

export function ExploreBrands({ brands }: { brands: ExploreBrand[] }) {
  if (brands.length === 0) {
    return <EmptyState title="No brands match" body="Try another category, state, or stage." />
  }
  return (
    <div className={exploreGrid}>
      {brands.map((brand) => (
        <article key={brand.id} aria-label={brand.name} className={`flex min-w-0 flex-col gap-2 p-3 ${glassPanel}`}>
          <Link href={brand.href} prefetch={true} className="flex min-w-0 items-center gap-2 text-left">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-hive-lime text-sm font-semibold text-zinc-950">{brand.initials}</span>
            <span className="min-w-0">
              <span title={brand.name} className="block truncate text-sm font-semibold">{brand.name}</span>
              <span className="block truncate text-xs text-white/65">{brand.city}</span>
            </span>
          </Link>
          <p className="line-clamp-1 text-xs text-white/80">{brand.categoryLabel}</p>
          <p className="truncate text-xs font-semibold text-hive-lime">{brand.stageLabel}</p>
          <div className="mt-auto pt-1">
            <Link href={brand.href} prefetch={true} className={`${limeButton} w-full`} style={{ fontSize: 12, paddingInline: 12 }}>
              View brand
            </Link>
          </div>
        </article>
      ))}
    </div>
  )
}
