"use client"

/** Brand notifications reuse the existing unread card and date helper. */
import { useState } from "react"
import { PageHeader } from "@/components/shared/page-header"
import { useClearNotifications } from "@/features/notifications/components/unread-provider"
import { MarkAllReadButton } from "@/components/shared/mark-all-read"
import { NotificationItem } from "@/components/shared/notification-item"
import { EmptyState } from "@/components/shared/empty-state"
import { useBrandUI } from "@/features/brand/components/brand-ui-provider"
import { routes } from "@/config/routes"
import { formatKolkataDate } from "@/lib/format"
import type { BrandData } from "@/features/brand/types"

export function BrandNotificationsScreen({
  data,
  markAll,
}: {
  data: BrandData
  markAll: () => Promise<{ ok: boolean; message: string }>
}) {
  const { href } = useBrandUI()
  const clearBadge = useClearNotifications()
  const [readIds, setReadIds] = useState<string[]>([])
  const visible = data.notifications.map((item) => ({
    ...item,
    unread: item.unread && !readIds.includes(item.id),
  }))
  const unread = visible.some((item) => item.unread)
  return (
    <div className="grid gap-4">
      <PageHeader
        title="Notifications"
        subtitle="Campaign updates and work that needs your attention."
      />
      <MarkAllReadButton
        markAll={markAll}
        disabled={!unread}
        onCleared={() => {
          clearBadge()
          setReadIds(data.notifications.map((item) => item.id))
        }}
      />
      {data.notifications.length ? (
        <ul className="grid gap-3">
          {visible.map((item) => (
            <li key={item.id}>
              <NotificationItem
                href={href(item.href || routes.brandCampaign(item.campaignId))}
                title={item.title}
                body={item.body}
                unread={item.unread}
                when={`${formatKolkataDate(item.at)} IST`}
              />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          title="No notifications yet"
          body="Updates about your campaigns will appear here."
        />
      )}
    </div>
  )
}
