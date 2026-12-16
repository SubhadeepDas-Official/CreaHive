"use client"

/** Filter criteria and ordering have separate controls and independent reset behavior. */
import { SlidersHorizontal, ArrowDownUp } from "lucide-react"
import { DisclosurePopover } from "@/components/shared/disclosure-popover"
import { ScrollMenu } from "@/components/shared/scroll-menu"
import { ghostButton, limeButton } from "@/components/shared/glass"
import { CreatorFilters } from "@/features/brand/components/creator-filters"
import { creatorSortOptions } from "@/features/brand/constants"
import type {
  CreatorFilters as Filters,
  CreatorSort,
} from "@/features/brand/types"

export function CreatorDiscoveryControls({
  filters,
  sort,
  resultCount,
  onFilter,
  onReset,
  onSort,
}: {
  filters: Filters
  sort: CreatorSort
  resultCount: number
  onFilter: (key: keyof Filters, value: string) => void
  onReset: () => void
  onSort: (value: CreatorSort) => void
}) {
  const active = Object.values(filters).filter(
    (value) => value.trim() && value !== "any"
  ).length
  return (
    <div className="ml-auto flex flex-wrap justify-end gap-2">
      <DisclosurePopover
        label="Filter creators"
        width={720}
        trigger={
          <>
            <SlidersHorizontal size={16} aria-hidden />
            <span>Filter{active ? ` (${active})` : ""}</span>
          </>
        }
      >
        {(close) => (
          <div className="grid gap-4">
            <CreatorFilters values={filters} onChange={onFilter} />
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-3">
              <button
                type="button"
                className={ghostButton}
                onClick={onReset}
                disabled={!active}
              >
                Clear filters
              </button>
              <button type="button" className={limeButton} onClick={close}>
                Show {resultCount} creators
              </button>
            </div>
          </div>
        )}
      </DisclosurePopover>
      <DisclosurePopover
        label="Sort creators"
        width={288}
        trigger={
          <>
            <ArrowDownUp size={16} aria-hidden />
            <span>Sort</span>
          </>
        }
      >
        {(close) => (
          <div className="h-[134px]">
            <ScrollMenu
              label="Creator sort order"
              comfortable
              items={creatorSortOptions}
              value={sort}
              onChange={(id) => {
                const option = creatorSortOptions.find((item) => item.id === id)
                if (option) {
                  onSort(option.id)
                  close()
                }
              }}
            />
          </div>
        )}
      </DisclosurePopover>
    </div>
  )
}
