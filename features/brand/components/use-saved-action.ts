"use client"

/** Runs a server action, shows its message, and refreshes the page when it saved. */

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useDemoToast } from "@/components/shared/demo-toast"

export function useSavedAction() {
  const toast = useDemoToast()
  const router = useRouter()
  const [pending, setPending] = useState(false)

  async function run(action: () => Promise<{ ok: boolean; message: string }>) {
    if (pending) return false
    setPending(true)
    try {
      const result = await action()
      toast(result.message)
      if (result.ok) router.refresh()
      return result.ok
    } catch {
      toast("That could not be saved. Try again.")
      return false
    } finally {
      setPending(false)
    }
  }

  return { pending, run }
}
