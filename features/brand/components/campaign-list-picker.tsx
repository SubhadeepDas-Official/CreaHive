"use client"

import { useState } from "react"
import { FilterSelect } from "@/components/shared/filter-select"
import { glassPanel, ghostButton } from "@/components/shared/glass"
import { formatPaise } from "@/lib/money"
import { launchMonthLabel } from "@/features/brand/creator-lists"
import { useBrandUI } from "./brand-ui-provider"
import type { BrandCreator, CreatorList } from "@/features/brand/types"

export function CampaignListPicker({ initialListId, creators, onApply }: {
  initialListId?: string; creators: BrandCreator[]; onApply: (list: CreatorList, count: number) => void
}) {
  const { lists, storageReady, storageError } = useBrandUI()
  const [id, setId] = useState(initialListId ?? "")
  const list = lists.find((item) => item.id === id)
  const selectedIds = list?.creatorIds ?? []
  const members = creators.filter((creator) => selectedIds.includes(creator.id))
  return <section className={`${glassPanel} campaign-list-card grid shrink-0 gap-2 p-3`} aria-label="Campaign creator list">
    <div className="flex flex-wrap items-end gap-3">
      <div className="min-w-[16rem] flex-1">
        <FilterSelect label="Start from a creator list" any={false} value={id} onChange={setId} options={[{ id: "", label: "No list selected" }, ...lists.map((item) => ({ id: item.id, label: item.name }))]} />
      </div>
      {list && (
        <button type="button" className={ghostButton} disabled={!selectedIds.length} onClick={() => onApply(list, selectedIds.length)}>Use list details</button>
      )}
    </div>
    {!storageReady && <p role="status" className="text-sm">Loading saved lists…</p>}
    {storageReady && id && !list && <p className="text-sm">This list is unavailable or archived. Choose another list.</p>}
    {list && (
      <p className="line-clamp-1 text-xs text-zinc-700">
        {selectedIds.length} creators · {launchMonthLabel(list.launchMonth)} · Estimated budget: {list.budgetPaise === null ? "Not set" : formatPaise(list.budgetPaise)}
        {" · "}
        {members.map((creator) => creator.display_name).join(", ") || "Add creators to this list first."}
        {" · Launch invites these creators once the campaign is live. A list with no notes keeps the brief you already wrote."}
      </p>
    )}
    {storageError && <p role="status" className="text-sm text-amber-300">{storageError}</p>}
  </section>
}
