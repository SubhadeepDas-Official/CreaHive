/** Account-scoped local demo storage. No database writes or global singleton state. */
import { creatorListStorageSchema } from "@/features/brand/creator-list-schema"
import { initialCreatorLists } from "@/features/brand/creator-lists"
import type { CreatorList, CreatorListSnapshot } from "@/features/brand/types"

export function createCreatorListStore(scope: string, saved: string[]) {
  const key = `creahive:brand-creator-lists:v1:${scope}`
  const initial: CreatorListSnapshot = { lists: initialCreatorLists(saved), ready: false, error: null }
  let snapshot = initial
  let lastRaw: string | null | undefined
  let memoryOnly = false
  const listeners = new Set<() => void>()
  function getSnapshot() {
    if (typeof window === "undefined" || memoryOnly) return snapshot
    try {
      const raw = window.localStorage.getItem(key)
      if (raw === lastRaw) return snapshot
      lastRaw = raw
      const parsed = raw ? creatorListStorageSchema.safeParse(JSON.parse(raw)) : null
      if (parsed && !parsed.success) throw new Error("Invalid saved lists")
      snapshot = { lists: parsed?.success ? parsed.data.lists : initial.lists, ready: true, error: null }
    } catch {
      memoryOnly = true
      snapshot = { ...snapshot, ready: true, error: "Browser storage could not be read. List changes are temporary in this session." }
    }
    return snapshot
  }
  function update(change: (lists: CreatorList[]) => CreatorList[]) {
    const lists = change(getSnapshot().lists)
    let error = snapshot.error
    if (!memoryOnly) {
      try {
        const raw = JSON.stringify({ version: 1, lists })
        window.localStorage.setItem(key, raw)
        lastRaw = raw
      } catch {
        memoryOnly = true
        error = "Browser storage is unavailable or full. These list changes are temporary until this page closes."
      }
    }
    snapshot = { lists, ready: true, error }
    listeners.forEach((listener) => listener())
  }
  return {
    getSnapshot, getServerSnapshot: () => initial, update,
    removeList(id: string) { update((lists) => lists.filter((list) => list.id !== id)) },
    subscribe(listener: () => void) {
      listeners.add(listener)
      const changed = (event: StorageEvent) => { if (event.key === key || event.key === null) listener() }
      window.addEventListener("storage", changed)
      return () => { listeners.delete(listener); window.removeEventListener("storage", changed) }
    },
  }
}
