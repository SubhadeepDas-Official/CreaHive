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
  const members = creators.filter((creator) => list?.creatorIds.includes(creator.id))
  return <section className={`${glassPanel} grid gap-3 p-4 lg:max-w-4xl`} aria-label="Campaign creator list">
    <FilterSelect label="Start from a creator list" any={false} value={id} onChange={setId} options={[{ id: "", label: "No list selected" }, ...lists.map((item) => ({ id: item.id, label: item.name }))]} />
    {!storageReady && <p role="status" className="text-sm">Loading saved lists…</p>}
    {storageReady && id && !list && <p className="text-sm">This list is unavailable or archived. Choose another list.</p>}
    {list && <>
      <p className="text-sm">{members.length} creators · {launchMonthLabel(list.launchMonth)} · Estimated budget: {list.budgetPaise === null ? "Not set" : formatPaise(list.budgetPaise)}</p>
      <p className="line-clamp-2 text-sm text-white/70">{members.map((creator) => creator.display_name).join(", ") || "Add creators to this list first."}</p>
      <button type="button" className={ghostButton} disabled={!members.length} onClick={() => onApply(list, members.length)}>Use list details</button>
      <p className="text-xs text-white/60">Replaces the title, brief and number of spots. Review pay, eligibility and dates separately. Creators are not invited automatically.</p>
    </>}
    {storageError && <p role="status" className="text-sm text-amber-300">{storageError}</p>}
  </section>
}
