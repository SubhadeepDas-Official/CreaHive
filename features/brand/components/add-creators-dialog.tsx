"use client"

import { useState } from "react"
import { CreatorCard } from "@/components/shared/creator-card"
import { Dialog } from "@/components/shared/dialog"
import { EmptyState } from "@/components/shared/empty-state"
import { TextInput } from "@/components/shared/text-input"
import { ghostButton, limeButton } from "@/components/shared/glass"
import { creatorFilterDefaults } from "@/features/brand/constants"
import { filterCreators } from "@/features/brand/filter"
import { CreatorDiscoveryControls } from "./creator-discovery-controls"
import { creatorProfile } from "@/features/brand/presentation"
import type { BrandCreator, CreatorList, CreatorFilters as Filters, CreatorSort } from "@/features/brand/types"

/** Selection stays local until the user confirms a single batch addition. */
export function AddCreatorsDialog({ list, creators, onClose, onAdd }: {
  list: CreatorList
  creators: BrandCreator[]
  onClose: () => void
  onAdd: (ids: string[]) => void
}) {
  const [filters, setFilters] = useState<Filters>({ ...creatorFilterDefaults })
  const [sort, setSort] = useState<CreatorSort>("followers-desc")
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const available = creators.filter((creator) => !list.creatorIds.includes(creator.id))
  const selected = selectedIds.filter((id) => available.some((creator) => creator.id === id))
  const visible = filterCreators(available, filters, sort)
  const allMatchingSelected = visible.length > 0 && visible.every((creator) => selected.includes(creator.id))

  return (
    <Dialog open title="Add creators" onClose={onClose} size="wide">
      <div className="grid gap-4">
        <p className="break-words text-sm text-white/70">Select creators to add to {list.name}. Your selections are added together when you confirm.</p>
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-0 flex-1 basis-64">
            <TextInput label="Search creators" type="search" value={filters.query} onChange={(event) => setFilters((current) => ({ ...current, query: event.target.value }))} />
          </div>
          <CreatorDiscoveryControls
            filters={filters}
            sort={sort}
            resultCount={visible.length}
            onFilter={(key, value) => setFilters((current) => ({ ...current, [key]: value }))}
            onReset={() => setFilters({ ...creatorFilterDefaults })}
            onSort={setSort}
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" className="text-sm text-white/70">{selected.length} selected · {visible.length} matching · {available.length} available</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={ghostButton} disabled={!visible.length || allMatchingSelected} onClick={() => {
              setSelectedIds((current) => [...new Set([...current, ...visible.map((creator) => creator.id)])])
            }}>Select all matching</button>
            <button type="button" className={ghostButton} disabled={!selected.length} onClick={() => setSelectedIds([])}>Clear selection</button>
          </div>
        </div>
        <div className="max-h-[38dvh] overflow-y-auto overscroll-contain p-1 sm:max-h-[45dvh]">
          {visible.length ? (
            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
              {visible.map((creator) => (
                <CreatorCard
                  compact
                  key={creator.id}
                  profile={creatorProfile(creator)}
                  footer={
                    <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-white/25 bg-white/10 px-3 text-sm">
                      <input
                        type="checkbox"
                        aria-label={`Select ${creator.display_name}`}
                        className="size-5 shrink-0 accent-[#c6f135]"
                        checked={selected.includes(creator.id)}
                        onChange={(event) => setSelectedIds((current) => event.target.checked
                          ? [...new Set([...current, creator.id])]
                          : current.filter((id) => id !== creator.id))}
                      />
                      Select creator
                    </label>
                  }
                />
              ))}
            </div>
          ) : (
            <EmptyState title={available.length ? "No creators match" : "Everyone is already in this list"} body={available.length ? "Try another creator name or clear the filters." : "Close this window to return to your list."} />
          )}
        </div>
        <div className="flex flex-wrap justify-end gap-3">
          <button type="button" className={ghostButton} onClick={onClose}>Cancel</button>
          <button type="button" className={limeButton} disabled={!selected.length} onClick={() => onAdd(selected)}>
            {selected.length ? `Add ${selected.length} ${selected.length === 1 ? "creator" : "creators"}` : "Add creators"}
          </button>
        </div>
      </div>
    </Dialog>
  )
}
