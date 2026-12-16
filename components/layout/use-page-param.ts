"use client"

/** Read one query value, including changes that skip a server navigation. */

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { subscribePageSearch } from "@/lib/instant-search"

export function usePageParam(name: string) {
  const routed = useSearchParams().get(name)
  const [override, setOverride] = useState<{ value: string | null } | null>(null)
  const [seen, setSeen] = useState(routed)
  if (routed !== seen) {
    setSeen(routed)
    setOverride(null)
  }
  useEffect(
    () =>
      subscribePageSearch(() => {
        setOverride({ value: new URLSearchParams(window.location.search).get(name) })
      }),
    [name],
  )
  return override ? override.value : routed
}
