/** Pure planning helpers keep persistence and display rules out of components. */
import { creatorListDraftSchema } from "@/features/brand/creator-list-schema"
import { rupeesToPaise } from "@/lib/money"
import { MONTH_LABELS } from "@/config/calendar"
import { campaignFieldLimits } from "@/features/campaigns/campaign-schema"
import type { CreatorList, CreatorListDraft } from "@/features/brand/types"
import type { CreateCampaignInput } from "@/features/campaigns/campaign-schema"

export function initialCreatorLists(saved: string[]): CreatorList[] {
  return [{ id: "shortlist", name: "General shortlist", details: "", budgetPaise: null, launchMonth: "", creatorIds: [...new Set(saved)], createdAt: null, updatedAt: null, archivedAt: null }]
}
export function validateCreatorList(draft: CreatorListDraft, lists: CreatorList[], id?: string) {
  const result = creatorListDraftSchema.safeParse(draft)
  if (!result.success) return { error: result.error.issues[0].message }
  if (lists.some((item) => item.id !== id && item.name.toLocaleLowerCase() === result.data.name.toLocaleLowerCase())) return { error: "A list with this name already exists. Choose another name or restore the archived list." }
  return { fields: { name: result.data.name, details: result.data.details, launchMonth: result.data.launchMonth, budgetPaise: result.data.budgetRupees === "" ? null : rupeesToPaise(Number(result.data.budgetRupees)) } }
}
export function creatorListDraft(list?: CreatorList): CreatorListDraft {
  return { name: list?.name ?? "", details: list?.details ?? "", budgetRupees: list?.budgetPaise == null ? "" : String(list.budgetPaise / 100), launchMonth: list?.launchMonth ?? "" }
}
export function setCreatorListMemberships(lists: CreatorList[], creatorId: string, selected: string[], now: string) {
  return lists.map((list) => {
    if (list.archivedAt || list.creatorIds.includes(creatorId) === selected.includes(list.id)) return list
    return { ...list, creatorIds: selected.includes(list.id) ? [...list.creatorIds, creatorId] : list.creatorIds.filter((id) => id !== creatorId), updatedAt: now }
  })
}
export function launchMonthLabel(value: string) {
  if (!value) return "Not scheduled"
  const [year, month] = value.split("-")
  return `${MONTH_LABELS[Number(month) - 1]} ${year}`
}
export function applyCreatorList(values: CreateCampaignInput, list: CreatorList, availableCount: number): CreateCampaignInput {
  const notes = list.details.trim()
  return {
    ...values,
    title: list.name,
    // An empty list note must not wipe a brief the brand already wrote.
    brief: notes || values.brief,
    spots_total: Math.min(campaignFieldLimits.spots, Math.max(1, availableCount)),
  }
}

/** Merge a confirmed batch against current members without touching other lists. */
export function addCreatorListMembers(lists: CreatorList[], listId: string, ids: string[], now: string) {
  return lists.map((list) => {
    if (list.id !== listId || list.archivedAt) return list
    const creatorIds = [...new Set([...list.creatorIds, ...ids])]
    return creatorIds.length === list.creatorIds.length ? list : { ...list, creatorIds, updatedAt: now }
  })
}

/** Remove a batch from one active plan while keeping every other plan intact. */
export function removeCreatorListMembers(lists: CreatorList[], listId: string, ids: string[], now: string) {
  const removed = new Set(ids)
  return lists.map((list) => {
    if (list.id !== listId || list.archivedAt) return list
    const creatorIds = list.creatorIds.filter((id) => !removed.has(id))
    return creatorIds.length === list.creatorIds.length ? list : { ...list, creatorIds, updatedAt: now }
  })
}
