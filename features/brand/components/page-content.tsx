/** Development preview dispatcher. Product routes import their own screen directly. */
import { markAllNotificationsRead } from "@/features/notifications/actions"
import { BrandPageFrame } from "@/features/brand/components/page-frame"
import { BrandHomeScreen } from "@/features/brand/components/home-screen"
import { BrandCampaignsScreen } from "@/features/brand/components/campaigns-screen"
import { BrandExploreScreen } from "@/features/brand/components/explore-screen"
import { BrandMessagesScreen } from "@/features/brand/components/messages-screen"
import { BrandPaymentsScreen } from "@/features/brand/components/payments-screen"
import { BrandAnalyticsScreen } from "@/features/brand/components/analytics-screen"
import { BrandNotificationsScreen } from "@/features/brand/components/notifications-screen"
import { BrandProfileScreen } from "@/features/brand/components/profile-screen"
import { BrandSettingsScreen } from "@/features/brand/components/settings-screen"
import { BrandWorkspaceScreen } from "@/features/brand/components/workspace-screen"
import { CampaignForm } from "@/features/brand/components/campaign-form"
import type { BrandScreen } from "@/features/brand/types"

export function BrandPageContent({
  screen,
  id,
  searchParams,
}: {
  screen: BrandScreen
  id?: string
  searchParams: Promise<{ preview?: string; tab?: string | string[]; list?: string | string[]; view?: string | string[] }>
}) {
  return (
    <BrandPageFrame
      screen={screen}
      id={id}
      fixture
      searchParams={searchParams}
      render={({ data, campaign, initialTab, initialListId, campaignView, accountBacked }) => {
        const screens = {
          home: <BrandHomeScreen data={data} />,
          campaigns: (
            <BrandCampaignsScreen data={data} initialTab={initialTab} />
          ),
          explore: <BrandExploreScreen data={data} />,
          messages: <BrandMessagesScreen data={data} />,
          payments: <BrandPaymentsScreen data={data} />,
          analytics: <BrandAnalyticsScreen data={data} />,
          notifications: <BrandNotificationsScreen data={data} markAll={markAllNotificationsRead} />,
          profile: <BrandProfileScreen data={data} />,
          settings: <BrandSettingsScreen data={data} accountBacked={accountBacked} />,
          new: <CampaignForm key={initialListId} now={data.now} creators={data.creators} initialListId={initialListId} accountBacked={accountBacked} paymentsEnabled={data.paymentsEnabled} />,
          workspace: campaign ? (
            <BrandWorkspaceScreen
              key={`${campaign.id}:${initialTab}`}
              data={data}
              campaign={campaign}
              initialTab={initialTab}
              campaignView={campaignView}
            />
          ) : null,
          edit: campaign ? (
            campaign.status === "draft" ? (
              <CampaignForm now={data.now} campaign={campaign} campaignView={campaignView} accountBacked={accountBacked} paymentsEnabled={data.paymentsEnabled} />
            ) : (
              <BrandWorkspaceScreen data={data} campaign={campaign} campaignView={campaignView} readOnly />
            )
          ) : null,
        }
        return screens[screen]
      }}
    />
  )
}
