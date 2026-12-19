"use client"

/** Password change used by both the creator profile and the brand profile. */

import { useState } from "react"
import { LockKeyhole } from "lucide-react"
import { Dialog } from "@/components/shared/dialog"
import { ghostButton, glassPanel, limeButton } from "@/components/shared/glass"
import { TextInput } from "@/components/shared/text-input"
import { AUTH_OTP_LENGTH, AUTH_PASSWORD_MAX, AUTH_PASSWORD_MIN } from "@/features/auth/constants"

type PasswordResult = { ok: true } | { ok: false; message: string; needsCode?: boolean }

export function ProfileSecurity({ email, emailVerified, changePassword, resendCode }: {
  email: string
  emailVerified: boolean
  changePassword: (input: unknown) => Promise<PasswordResult>
  resendCode: () => Promise<PasswordResult>
}) {
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [codeRequired, setCodeRequired] = useState(false)
  const [message, setMessage] = useState("")
  const [success, setSuccess] = useState("")

  function close() {
    if (pending) return
    setOpen(false)
    setCodeRequired(false)
    setMessage("")
  }

  async function submit(form: HTMLFormElement) {
    const fields = new FormData(form)
    const password = String(fields.get("password"))
    if (password !== fields.get("confirm")) {
      setMessage("The new passwords must match.")
      return
    }
    setPending(true)
    setMessage("")
    try {
      const result = await changePassword({
        current: fields.get("current"),
        password,
        confirm: fields.get("confirm"),
        ...(codeRequired ? { code: fields.get("code") } : {}),
      })
      if (result.ok) {
        setOpen(false)
        setCodeRequired(false)
        setSuccess("Password updated.")
      } else {
        if (result.needsCode) setCodeRequired(true)
        setMessage(result.message)
      }
    } catch {
      setMessage("Your password could not be changed. Please try again.")
    } finally {
      setPending(false)
    }
  }

  async function sendCode() {
    setPending(true)
    try {
      const result = await resendCode()
      setMessage(result.ok ? "A new verification code was sent." : result.message)
    } catch {
      setMessage("The verification code could not be sent. Please try again.")
    } finally {
      setPending(false)
    }
  }

  return (
    <section id="security" className={`grid scroll-mt-24 gap-4 p-5 ${glassPanel}`}>
      <div className="flex items-center gap-2"><LockKeyhole size={18} aria-hidden /><h2 className="text-lg font-semibold">Account security</h2></div>
      <div className="grid gap-1">
        <p className="text-sm font-medium">Sign-in email</p>
        <p className="break-all text-sm text-white/75">{email || "Unavailable"}</p>
        <p className="text-xs text-white/65">{emailVerified ? "Verified email" : "Email verification pending"}</p>
      </div>
      <button type="button" className={`${ghostButton} justify-self-start`} onClick={() => { setSuccess(""); setOpen(true) }}>Change password</button>
      {success && <p role="status" className="text-sm">{success}</p>}
      <Dialog open={open} title="Change password" onClose={close}>
        {open && <form onSubmit={event => { event.preventDefault(); void submit(event.currentTarget) }}>
          <fieldset disabled={pending} className="grid gap-4">
            <TextInput name="current" type="password" label="Current password" autoComplete="current-password" required maxLength={AUTH_PASSWORD_MAX} />
            <TextInput name="password" type="password" label="New password" autoComplete="new-password" required
              minLength={AUTH_PASSWORD_MIN} maxLength={AUTH_PASSWORD_MAX} hint={`At least ${AUTH_PASSWORD_MIN} characters.`} />
            <TextInput name="confirm" type="password" label="Confirm new password" autoComplete="new-password" required maxLength={AUTH_PASSWORD_MAX} />
            {codeRequired && <>
              <TextInput name="code" label="Email verification code" autoComplete="one-time-code" inputMode="numeric"
                pattern={`[0-9]{${AUTH_OTP_LENGTH}}`} maxLength={AUTH_OTP_LENGTH} required />
              <button type="button" className={`${ghostButton} justify-self-start`} onClick={() => void sendCode()}>Send a new code</button>
            </>}
            {message && <p role="status" className="text-sm">{message}</p>}
            <div className="flex flex-wrap gap-2">
              <button type="submit" className={limeButton}>{pending ? "Updating…" : "Update password"}</button>
              <button type="button" className={ghostButton} onClick={close}>Cancel</button>
            </div>
          </fieldset>
        </form>}
      </Dialog>
    </section>
  )
}
