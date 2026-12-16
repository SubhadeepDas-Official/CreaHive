"use client"

import Link from "next/link"
import { PageHeader } from "@/components/shared/page-header"
import {
  NotificationPrefs,
  DeleteForm,
} from "@/components/shared/account-settings-forms"
import { ghostButton, glassPanel } from "@/components/shared/glass"
import { deleteOwnAccount, saveBrandBilling, saveNotificationPrefs } from "@/features/account/settings-actions"
import { BillingForm } from "@/features/brand/components/billing-form"
import { useBrandUI } from "@/features/brand/components/brand-ui-provider"
import { routes } from "@/config/routes"
import type { BrandData } from "@/features/brand/types"

export function BrandSettingsScreen({ data, accountBacked = true }: { data: BrandData; accountBacked?: boolean }) {
  const { href } = useBrandUI()
  return (
    <div className="grid gap-4">
      <PageHeader
        title="Settings"
        subtitle={data.paymentsEnabled ? "Manage your notification, billing, and account preferences." : "Manage your notification and account preferences."}
      />
      <NotificationPrefs paymentLabel="Payments and invoices" initial={data.notificationPrefs} save={accountBacked ? saveNotificationPrefs : undefined} />
      {data.paymentsEnabled ? (
        <BillingForm company={data.brand.brand_name} initial={data.billing} save={accountBacked ? saveBrandBilling : undefined} />
      ) : null}
      <section className={`grid gap-3 p-5 ${glassPanel}`}>
        <h2 className="text-lg font-semibold">Account security</h2>
        <Link href={href(`${routes.brandAccountProfile}#security`)} className={`${ghostButton} justify-self-start`}>
          Manage password
        </Link>
      </section>
      <DeleteForm save={accountBacked ? deleteOwnAccount : undefined} />
    </div>
  )
}
