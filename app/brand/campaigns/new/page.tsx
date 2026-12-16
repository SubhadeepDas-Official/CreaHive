/** Thin brand route: data and UI live in features/brand. */
import { BrandPageFrame } from "@/features/brand/components/page-frame"

import { CampaignForm } from "@/features/brand/components/campaign-form"

export const metadata = { title: "New · Brand" }

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string; list?: string | string[] }>
}) {
  return (
    <BrandPageFrame
      screen="new"
      searchParams={searchParams}
      render={({ data, initialListId }) => <CampaignForm key={initialListId} now={data.now} creators={data.creators} initialListId={initialListId} paymentsEnabled={data.paymentsEnabled} />}
    />
  )
}
