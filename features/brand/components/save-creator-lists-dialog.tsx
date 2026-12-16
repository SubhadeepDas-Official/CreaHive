"use client"

import { Plus } from "lucide-react"
import { Dialog } from "@/components/shared/dialog"
import { limeButton } from "@/components/shared/glass"
import { useBrandUI } from "./brand-ui-provider"
import type { BrandCreator } from "@/features/brand/types"

export function SaveCreatorListsDialog({ creator, onClose, onNew }: { creator: BrandCreator; onClose: () => void; onNew: () => void }) {
  const { lists, setCreatorLists, storageReady, storageError } = useBrandUI()
  const selected = lists.filter((list) => list.creatorIds.includes(creator.id)).map((list) => list.id)
  return <Dialog open title={`Save ${creator.display_name} to lists`} onClose={onClose}>
    <div className="grid gap-3">
      <p className="text-sm text-white/70">Choose one or more lists. Changes are saved in this browser immediately.</p>
      {lists.map((list) => <label key={list.id} className="flex items-center gap-3 rounded-xl border border-white/20 p-3">
        <input type="checkbox" disabled={!storageReady} checked={selected.includes(list.id)} onChange={(e) => setCreatorLists(creator.id, e.target.checked ? [...selected, list.id] : selected.filter((id) => id !== list.id))} />
        <span className="min-w-0 break-words">{list.name}</span>
      </label>)}
      {storageError && <p role="status" className="text-sm text-amber-300">{storageError}</p>}
      <button type="button" className={`${limeButton} gap-2`} onClick={onNew}><Plus size={18} aria-hidden />Create list</button>
      <button className={limeButton} onClick={onClose}>Done</button>
    </div>
  </Dialog>
}
