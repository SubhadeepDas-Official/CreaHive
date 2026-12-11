/** Swaps a list for its loading, empty, or error state. */

import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import type { ListPreview } from "@/features/creator/preview"

export async function PreviewFrame({
  preview,
  emptyTitle,
  emptyBody,
  children,
}: {
  preview: ListPreview
  emptyTitle: string
  emptyBody: string
  children: React.ReactNode
}) {
  if (preview === "loading") await new Promise((resolve) => setTimeout(resolve, 8000))
  if (preview === "error") return <ErrorState />
  if (preview === "empty") return <EmptyState title={emptyTitle} body={emptyBody} />
  return children
}
