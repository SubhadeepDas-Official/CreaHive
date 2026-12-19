"use client"

import { PageHeader } from "@/components/shared/page-header"
import {
  NotificationPrefs,
  PasswordForm,
  DeleteForm,
} from "@/components/shared/account-settings-forms"
import { deleteOwnAccount, saveBrandBilling, saveNotificationPrefs, updateAccountPassword } from "@/features/account/settings-actions"
import { BillingForm } from "@/features/brand/components/billing-form"
import type { BrandData } from "@/features/brand/types"

export function BrandSettingsScreen({ data, accountBacked = true }: { data: BrandData; accountBacked?: boolean }) {
  return (
    <div className="grid gap-4">
      <PageHeader
        title="Settings"
        subtitle={data.paymentsEnabled ? "Manage your notification, billing, and account preferences." : "Manage your notification and account preferences."}
      />
      <div className="grid items-start gap-4 md:grid-cols-2">
        <NotificationPrefs paymentLabel="Payments and invoices" initial={data.notificationPrefs} save={accountBacked ? saveNotificationPrefs : undefined} />
        <PasswordForm save={accountBacked ? updateAccountPassword : undefined} />
      </div>
      {data.paymentsEnabled ? (
        <BillingForm company={data.brand.brand_name} initial={data.billing} save={accountBacked ? saveBrandBilling : undefined} />
      ) : null}
      <DeleteForm save={accountBacked ? deleteOwnAccount : undefined} />
    </div>
  )
}
