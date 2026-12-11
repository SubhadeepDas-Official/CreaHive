import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { WorkspaceScreen } from "@/features/creator/components/workspace-screen"
import { getWorkspace } from "@/features/creator/queries"

export const metadata: Metadata = { title: "Campaign workspace" }

export default async function WorkspacePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const workspace = await getWorkspace(id)
  if (!workspace) notFound()
  return <WorkspaceScreen workspace={workspace} />
}
