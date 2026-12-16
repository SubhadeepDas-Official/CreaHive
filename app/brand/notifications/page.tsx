/** Thin brand route: data and UI live in features/brand. */
import { BrandPageFrame } from "@/features/brand/components/page-frame"
import { BrandNotificationsScreen } from "@/features/brand/components/notifications-screen"
import { markAllNotificationsRead } from "@/features/notifications/actions"

export const metadata = { title: "Notifications · Brand" }

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>
}) {
  return (
    <BrandPageFrame
      screen="notifications"
      searchParams={searchParams}
      render={({ data }) => <BrandNotificationsScreen data={data} markAll={markAllNotificationsRead} />}
    />
  )
}
