/** Lets a list page show its skeleton, empty state, or error on purpose. */

export type ListPreview = "ready" | "loading" | "empty" | "error"

export async function readListPreview(searchParams: Promise<{ preview?: string }>): Promise<ListPreview> {
  const params = await searchParams
  if (params.preview === "loading" || params.preview === "empty" || params.preview === "error") return params.preview
  return "ready"
}
