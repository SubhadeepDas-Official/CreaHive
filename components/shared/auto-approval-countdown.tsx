"use client"

/** A live countdown uses the supplied server clock for a stable initial render. */
import { useCallback, useSyncExternalStore } from "react"
import { formatKolkataDate } from "@/lib/format"

function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, 60_000)
  return () => window.clearInterval(timer)
}
export function AutoApprovalCountdown({
  deadline,
  now,
}: {
  deadline: string
  now: string
}) {
  const snapshot = useCallback(() => Math.floor(Date.now() / 60_000), [])
  const server = useCallback(() => Math.floor(Date.parse(now) / 60_000), [now])
  const minute = useSyncExternalStore(subscribe, snapshot, server)
  const remaining = Math.max(
    0,
    Math.ceil(Date.parse(deadline) / 60_000) - minute
  )
  const days = Math.floor(remaining / 1440),
    hours = Math.floor((remaining % 1440) / 60)
  return (
    <p className="text-xs text-amber-200">
      Auto-approval{" "}
      {remaining === 0 ? "due now" : `in ${days}d ${hours}h ${remaining % 60}m`}{" "}
      · review by {formatKolkataDate(deadline)} IST
    </p>
  )
}
