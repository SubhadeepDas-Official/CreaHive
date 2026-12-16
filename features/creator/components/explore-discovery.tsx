"use client"

/** Header filter and sort buttons, matching brand Explore. */

import { ArrowDownUp, SlidersHorizontal } from "lucide-react"
import type { ReactNode } from "react"
import { DisclosurePopover } from "@/components/shared/disclosure-popover"
import { ghostButton, limeButton } from "@/components/shared/glass"
import { ScrollMenu } from "@/components/shared/scroll-menu"

export function ExploreDiscovery({
  filterLabel,
  sortLabel,
  active,
  resultCount,
  noun,
  sort,
  sortOptions,
  onReset,
  onSort,
  children,
}: {
  filterLabel: string
  sortLabel: string
  active: number
  resultCount: number
  noun: string
  sort: string
  sortOptions: readonly { id: string; label: string }[]
  onReset: () => void
  onSort: (id: string) => void
  children: ReactNode
}) {
  return (
    <div className="ml-auto flex flex-wrap justify-end gap-2">
      <DisclosurePopover
        label={filterLabel}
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
            {children}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-3">
              <button type="button" className={ghostButton} onClick={onReset} disabled={!active}>
                Clear filters
              </button>
              <button type="button" className={limeButton} onClick={close}>
                Show {resultCount} {noun}
              </button>
            </div>
          </div>
        )}
      </DisclosurePopover>
      <DisclosurePopover
        label={sortLabel}
        width={288}
        trigger={
          <>
            <ArrowDownUp size={16} aria-hidden />
            <span>Sort</span>
          </>
        }
      >
        {(close) => (
          <div style={{ height: sortOptions.length * 44 }}>
            <ScrollMenu
              label={sortLabel}
              comfortable
              items={sortOptions}
              value={sort}
              onChange={(id) => {
                onSort(id)
                close()
              }}
            />
          </div>
        )}
      </DisclosurePopover>
    </div>
  )
}
