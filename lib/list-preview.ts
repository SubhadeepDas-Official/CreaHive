/** Lets a list page show its skeleton, empty state, or error on purpose. */

export type ListPreview = "ready" | "loading" | "empty" | "error"

/** Artificial delays are available only for deliberate local skeleton checks. */
export const LOADING_PREVIEW_MS = 30_000

export async function readListPreview(searchParams: Promise<{ preview?: string }>): Promise<ListPreview> {
  // Production pages should prerender without reading a debug query string.
  if (process.env.NODE_ENV !== "development") return "ready"
  const params = await searchParams
  if (params.preview === "loading" || params.preview === "empty" || params.preview === "error") return params.preview
  return "ready"
}

/** Lets fast detail/static routes expose their real loading.tsx for local visual checks. */
export async function waitForLoadingPreview(searchParams: Promise<{ preview?: string }>) {
  if (process.env.NODE_ENV !== "development") return
  if (await readListPreview(searchParams) !== "loading") return
  await new Promise((resolve) => setTimeout(resolve, LOADING_PREVIEW_MS))
}
