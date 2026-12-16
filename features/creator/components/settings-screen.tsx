"use client"
import { NotificationPrefs, PasswordForm, DeleteForm } from "@/components/shared/account-settings-forms"
import { deleteOwnAccount, saveCreatorPayout, saveNotificationPrefs, updateAccountPassword } from "@/features/account/settings-actions"

import { glassPanel } from "@/components/shared/glass"
import { PageHeader } from "@/components/shared/page-header"
import { PayoutForm } from "@/features/creator/components/payout-form"
import type { AccountPrefs } from "@/features/brand/types"


/** Notification switches, encrypted payout details, password, and account deletion. */

export function SettingsScreen({ prefs, payoutLast4, paymentsEnabled }: {
  prefs: AccountPrefs
  payoutLast4: string | null
  paymentsEnabled: boolean
}) {
  return (
    <div className="grid gap-4">
      <PageHeader title="Settings" subtitle="These choices are saved to your account." />
      <NotificationPrefs initial={prefs} save={saveNotificationPrefs} />
      {paymentsEnabled ? (
        <section className={`grid gap-3 p-4 ${glassPanel}`}>
          <h2 className="text-lg font-semibold">Payout details</h2>
          <PayoutForm save={saveCreatorPayout} savedLast4={payoutLast4} />
        </section>
      ) : null}
      <PasswordForm save={updateAccountPassword} />
      <DeleteForm save={deleteOwnAccount} />
    </div>
  )
}
