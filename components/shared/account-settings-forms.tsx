"use client"

/** Account forms shared by brands and creators. They save when a server action is passed. */
import { useState } from "react"
import { glassField, glassPanel, limeButton } from "@/components/shared/glass"
import { AUTH_OTP_LENGTH } from "@/features/auth/constants"
import { routes } from "@/config/routes"
import {
  deleteAccountSchema,
  notificationPrefsSchema,
  passwordChangeSchema,
} from "@/lib/ui-schemas"
import type { AccountPrefs } from "@/features/brand/types"

type Save = (input: unknown) => Promise<{ ok: boolean; message: string; needsCode?: boolean }>

export function NotificationPrefs({
  paymentLabel = "Payouts",
  initial,
  save,
}: {
  paymentLabel?: string
  initial?: AccountPrefs
  save?: Save
}) {
  const [prefs, setPrefs] = useState(initial ?? { campaign_updates: true, messages: true, payouts: true })
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  return (
    <form
      className={`grid gap-3 p-4 ${glassPanel}`}
      onSubmit={(event) => {
        event.preventDefault()
        const parsed = notificationPrefsSchema.safeParse(prefs)
        if (!parsed.success || !save) {
          setError(save ? "Check the switches and try again." : "Open settings from your account to save these.")
          return
        }
        void save(parsed.data).then((result) => {
          setError(result.ok ? "" : result.message)
          setNotice(result.ok ? result.message : "")
        })
      }}
    >
      <h2 className="text-lg font-semibold">Notifications</h2>
      <Pref label="Campaign updates" checked={prefs.campaign_updates} onChange={(value) => setPrefs({ ...prefs, campaign_updates: value })} />
      <Pref label="Messages" checked={prefs.messages} onChange={(value) => setPrefs({ ...prefs, messages: value })} />
      <Pref label={paymentLabel} checked={prefs.payouts} onChange={(value) => setPrefs({ ...prefs, payouts: value })} />
      {error ? <p role="alert" className="text-sm text-rose-200">{error}</p> : null}
      {notice ? <p role="status" className="text-sm">{notice}</p> : null}
      <button
        type="submit"
        className="inline-flex h-11 w-full items-center justify-center rounded-xl border-[2.5px] border-black px-4 text-sm font-extrabold text-zinc-950 shadow-[3px_3px_0_#111]"
        style={{ backgroundColor: "#7fd4ff" }}
      >
        Save preferences
      </button>
    </form>
  )
}

function Pref({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <button
      type="button"
      aria-pressed={checked}
      onClick={() => onChange(!checked)}
      className={checked ? "h-11 rounded-full bg-hive-lime px-4 text-left text-sm font-semibold text-zinc-950" : "h-11 rounded-full border border-white/30 px-4 text-left text-sm"}
    >
      {label}
      {checked ? " · on" : " · off"}
    </button>
  )
}

export function PasswordForm({ save }: { save?: Save }) {
  const [current, setCurrent] = useState("")
  const [next, setNext] = useState("")
  const [confirm, setConfirm] = useState("")
  const [code, setCode] = useState("")
  const [needsCode, setNeedsCode] = useState(false)
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  return (
    <form
      className={`settings-password-card grid gap-3 p-4 ${glassPanel}`}
      onSubmit={(event) => {
        event.preventDefault()
        const parsed = passwordChangeSchema.safeParse({ current, next, confirm })
        if (!parsed.success || !save) {
          setError(parsed.success ? "Sign in to change your password." : parsed.error.issues[0]?.message ?? "Check the passwords.")
          return
        }
        void save({ ...parsed.data, ...(needsCode ? { code } : {}) }).then((result) => {
          setNeedsCode(!!result.needsCode)
          setError(result.ok ? "" : result.message)
          setNotice(result.ok ? result.message : "")
          if (result.ok) { setCurrent(""); setNext(""); setConfirm(""); setCode("") }
        })
      }}
    >
      <h2 className="text-lg font-semibold">Change password</h2>
      <input type="password" value={current} onChange={(event) => setCurrent(event.target.value)} placeholder="Current password" aria-label="Current password" autoComplete="current-password" className={glassField} />
      <input type="password" value={next} onChange={(event) => setNext(event.target.value)} placeholder="New password" aria-label="New password" autoComplete="new-password" className={glassField} />
      <input type="password" value={confirm} onChange={(event) => setConfirm(event.target.value)} placeholder="Confirm new password" aria-label="Confirm new password" autoComplete="new-password" className={glassField} />
      {needsCode ? <input value={code} onChange={(event) => setCode(event.target.value)} inputMode="numeric" maxLength={AUTH_OTP_LENGTH} placeholder="Email code" aria-label="Email verification code" className={glassField} /> : null}
      {error ? <p role="alert" className="text-sm text-rose-200">{error}</p> : null}
      {notice ? <p role="status" className="text-sm">{notice}</p> : null}
      <button type="submit" className={limeButton}>Update password</button>
    </form>
  )
}

export function DeleteForm({ save }: { save?: Save }) {
  const [confirm, setConfirm] = useState("")
  const [error, setError] = useState("")
  return (
    <form
      className={`grid gap-3 p-4 ${glassPanel}`}
      onSubmit={(event) => {
        event.preventDefault()
        const parsed = deleteAccountSchema.safeParse({ confirm })
        if (!parsed.success || !save) {
          setError(parsed.success ? "Sign in to delete this account." : parsed.error.issues[0]?.message ?? "Type DELETE to confirm.")
          return
        }
        void save(parsed.data).then((result) => {
          if (!result.ok) { setError(result.message); return }
          window.location.assign(routes.getStarted)
        })
      }}
    >
      <h2 className="text-lg font-semibold">Delete account</h2>
      <p className="text-sm text-white/70">Type DELETE to permanently delete this account and its sign-in.</p>
      <input value={confirm} onChange={(event) => setConfirm(event.target.value)} aria-label="Type DELETE" className={glassField} />
      {error ? <p role="alert" className="text-sm text-rose-200">{error}</p> : null}
      <button type="submit" className="settings-delete-button inline-flex h-11 w-full items-center justify-center rounded-xl border-[2.5px] border-black bg-[#ff5a7a] px-4 text-sm font-extrabold text-zinc-950 shadow-[3px_3px_0_#111]">Delete account</button>
    </form>
  )
}
