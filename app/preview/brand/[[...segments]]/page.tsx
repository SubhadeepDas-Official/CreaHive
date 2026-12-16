/** Isolated local UI preview. Protected /brand routes never consult this flag or path. */
import { notFound } from "next/navigation"
import { matchBrandRoute } from "@/features/brand/route-match"
import { BrandPageContent } from "@/features/brand/components/page-content"

export default async function BrandPreviewPage({
  params,
  searchParams,
}: {
  params: Promise<{ segments?: string[] }>
  searchParams: Promise<{ preview?: string; view?: string | string[] }>
}) {
  if (process.env.NODE_ENV !== "development") notFound()
  const { segments = [] } = await params
  const match = matchBrandRoute(segments)
  if (!match) notFound()
  return <BrandPageContent {...match} searchParams={searchParams} />
}
