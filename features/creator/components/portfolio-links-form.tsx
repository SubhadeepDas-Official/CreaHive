"use client"

/** The creator replaces sample links. Social profiles are rejected before they are saved. */

import { useState } from "react"
import { socialPortfolioMessage } from "@/config/blocked-portfolio-hosts"
import { glassField, limeButton } from "@/components/shared/glass"
import { portfolioLinkSchema } from "@/features/onboarding/schema-fields"

export function PortfolioLinksForm({
  initialLinks,
  save,
}: {
  initialLinks: string[]
  save: (links: string[]) => Promise<{ ok: boolean; message: string }>
}) {
  const [links, setLinks] = useState(initialLinks.length ? initialLinks : [""])
  const [message, setMessage] = useState("")
  const [pending, setPending] = useState(false)

  function change(index: number, value: string) {
    setLinks((current) => current.map((link, item) => (item === index ? value : link)))
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (pending) return
    const filled = links.map((link) => link.trim()).filter((link) => link !== "")
    for (const link of filled) {
      const parsed = portfolioLinkSchema.safeParse(link)
      if (!parsed.success) {
        setMessage(parsed.error.issues[0]?.message ?? socialPortfolioMessage)
        return
      }
    }
    if (filled.length < 1) {
      setMessage("Add a link.")
      return
    }
    setPending(true)
    setMessage("")
    const result = await save(filled)
    setMessage(result.message)
    setPending(false)
  }

  return (
    <form className="grid gap-2" onSubmit={(event) => void submit(event)}>
      <p className="text-xs text-white/70">{socialPortfolioMessage}</p>
      {links.map((link, index) => (
        <input
          key={index}
          value={link}
          inputMode="url"
          aria-label={`Sample link ${index + 1}`}
          placeholder="https://drive.google.com/…"
          onChange={(event) => change(index, event.target.value)}
          className={glassField}
        />
      ))}
      {message ? <p className="text-sm text-white/80" role="status">{message}</p> : null}
      <button type="submit" className={`${limeButton} justify-self-start`} disabled={pending}>
        Save sample links
      </button>
    </form>
  )
}
