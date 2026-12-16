/** Home shows financial cards first, then campaigns, review summaries and actions. */
import { dashboardPreview } from "@/config/dashboard-preview"
import { Bone, SkeletonPanel } from "@/components/shared/skeleton-parts"

export function BrandHomeSkeleton() {
  return (
    <>
      <div className="grid items-start gap-3 lg:grid-cols-2 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <SkeletonPanel className="min-h-[454px]">
          <Bone className="h-7 w-36" />
          <Bone className="h-8 w-28" />
          <div className="flex min-w-0 gap-3">
            <Bone className="h-64 min-w-0 flex-1" />
            <Bone className="h-56 w-16 shrink-0 rounded-2xl" />
          </div>
          <Bone className="h-4 w-48" />
        </SkeletonPanel>
        <SkeletonPanel className="flex min-h-[454px] flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Bone className="h-7 w-40" />
            <Bone className="h-8 w-24" />
          </div>
          <Bone className="h-4 w-48" />
          <div className="flex gap-2">
            {[0, 1, 2].map((index) => (
              <Bone key={index} className="h-10 w-20 rounded-full" />
            ))}
          </div>
          <Bone className="h-10 w-full" />
          <div className="flex-1">
            <SkeletonPanel>
              <Bone className="h-5 w-40" />
              <Bone className="h-4 w-28" />
              <Bone className="h-16 w-full" />
            </SkeletonPanel>
          </div>
          <Bone className="h-5 w-36" />
        </SkeletonPanel>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <SkeletonPanel className="flex flex-col gap-0 p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <Bone className="h-7 w-48" />
            <Bone className="h-7 w-8 rounded-full" />
          </div>
          <SkeletonPanel>
            <Bone className="h-6 w-16 rounded-full" />
            <Bone className="h-5 w-48" />
            <Bone className="h-5 w-36" />
            <Bone className="h-8 w-full" />
            <Bone className="h-10 w-full" />
            <Bone className="h-5 w-40" />
          </SkeletonPanel>
        </SkeletonPanel>
        <SkeletonPanel className="content-start">
          <div className="flex items-center justify-between gap-3">
            <Bone className="h-7 w-48" />
            <Bone className="h-7 w-8 rounded-full" />
          </div>
          <div className="grid content-start gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            {Array.from(
              { length: dashboardPreview.submissions },
              (_, index) => (
                <SkeletonPanel key={index}>
                  <Bone className="h-6 w-24 rounded-full" />
                  <Bone className="h-5 w-40" />
                  <Bone className="h-5 w-32" />
                  <Bone className="h-10 w-full" />
                  <Bone className="h-4 w-36" />
                  <Bone className="h-8 w-full" />
                  <Bone className="h-4 w-32" />
                </SkeletonPanel>
              )
            )}
          </div>
        </SkeletonPanel>
      </div>
      <div className="grid items-stretch gap-4 lg:grid-cols-2">
        <SkeletonPanel>
          <Bone className="h-7 w-40" />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {Array.from({ length: 6 }, (_, index) => (
              <SkeletonPanel key={index} className="h-52">
                <Bone className="h-6 w-20 rounded-full" />
                <Bone className="h-10 w-full" />
                <Bone className="h-10 w-full" />
                <Bone className="h-8 w-full" />
              </SkeletonPanel>
            ))}
          </div>
        </SkeletonPanel>
        <SkeletonPanel>
          <Bone className="h-7 w-40" />
          <div className="grid content-start gap-3">
            {[0, 1, 2].map((index) => (
              <SkeletonPanel key={index}>
                <Bone className="h-5 w-40" />
                <Bone className="h-5 w-48" />
                <Bone className="h-10 w-full" />
                <Bone className="h-4 w-28" />
              </SkeletonPanel>
            ))}
          </div>
        </SkeletonPanel>
      </div>
    </>
  )
}
