"use client"

/** Clears the unread dot on every notice for the signed-in user. */

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ghostButton } from "@/components/shared/glass"

export function MarkAllReadButton({
  markAll,
  disabled = false,
  onCleared,
}: {
  markAll: () => Promise<{ ok: boolean; message: string }>
  disabled?: boolean
  onCleared?: () => void
}) {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState("")

  async function click() {
    if (pending || disabled) return
    setPending(true)
    const result = await markAll()
    setMessage(result.message)
    setPending(false)
    if (result.ok) {
      onCleared?.()
      router.refresh()
    }
  }

  return (
    <div className="grid justify-items-start gap-2">
      <button type="button" className={ghostButton} disabled={pending || disabled} onClick={() => void click()}>
        Mark all read
      </button>
      {message ? <p className="text-sm text-white/75" role="status">{message}</p> : null}
    </div>
  )
}
