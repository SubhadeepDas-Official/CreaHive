/** Thin brand route: data and UI live in features/brand. */
import { BrandPageFrame } from "@/features/brand/components/page-frame"

import { BrandHomeScreen } from "@/features/brand/components/home-screen"

export const metadata = { title: "Home · Brand" }

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>
}) {
  return (
    <BrandPageFrame
      screen="home"
      searchParams={searchParams}
      render={({ data }) => <BrandHomeScreen data={data} />}
    />
  )
}
