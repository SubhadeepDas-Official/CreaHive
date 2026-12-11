"use client"

import { useState } from "react"
import { glassField, glassPanel, limeButton } from "@/components/shared/glass"
import { PageHeader } from "@/components/shared/page-header"
import { PayoutForm } from "@/features/creator/components/payout-form"
import { useDemoForm } from "@/features/creator/components/use-demo-form"
import { deleteAccountSchema, notificationPrefsSchema, passwordChangeSchema } from "@/features/creator/schemas"

/** Notification switches, payout details, password, and delete. None of these are saved. */

export function SettingsScreen() {
  return (
    <div className="grid gap-4">
      <PageHeader title="Settings" subtitle="These forms are checked on this page. Nothing is stored yet." />
      <NotificationPrefs />
      <section className={`grid gap-3 p-4 ${glassPanel}`}>
        <h2 className="text-lg font-semibold">Payout details</h2>
        <PayoutForm />
      </section>
      <PasswordForm />
      <DeleteForm />
    </div>
  )
}

function NotificationPrefs() {
  const submitDemo = useDemoForm()
  const [prefs, setPrefs] = useState({ campaign_updates: true, messages: true, payouts: true })
  const [error, setError] = useState("")
  return (
    <form
      className={`grid gap-3 p-4 ${glassPanel}`}
      onSubmit={(event) => {
        event.preventDefault()
        setError(submitDemo(notificationPrefsSchema, prefs) ?? "")
      }}
    >
      <h2 className="text-lg font-semibold">Notifications</h2>
      <Pref label="Campaign updates" checked={prefs.campaign_updates} onChange={(value) => setPrefs({ ...prefs, campaign_updates: value })} />
      <Pref label="Messages" checked={prefs.messages} onChange={(value) => setPrefs({ ...prefs, messages: value })} />
      <Pref label="Payouts" checked={prefs.payouts} onChange={(value) => setPrefs({ ...prefs, payouts: value })} />
      {error ? <p className="text-sm text-rose-200">{error}</p> : null}
      <button type="submit" className={limeButton}>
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

function PasswordForm() {
  const submitDemo = useDemoForm()
  const [current, setCurrent] = useState("")
  const [next, setNext] = useState("")
  const [confirm, setConfirm] = useState("")
  const [error, setError] = useState("")
  return (
    <form
      className={`grid gap-3 p-4 ${glassPanel}`}
      onSubmit={(event) => {
        event.preventDefault()
        setError(submitDemo(passwordChangeSchema, { current, next, confirm }) ?? "")
      }}
    >
      <h2 className="text-lg font-semibold">Change password</h2>
      <input type="password" value={current} onChange={(event) => setCurrent(event.target.value)} placeholder="Current password" aria-label="Current password" className={glassField} />
      <input type="password" value={next} onChange={(event) => setNext(event.target.value)} placeholder="New password" aria-label="New password" className={glassField} />
      <input type="password" value={confirm} onChange={(event) => setConfirm(event.target.value)} placeholder="Confirm new password" aria-label="Confirm new password" className={glassField} />
      {error ? <p className="text-sm text-rose-200">{error}</p> : null}
      <button type="submit" className={limeButton}>
        Update password
      </button>
    </form>
  )
}

function DeleteForm() {
  const submitDemo = useDemoForm()
  const [confirm, setConfirm] = useState("")
  const [error, setError] = useState("")
  return (
    <form
      className={`grid gap-3 p-4 ${glassPanel}`}
      onSubmit={(event) => {
        event.preventDefault()
        setError(submitDemo(deleteAccountSchema, { confirm }) ?? "")
      }}
    >
      <h2 className="text-lg font-semibold">Delete account</h2>
      <p className="text-sm text-white/70">Type DELETE to confirm. This demo does not delete anything.</p>
      <input value={confirm} onChange={(event) => setConfirm(event.target.value)} aria-label="Type DELETE" className={glassField} />
      {error ? <p className="text-sm text-rose-200">{error}</p> : null}
      <button type="submit" className="h-11 rounded-full bg-rose-200 px-4 text-sm font-semibold text-rose-950">
        Delete account
      </button>
    </form>
  )
}
