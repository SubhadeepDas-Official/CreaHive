"use client"

import { useState, type CSSProperties } from "react"
import { Archive, Pencil, Trash2 } from "lucide-react"
import { Dialog } from "@/components/shared/dialog"
import { EmptyState } from "@/components/shared/empty-state"
import { glassPanel, ghostButton, limeButton } from "@/components/shared/glass"
import { formatPaise } from "@/lib/money"
import { mixedCardFills } from "@/features/brand/card-fills"
import { launchMonthLabel } from "@/features/brand/creator-lists"
import { useBrandUI } from "./brand-ui-provider"
import type { BrandCreator, CreatorList } from "@/features/brand/types"

export function CreatorListManager({ creators, onOpen, onEdit }: {
  creators: BrandCreator[]
  onOpen: (id: string) => void
  onEdit: (list: CreatorList) => void
}) {
  const { lists, archivedLists, archiveList, deleteList, storageReady } = useBrandUI()
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const deleting = [...lists, ...archivedLists].find((list) => list.id === deletingId)

  return (
    <div className="grid gap-4">
      {!storageReady ? (
        <p role="status">Loading saved lists…</p>
      ) : !lists.length ? (
        <EmptyState title="Plan your next campaign" body="Create a list, then save creators to it with the heart button." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {mixedCardFills(lists.map((item) => item.id)).map((fill, index) => {
            const list = lists[index]
            const members = creators.filter((creator) => list.creatorIds.includes(creator.id))
            return (
              <article
                key={list.id}
                className={`creator-card-fill ${glassPanel} flex min-w-0 flex-col gap-3 p-5`}
                style={{ "--card-fill": fill } as CSSProperties}
              >
                <div className="flex items-start justify-between gap-3">
                  <h2 className="min-w-0 break-words text-lg font-semibold">{list.name}</h2>
                  <button
                    type="button"
                    className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-white/40 bg-white/10 p-0 text-white"
                    aria-label={`Edit ${list.name}`}
                    title="Edit list"
                    onClick={() => onEdit(list)}
                  >
                    <Pencil size={19.2} className="shrink-0" aria-hidden />
                  </button>
                </div>
                <p className="line-clamp-3 whitespace-pre-wrap text-sm text-white/70">{list.details || "Add campaign ideas and notes to this list."}</p>
                <p className="text-sm">{members.length} creators · {launchMonthLabel(list.launchMonth)}</p>
                <p className="text-sm text-hive-lime">Estimated budget: {list.budgetPaise === null ? "Not set" : formatPaise(list.budgetPaise)}</p>
                <p className="line-clamp-2 text-xs text-white/60">{members.map((creator) => creator.display_name).join(", ") || "No creators added yet"}</p>
                <button type="button" className="self-start text-sm text-white/80 underline underline-offset-4 hover:text-hive-lime" onClick={() => onOpen(list.id)}>
                  View creators
                </button>
                <div className="mt-auto flex items-center justify-between gap-3 pt-2">
                  <button type="button" className={limeButton} onClick={() => onOpen(list.id)}>Edit</button>
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-white/40 bg-white/10 p-0 text-white"
                      aria-label={`Archive ${list.name}`}
                      title="Archive list"
                      onClick={() => archiveList(list.id, true)}
                    >
                      <Archive size={19.2} className="shrink-0" aria-hidden />
                    </button>
                    <button
                      type="button"
                      className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-white/40 bg-red-600 p-0 text-[#fff] hover:bg-red-700"
                      aria-label={`Delete ${list.name}`}
                      title="Delete list"
                      onClick={() => setDeletingId(list.id)}
                    >
                      <Trash2 size={19.2} className="shrink-0" aria-hidden />
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
      {!!archivedLists.length && (
        <details className={`${glassPanel} p-4`}>
          <summary className="cursor-pointer">Archived lists ({archivedLists.length})</summary>
          <div className="mt-3 grid gap-3">
            {archivedLists.map((list) => (
              <div key={list.id} className="flex flex-wrap items-center justify-between gap-2">
                <span className="min-w-0 break-words">{list.name}</span>
                <button type="button" className={ghostButton} onClick={() => archiveList(list.id, false)}>Restore {list.name}</button>
              </div>
            ))}
          </div>
        </details>
      )}
      <Dialog open={!!deleting} title="Delete list" onClose={() => setDeletingId(null)}>
        {deleting && (
          <div className="grid gap-4">
            <p className="break-words">Are you sure you want to delete “{deleting.name}”?</p>
            <p className="text-sm text-white/70">This removes the list and its saved selections from this browser. Creators and other lists stay unchanged. This cannot be undone.</p>
            <div className="flex flex-wrap justify-end gap-3">
              <button type="button" autoFocus className={limeButton} onClick={() => setDeletingId(null)}>Cancel</button>
              <button
                type="button"
                className="inline-flex h-11 items-center justify-center rounded-full bg-red-600 px-5 text-sm font-semibold text-[#fff] hover:bg-red-700"
                onClick={() => { deleteList(deleting.id); setDeletingId(null) }}
              >
                Yes
              </button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  )
}
