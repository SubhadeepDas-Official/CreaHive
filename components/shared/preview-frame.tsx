/** Swaps a list for its loading, empty, or error state. */

import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { LOADING_PREVIEW_MS, type ListPreview } from "@/lib/list-preview"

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
  if (process.env.NODE_ENV === "development" && preview === "loading") {
    await new Promise((resolve) => setTimeout(resolve, LOADING_PREVIEW_MS))
  }
  if (preview === "error") return <ErrorState />
  if (preview === "empty") return <EmptyState title={emptyTitle} body={emptyBody} />
  return children
}
