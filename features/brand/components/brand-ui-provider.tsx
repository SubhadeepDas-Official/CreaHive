"use client"

/** Creator plans persist in this browser under the authenticated account's own key. */
import { createContext, useContext, useMemo, useSyncExternalStore } from "react"
import { createCreatorListStore } from "@/features/brand/creator-list-store"
import { removeCreatorListMembers, addCreatorListMembers, setCreatorListMemberships, validateCreatorList } from "@/features/brand/creator-lists"
import type { BrandUIState } from "@/features/brand/types"

const BrandUIContext = createContext<BrandUIState | null>(null)
export function BrandUIProvider({ initialSaved, storageScope = "demo", preview = false, children }: {
  initialSaved: string[]; storageScope?: string; preview?: boolean; children: React.ReactNode
}) {
  const store = useMemo(() => createCreatorListStore(storageScope, initialSaved), [storageScope, initialSaved])
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot)
  const lists = useMemo(() => snapshot.lists.filter((item) => !item.archivedAt), [snapshot.lists])
  const saved = useMemo(() => [...new Set(lists.flatMap((item) => item.creatorIds))], [lists])
  const value: BrandUIState = {
    lists, saved, archivedLists: snapshot.lists.filter((item) => !!item.archivedAt), storageReady: snapshot.ready, storageError: snapshot.error,
    href: (path) => preview ? path.replace(/^\/brand(?=\/|$)/, "/preview/brand") : path,
    createList(draft, creatorIds = []) {
      const result = validateCreatorList(draft, store.getSnapshot().lists)
      if (!result.fields) return { error: result.error }
      const fields = result.fields
      const id = crypto.randomUUID(), now = new Date().toISOString()
      store.update((current) => [...current, { ...fields, id, creatorIds: [...new Set(creatorIds)], createdAt: now, updatedAt: now, archivedAt: null }])
      return { id }
    },
    updateList(id, draft) {
      const result = validateCreatorList(draft, store.getSnapshot().lists, id)
      if (!result.fields) return result.error ?? "Check the list details."
      store.update((current) => current.map((item) => item.id === id ? { ...item, ...result.fields, updatedAt: new Date().toISOString() } : item))
      return null
    },
    archiveList(id, archived) { store.update((current) => current.map((item) => item.id === id ? { ...item, archivedAt: archived ? new Date().toISOString() : null } : item)) },
    deleteList(id) { store.removeList(id) },
    setCreatorLists(id, selected) { store.update((current) => setCreatorListMemberships(current, id, selected, new Date().toISOString())) },
    addCreatorsToList(creatorIds, listId) {
      if (creatorIds.length) store.update((current) => addCreatorListMembers(current, listId, creatorIds, new Date().toISOString()))
    },
    removeFromList(creatorId, listId) {
      store.update((current) => removeCreatorListMembers(current, listId, [creatorId], new Date().toISOString()))
    },
    removeCreatorsFromList(creatorIds, listId) {
      if (creatorIds.length) store.update((current) => removeCreatorListMembers(current, listId, creatorIds, new Date().toISOString()))
    },
  }
  return <BrandUIContext.Provider value={value}>{children}</BrandUIContext.Provider>
}
export function useBrandUI() {
  const context = useContext(BrandUIContext)
  if (!context) throw new Error("Brand UI requires BrandUIProvider")
  return context
}
