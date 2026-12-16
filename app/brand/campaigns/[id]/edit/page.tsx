/** Thin brand route: data and UI live in features/brand. */
import { BrandPageFrame } from "@/features/brand/components/page-frame"

import { CampaignForm } from "@/features/brand/components/campaign-form"
import { BrandWorkspaceScreen } from "@/features/brand/components/workspace-screen"

export const metadata = { title: "Edit · Brand" }

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ preview?: string; view?: string | string[] }>
}) {
  const { id } = await params
  return (
    <BrandPageFrame
      screen="edit"
      id={id}
      searchParams={searchParams}
      render={({ data, campaign, campaignView }) =>
        campaign!.status === "draft" ? (
          <CampaignForm now={data.now} campaign={campaign} campaignView={campaignView} paymentsEnabled={data.paymentsEnabled} />
        ) : (
          <BrandWorkspaceScreen data={data} campaign={campaign!} campaignView={campaignView} readOnly />
        )
      }
    />
  )
}
