/** Thin brand route: data and UI live in features/brand. */
import { BrandPageFrame } from "@/features/brand/components/page-frame"

import { BrandAnalyticsScreen } from "@/features/brand/components/analytics-screen"

export const metadata = { title: "Analytics · Brand" }

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>
}) {
  return (
    <BrandPageFrame
      screen="analytics"
      searchParams={searchParams}
      render={({ data }) => <BrandAnalyticsScreen data={data} />}
    />
  )
}
