/** Thin brand route: data and UI live in features/brand. */
import { BrandPageFrame } from "@/features/brand/components/page-frame"

import { BrandSettingsScreen } from "@/features/brand/components/settings-screen"

export const metadata = { title: "Settings · Brand" }

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>
}) {
  return (
    <BrandPageFrame
      screen="settings"
      searchParams={searchParams}
      render={({ data }) => <BrandSettingsScreen data={data} />}
    />
  )
}
