"use client"

import { useState } from "react"
import { glassPanel } from "@/components/shared/glass"

/** Video picker. The parent checks the file and decides what the click does. */

export function FileUploadBox({
  label,
  hint,
  accept,
  onFile,
}: {
  label: string
  hint: string
  accept: string
  onFile: (file: File) => string | null | Promise<string | null>
}) {
  const [message, setMessage] = useState("")
  const [hot, setHot] = useState(false)

  function take(file: File | undefined) {
    if (!file) return
    void Promise.resolve(onFile(file)).then((message) => setMessage(message ?? "Saved."))
  }

  return (
    <label
      className={`block cursor-pointer px-4 py-8 text-center ${glassPanel} ${hot ? "border-hive-lime" : ""}`}
      onDragOver={(event) => {
        event.preventDefault()
        setHot(true)
      }}
      onDragLeave={() => setHot(false)}
      onDrop={(event) => {
        event.preventDefault()
        setHot(false)
        take(event.dataTransfer.files[0])
      }}
    >
      <span className="block text-sm font-semibold">{label}</span>
      <span className="mt-1 block text-xs text-white/65">{hint}</span>
      <input
        type="file"
        accept={accept}
        className="sr-only"
        onChange={(event) => take(event.target.files?.[0])}
      />
      {message ? <span className="mt-3 block text-sm text-rose-200">{message}</span> : null}
    </label>
  )
}
