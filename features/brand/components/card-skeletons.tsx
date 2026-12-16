/** Shared card geometry for the brand route fallbacks. No fake controls are interactive. */
import { Bone, SkeletonPanel } from "@/components/shared/skeleton-parts"

export function CampaignCardSkeleton() {
  return (
    <SkeletonPanel compact>
      <Bone className="h-6 w-20 rounded-full" />
      <Bone className="h-4 w-4/5" />
      <Bone className="h-5 w-32" />
      <Bone className="h-4 w-full" />
      <div className="grid gap-1 pt-2">
        <Bone className="h-4 w-full" />
        <Bone className="h-4 w-3/4" />
      </div>
      <Bone className="h-5 w-36" />
    </SkeletonPanel>
  )
}

export function CreatorCardSkeleton() {
  return (
    <SkeletonPanel compact>
      <div className="flex items-center gap-3">
        <Bone className="size-10 shrink-0 rounded-2xl" />
        <div className="grid flex-1 gap-2">
          <Bone className="h-4 w-28" />
          <Bone className="h-3 w-32" />
        </div>
      </div>
      {["w-36", "w-48", "w-40", "w-44"].map((width, index) => (
        <Bone key={index} className={`h-4 ${width}`} />
      ))}
      <div className="flex gap-2">
        <Bone className="size-11 shrink-0 rounded-full" />
        <Bone className="h-11 flex-1 rounded-full" />
      </div>
    </SkeletonPanel>
  )
}

export function CampaignFormSkeleton() {
  return (
    <SkeletonPanel className="flex h-[90dvh] min-h-[520px] flex-col gap-0 max-w-none px-4 py-3 sm:px-5 lg:max-w-4xl">
      <div className="grid shrink-0 gap-2">
        <Bone className="h-4 w-16" />
        <Bone className="h-1 w-full" />
        <Bone className="h-7 w-72" />
        <Bone className="h-8 w-full" />
      </div>
      <div className="my-4 grid min-h-0 flex-1 content-start gap-5 overflow-hidden">
        {["h-9", "h-16", "h-16", "h-16", "h-11"].map((height, index) => (
          <div key={index} className="grid gap-1">
            <Bone className="h-5 w-40" />
            <Bone className={`${height} w-full rounded-2xl`} />
          </div>
        ))}
        <Bone className="h-5 w-56" />
      </div>
      <div className="flex shrink-0 justify-end gap-2">
        <Bone className="h-9 w-20 rounded-full" />
        <Bone className="h-9 w-24 rounded-full" />
      </div>
    </SkeletonPanel>
  )
}
