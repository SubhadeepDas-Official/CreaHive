import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { WorkspaceScreen } from "@/features/creator/components/workspace-screen"
import { getWorkspace } from "@/features/creator/queries"
import { waitForLoadingPreview } from "@/lib/list-preview"

export const metadata: Metadata = { title: "Campaign workspace" }

export default async function WorkspacePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ preview?: string }> }) {
  await waitForLoadingPreview(searchParams)
  const { id } = await params
  const workspace = await getWorkspace(id)
  if (!workspace) notFound()
  return <WorkspaceScreen workspace={workspace} />
}
