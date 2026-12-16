/** Thin brand route: data and UI live in features/brand. */
import { BrandPageFrame } from "@/features/brand/components/page-frame"

import { BrandCampaignsScreen } from "@/features/brand/components/campaigns-screen"

export const metadata = { title: "Campaigns · Brand" }

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>
}) {
  return (
    <BrandPageFrame
      screen="campaigns"
      searchParams={searchParams}
      render={({ data, initialTab }) => (
        <BrandCampaignsScreen data={data} initialTab={initialTab} />
      )}
    />
  )
}
