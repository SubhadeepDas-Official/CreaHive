/** Thin brand route: data and UI live in features/brand. */
import { BrandPageFrame } from "@/features/brand/components/page-frame"

import { BrandWorkspaceScreen } from "@/features/brand/components/workspace-screen"

export const metadata = { title: "Workspace · Brand" }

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
      screen="workspace"
      id={id}
      searchParams={searchParams}
      render={({ data, campaign, initialTab, campaignView }) => (
        <BrandWorkspaceScreen
          key={`${campaign!.id}:${initialTab}`}
          data={data}
          campaign={campaign!}
          initialTab={initialTab}
          campaignView={campaignView}
        />
      )}
    />
  )
}
