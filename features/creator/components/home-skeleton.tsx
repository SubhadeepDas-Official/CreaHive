/** Dashboard placeholders follow the same limited previews and natural page height. */
import { Bone, SkeletonPanel } from "@/components/shared/skeleton-parts"
import { dashboardPreview } from "@/config/dashboard-preview"

function CampaignRow() {
  return (
    <SkeletonPanel>
      <Bone className="h-5 w-40" />
      <Bone className="h-4 w-28" />
      <Bone className="h-5 w-32" />
      <Bone className="h-10 w-full" />
    </SkeletonPanel>
  )
}
function Footer() {
  return <Bone className="mt-3 h-5 w-44" />
}
function ChartSkeleton({ list = false }: { list?: boolean }) {
  return (
    <SkeletonPanel className="relative pr-[6.25rem]">
      <Bone className="size-8 rounded-xl" />
      <Bone className="h-4 w-24" />
      <Bone className="h-8 w-28" />
      <Bone className="h-4 w-36" />
      <Footer />
      {list ? (
        <div className="grid gap-2">
          <Bone className="h-14 w-full" />
          <Bone className="h-14 w-full" />
        </div>
      ) : (
        <Bone className="h-36 w-full" />
      )}
      <Bone className="absolute top-4 right-4 bottom-4 w-16 rounded-2xl" />
    </SkeletonPanel>
  )
}
export function HomeSkeleton() {
  return (
    <>
      <div className="grid items-stretch gap-4 lg:grid-cols-2">
        <SkeletonPanel className="flex flex-col">
          <div className="flex items-center justify-between gap-3">
            <Bone className="h-7 w-44" />
            <Bone className="h-7 w-8 rounded-full" />
          </div>
          {Array.from({ length: dashboardPreview.campaigns }, (_, i) => (
            <CampaignRow key={i} />
          ))}
          <Footer />
        </SkeletonPanel>
        <div className="grid content-start gap-3">
          <SkeletonPanel>
            <Bone className="h-7 w-36" />
            <Bone className="h-8 w-20" />
            <CampaignRow />
            <CampaignRow />
            <Footer />
          </SkeletonPanel>
          <div className="grid gap-3">
            <Bone className="h-7 w-36" />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {Array.from({ length: dashboardPreview.actions }, (_, i) => (
                <CampaignRow key={i} />
              ))}
            </div>
            <Footer />
          </div>
        </div>
      </div>
      <div className="grid gap-3">
        <Bone className="h-7 w-28" />
        <div className="grid gap-3 lg:grid-cols-2">
          <ChartSkeleton list />
          <ChartSkeleton />
        </div>
      </div>
      <div className="grid items-stretch gap-3 lg:grid-cols-2">
        <SkeletonPanel>
          <Bone className="h-7 w-36" />
          <div className="grid gap-3 sm:grid-cols-2">
            {Array.from({ length: dashboardPreview.recommended }, (_, i) => (
              <CampaignRow key={i} />
            ))}
          </div>
          <Footer />
        </SkeletonPanel>
        <SkeletonPanel>
          <Bone className="h-7 w-36" />
          {Array.from({ length: dashboardPreview.activity }, (_, i) => (
            <CampaignRow key={i} />
          ))}
          <Footer />
        </SkeletonPanel>
      </div>
    </>
  )
}
