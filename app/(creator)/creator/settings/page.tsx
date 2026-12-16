import type { Metadata } from "next"
import { SettingsScreen } from "@/features/creator/components/settings-screen"
import { paymentsEnabled } from "@/server/app-settings"
import { getCreatorNotificationPrefs, getPayoutMask } from "@/features/creator/queries"
import { waitForLoadingPreview } from "@/lib/list-preview"

export const metadata: Metadata = { title: "Settings" }

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ preview?: string }> }) {
  await waitForLoadingPreview(searchParams)
  const [prefs, saved, paymentsOn] = await Promise.all([getCreatorNotificationPrefs(), getPayoutMask(), paymentsEnabled()])
  return <SettingsScreen prefs={prefs} payoutLast4={saved?.last4 ?? null} paymentsEnabled={paymentsOn} />
}
