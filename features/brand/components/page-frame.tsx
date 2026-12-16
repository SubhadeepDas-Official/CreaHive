/** Shared server loading/data boundary without importing unrelated client screens. */
import { Suspense, type ReactNode } from "react"
import { notFound } from "next/navigation"
import { BrandPageSkeleton } from "@/features/brand/components/page-skeleton"
import { PreviewFrame } from "@/components/shared/preview-frame"
import { readListPreview } from "@/lib/list-preview"
import { brandCampaignNavigation } from "@/config/dashboard-navigation"
import {
  workspaceTabs,
  brandCampaignTabs,
  brandTaskViews,
} from "@/features/brand/constants"
import { getBrandDashboard } from "@/features/brand/queries"
import type { BrandScreen, BrandPageContext } from "@/features/brand/types"

export async function BrandPageFrame({
  screen,
  id,
  searchParams,
  render,
  fixture = false,
}: {
  screen: BrandScreen
  id?: string
  fixture?: boolean
  searchParams: Promise<{ preview?: string; tab?: string | string[]; list?: string | string[]; view?: string | string[] }>
  render: (context: BrandPageContext) => ReactNode
}) {
  const preview = await readListPreview(searchParams)
  const data = await getBrandDashboard(preview === "empty" && !id, fixture)
  const requestedTab =
    screen === "workspace" || screen === "campaigns"
      ? (await searchParams).tab
      : undefined
  const initialTab =
    (screen === "campaigns"
      ? [...brandCampaignTabs, ...brandTaskViews]
      : workspaceTabs
    ).find((tab) => tab.id === requestedTab)?.id ??
    (screen === "campaigns" ? "draft" : "overview")
  const requestedList = screen === "new" ? (await searchParams).list : undefined
  const initialListId = typeof requestedList === "string" ? requestedList : undefined
  const campaign = data.campaigns.find((item) => item.id === id)
  if (id && !campaign) notFound()
  const requestedView = campaign ? (await searchParams).view : undefined
  const campaignView = brandCampaignNavigation.find((item) => item.id === requestedView)
  const readOnly = screen === "edit" && campaign?.status !== "draft"
  return (
    <Suspense
      fallback={
        <BrandPageSkeleton
          screen={readOnly ? "workspace" : screen}
          readOnly={readOnly}
          funding={campaign?.status === "awaiting_funding"}
        />
      }
    >
      <PreviewFrame
        preview={preview === "empty" ? "ready" : preview}
        emptyTitle="Nothing here yet"
        emptyBody="Start your first brand campaign."
      >
        {render({ data, campaign, initialTab, initialListId, campaignView, accountBacked: !fixture })}
      </PreviewFrame>
    </Suspense>
  )
}
