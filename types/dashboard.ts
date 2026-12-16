/** Shared shell data contains only the public display fields needed by navigation. */
export type DashboardRole = "creator" | "brand"
export type DashboardShellData = {
  name: string
  initials: string
  notificationUnread: number
  messageUnread: number
  campaignCounts?: Record<string, number>
}
