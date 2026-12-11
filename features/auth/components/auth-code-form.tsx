"use client"

import { useEffect, useState, type FormEvent } from "react"
import { authHover, authPrimary } from "@/features/auth/components/auth-button-classes"
import { OtpBoxes } from "@/features/auth/components/otp-boxes"
import { RippleButton } from "@/features/auth/components/ripple-button"
import { AUTH_RESEND_COOLDOWN_SECONDS, authCopy } from "@/features/auth/constants"
import type { OtpPurpose } from "@/features/auth/schemas"

/** Email-code step: six boxes, optional resend wait, then verify. */
export function AuthCodeForm({
  email,
  purpose,
  pending,
  submitLabel,
  showResend,
  onSubmit,
  onResend,
}: {
  email: string
  purpose: OtpPurpose
  pending: boolean
  submitLabel: string
  showResend?: boolean
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onResend?: () => void
}) {
  const { remaining, restart } = useResendTimer(Boolean(showResend))

  return (
    <form className="mt-6 space-y-4" onSubmit={onSubmit}>
      <input type="hidden" name="email" value={email} />
      <input type="hidden" name="purpose" value={purpose} />
      <OtpBoxes name="code" autoFocus />
      {showResend ? (
        <div className="flex items-center justify-center gap-3">
          <RippleButton
            type="button"
            className={`rounded-full px-3 py-1 text-sm font-medium text-white disabled:opacity-50 ${authHover}`}
            disabled={pending || remaining > 0}
            onClick={() => {
              restart()
              onResend?.()
            }}
          >
            {authCopy.resendCode}
          </RippleButton>
          {remaining > 0 ? (
            <span className="text-sm tabular-nums text-white/80" aria-live="polite">
              {formatMmSs(remaining)}
            </span>
          ) : null}
        </div>
      ) : null}
      <RippleButton className={authPrimary} type="submit" disabled={pending}>
        {submitLabel}
      </RippleButton>
    </form>
  )
}

function useResendTimer(active: boolean) {
  const [remaining, setRemaining] = useState(active ? AUTH_RESEND_COOLDOWN_SECONDS : 0)

  useEffect(() => {
    if (!active || remaining <= 0) return
    const id = window.setTimeout(() => setRemaining((value) => value - 1), 1000)
    return () => window.clearTimeout(id)
  }, [active, remaining])

  return {
    remaining,
    restart() {
      setRemaining(AUTH_RESEND_COOLDOWN_SECONDS)
    },
  }
}

function formatMmSs(total: number) {
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return `${minutes}:${seconds.toString().padStart(2, "0")}`
}
