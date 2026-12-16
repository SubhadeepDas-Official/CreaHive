"use client"
import { useSyncExternalStore } from "react"
const subscribe = (update: () => void) => {
  window.addEventListener("online", update); window.addEventListener("offline", update)
  return () => { window.removeEventListener("online", update); window.removeEventListener("offline", update) }
}
export function useChatConnection(connected = true) {
  const online = useSyncExternalStore(subscribe, () => navigator.onLine, () => true)
  return online && connected
}
