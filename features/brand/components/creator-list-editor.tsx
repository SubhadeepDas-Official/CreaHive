"use client"

import { useId, useState } from "react"
import { Dialog } from "@/components/shared/dialog"
import { FormField } from "@/components/shared/form-field"
import { TextInput } from "@/components/shared/text-input"
import { CountedField } from "@/components/shared/counted-field"
import { limeButton } from "@/components/shared/glass"
import { campaignFieldLimits } from "@/features/campaigns/campaign-schema"
import { creatorListDraft } from "@/features/brand/creator-lists"
import { useBrandUI } from "./brand-ui-provider"
import type { CreatorList } from "@/features/brand/types"

export function CreatorListEditor({ list, creatorId, onClose, onSaved }: {
  list?: CreatorList; creatorId?: string; onClose: () => void; onSaved: (id: string) => void
}) {
  const detailsId = useId()
  const [draft, setDraft] = useState(() => creatorListDraft(list))
  const [error, setError] = useState("")
  const { createList, updateList } = useBrandUI()
  function save(event: React.FormEvent) {
    event.preventDefault()
    if (list) {
      const problem = updateList(list.id, draft)
      if (problem) return setError(problem)
      onSaved(list.id)
    } else {
      const result = createList(draft, creatorId ? [creatorId] : [])
      if (!result.id) return setError(result.error ?? "Check the list details.")
      onSaved(result.id)
    }
  }
  return <Dialog open title={list ? "Edit creator list" : "Create creator list"} onClose={onClose}>
    <form className="grid gap-4" onSubmit={save}>
      <TextInput label="List name" required maxLength={campaignFieldLimits.title} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
      <FormField id={detailsId} label="List details and campaign ideas">
      <CountedField id={detailsId} placeholder="List details and campaign ideas" multiline max={campaignFieldLimits.brief} value={draft.details} onChange={(details) => setDraft({ ...draft, details })} />
      </FormField>
      <TextInput label="Estimated total budget (₹)" type="number" min="0" step="1" value={draft.budgetRupees} onChange={(e) => setDraft({ ...draft, budgetRupees: e.target.value })} hint="Optional planning estimate; this does not set campaign pay." />
      <TextInput label="Target launch month" type="month" value={draft.launchMonth} onChange={(e) => setDraft({ ...draft, launchMonth: e.target.value })} />
      <p className="text-xs text-white/60">Saved in this browser for your account. No invitations are sent.</p>
      {error && <p role="alert" className="text-sm text-rose-200">{error}</p>}
      <button type="submit" className={limeButton}>Save list</button>
    </form>
  </Dialog>
}
