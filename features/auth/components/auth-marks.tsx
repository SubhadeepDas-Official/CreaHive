"use client"

import { useEffect, useRef } from "react"
import { authFill, authHover } from "@/features/auth/components/auth-button-classes"
import { RippleLabel } from "@/features/auth/components/ripple-button"
import { authCopy } from "@/features/auth/constants"

/** Small icons and the brand/creator picker used on the auth card. */

const ROLE_GLOW_MS = 320

function playRoleGlow(root: HTMLElement) {
  return [...root.querySelectorAll("label")].map((node) =>
    node.animate(
      [
        { borderColor: "rgb(255 255 255 / 0.3)" },
        { borderColor: "rgb(239 68 68)" },
      ],
      { duration: ROLE_GLOW_MS, direction: "alternate", easing: "ease-in-out", iterations: 4 },
    ),
  )
}

export function EyeIcon({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
      <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="12" cy="12" r="2.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      {open ? null : <path d="M5 19 19 5" stroke="currentColor" strokeWidth="1.6" />}
    </svg>
  )
}

export function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
      <path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z" />
      <path fill="#34A853" d="M12 22c2.7 0 5-1 6.6-2.5l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z" />
      <path fill="#FBBC05" d="M6.4 13.9a6 6 0 0 1 0-3.8V7.5H3.1a10 10 0 0 0 0 9l3.3-2.6z" />
      <path fill="#EA4335" d="M12 6.4c1.5 0 2.8.5 3.8 1.5l2.8-2.8A10 10 0 0 0 3.1 7.5l3.3 2.6C7.2 8.2 9.4 6.4 12 6.4z" />
    </svg>
  )
}

export function RolePicker({
  role,
  warnKey,
  onChange,
}: {
  role: "brand" | "creator" | null
  warnKey: number
  onChange: (role: "brand" | "creator") => void
}) {
  const rootRef = useRef<HTMLFieldSetElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root || warnKey === 0) return
    const animations = playRoleGlow(root)
    return () => animations.forEach((animation) => animation.cancel())
  }, [warnKey])

  return (
    <fieldset ref={rootRef} aria-required="true" aria-invalid={warnKey > 0 || undefined}>
      <legend className="sr-only">Account type</legend>
      <p className="sr-only" aria-live="assertive">
        {warnKey > 0 ? authCopy.roleRequired : ""}
      </p>
      <div className="grid grid-cols-2 gap-2">
        {(["brand", "creator"] as const).map((option) => (
          <RippleLabel
            key={option}
            className={`grid h-11 place-items-center rounded-full border text-sm font-semibold ${authHover} ${role === option ? authFill : "border-white/30 text-white/70"}`}
          >
            <input
              className="sr-only"
              type="radio"
              name="role"
              value={option}
              checked={role === option}
              onChange={() => onChange(option)}
            />
            {option === "brand" ? "I'm a brand" : "I'm a creator"}
          </RippleLabel>
        ))}
      </div>
    </fieldset>
  )
}
