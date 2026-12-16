/** Thin brand route: data and UI live in features/brand. */
import { BrandPageFrame } from "@/features/brand/components/page-frame"

import { BrandExploreScreen } from "@/features/brand/components/explore-screen"

export const metadata = { title: "Explore · Brand" }

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>
}) {
  return (
    <BrandPageFrame
      screen="explore"
      searchParams={searchParams}
      render={({ data }) => <BrandExploreScreen data={data} />}
    />
  )
}
