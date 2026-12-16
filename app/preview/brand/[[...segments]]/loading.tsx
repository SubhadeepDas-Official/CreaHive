/** Local preview loads the same route-shaped placeholder as the real brand screen. */
import { Suspense } from "react"
import { BrandPageSkeleton } from "@/features/brand/components/page-skeleton"
import { BrandRouteSkeleton } from "@/features/brand/components/shell-skeleton"

export default function Loading() {
  return (
    <Suspense fallback={<BrandPageSkeleton />}>
      <BrandRouteSkeleton />
    </Suspense>
  )
}
