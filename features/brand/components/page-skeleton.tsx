/** Match the first visible state of each screen; nav placeholders live in the shell. */
import {
  Bone,
  SkeletonPanel,
  SkeletonStat,
  SkeletonTabs,
  SkeletonFilters,
  SkeletonHeader,
} from "@/components/shared/skeleton-parts"
import {
  CampaignCardSkeleton,
  CampaignFormSkeleton,
  CreatorCardSkeleton,
} from "@/features/brand/components/card-skeletons"
import { MessagesSkeleton } from "@/features/brand/components/messages-skeleton"
import { BrandHomeSkeleton } from "@/features/brand/components/home-skeleton"
import { brandCampaignGrid, workspaceTabs } from "@/features/brand/constants"
import type { BrandScreen } from "@/features/brand/types"

function CardList({ count = 3 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, index) => (
        <SkeletonPanel key={index}>
          <Bone className="h-6 w-48" />
          <Bone className="h-5 w-3/4" />
          <Bone className="h-16 w-full" />
        </SkeletonPanel>
      ))}
    </>
  )
}

function ScreenBody({
  screen,
  readOnly,
  funding,
}: {
  screen: BrandScreen
  readOnly: boolean
  funding: boolean
}) {
  if (screen === "home") return <BrandHomeSkeleton />
  if (screen === "campaigns")
    return (
      <div className={brandCampaignGrid}>
        {Array.from({ length: 5 }, (_, index) => (
          <CampaignCardSkeleton key={index} />
        ))}
      </div>
    )
  if (screen === "new" || screen === "edit")
    return (
      <div className="flex h-[calc(100dvh-12rem)] min-h-0 flex-col gap-3 pr-1.5 pb-1.5 lg:h-[calc(100dvh-9rem)]">
        {screen === "new" && (
          <SkeletonPanel className="campaign-list-card shrink-0">
            <Bone className="h-5 w-48" />
            <Bone className="h-11 w-full" />
          </SkeletonPanel>
        )}
        <CampaignFormSkeleton />
      </div>
    )
  if (screen === "workspace")
    return (
      <>
        {readOnly ? (
          <Bone className="h-20 w-full" />
        ) : (
          <SkeletonTabs count={workspaceTabs.length} />
        )}
        <div className="grid gap-3 sm:grid-cols-3">
          {[0, 1, 2].map((index) => (
            <SkeletonStat key={index} hint={false} />
          ))}
        </div>
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <CardList count={2} />
        </div>
        {funding && (
          <SkeletonPanel>
            <Bone className="h-7 w-48" />
            <Bone className="h-28 w-full" />
            {!readOnly && <Bone className="h-11 w-36 rounded-full" />}
          </SkeletonPanel>
        )}
      </>
    )
  if (screen === "explore")
    return (
      <>
        <Bone className="h-5 w-24" />
        <Bone className="h-4 w-32" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }, (_, index) => (
            <CreatorCardSkeleton key={index} />
          ))}
        </div>
      </>
    )
  if (screen === "payments" || screen === "analytics")
    return (
      <>
        {screen === "payments" && <SkeletonFilters count={3} labeled />}
        <SkeletonPanel>
          <Bone
            className={screen === "analytics" ? "h-72 w-full" : "h-64 w-full"}
          />
        </SkeletonPanel>
        <Bone className="h-7 w-48" />
        <SkeletonPanel>
          <Bone className="h-48 w-full" />
        </SkeletonPanel>
        {screen === "payments" && (
          <SkeletonPanel>
            <Bone className="h-7 w-40" />
            <Bone className="h-72 w-full" />
          </SkeletonPanel>
        )}
      </>
    )
  if (screen === "profile")
    return (
      <>
        <SkeletonPanel className="flex flex-wrap items-center gap-4 p-5">
          <Bone className="size-20 shrink-0 rounded-full" />
          <div className="grid min-w-0 flex-1 gap-2">
            <Bone className="h-6 w-40" />
            <Bone className="h-4 w-48" />
          </div>
          <Bone className="h-11 w-28 rounded-full" />
        </SkeletonPanel>
        <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="grid gap-4"><CardList count={2} /></div>
          <div className="grid gap-4"><CardList count={2} /></div>
        </div>
      </>
    )
  if (screen === "settings")
    return (
      <>
        <div className="grid items-start gap-4 md:grid-cols-2">
          <SkeletonPanel>
            <Bone className="h-7 w-36" />
            <Bone className="h-11 rounded-full" />
            <Bone className="h-11 rounded-full" />
            <Bone className="h-11 rounded-full" />
            <Bone className="h-11 w-40 rounded-full" />
          </SkeletonPanel>
          <SkeletonPanel className="settings-password-card">
            <Bone className="h-7 w-44" />
            <Bone className="h-11 rounded-full" />
            <Bone className="h-11 rounded-full" />
            <Bone className="h-11 rounded-full" />
            <Bone className="h-11 w-40 rounded-full" />
          </SkeletonPanel>
        </div>
        <SkeletonPanel>
          <Bone className="h-7 w-36" />
          <Bone className="h-5 w-72" />
          <Bone className="h-11 rounded-full" />
          <Bone className="h-11 w-36 rounded-full" />
        </SkeletonPanel>
      </>
    )
  if (screen === "notifications")
    return Array.from({ length: 3 }, (_, index) => (
      <SkeletonPanel key={index}>
        <Bone className="h-5 w-48" />
        <Bone className="h-5 w-full" />
        <Bone className="h-4 w-28" />
      </SkeletonPanel>
    ))
  return null
}

export function BrandPageSkeleton({
  screen = "home",
  readOnly = false,
  funding = false,
}: {
  screen?: BrandScreen
  readOnly?: boolean
  funding?: boolean
}) {
  if (screen === "messages") return <MessagesSkeleton />
  const stats = screen === "analytics" ? 6 : screen === "payments" ? 4 : 0
  return (
    <section role="status" aria-label={`Loading brand ${screen}`}>
      <span className="sr-only">Loading {screen}</span>
      <div aria-hidden="true" className="grid gap-4">
        {screen === "edit" ? (
          <Bone className="h-5 w-40" />
        ) : screen === "new" ? null : (
          <div className="flex flex-wrap items-end justify-between gap-3">
            <SkeletonHeader multiline titleBadge={screen === "workspace"} />
            {screen === "explore" && (
              <div className="flex flex-wrap gap-2">
                <Bone className="h-11 w-24 rounded-full" />
                <Bone className="h-11 w-24 rounded-full" />
                <Bone className="h-11 w-24 rounded-full" />
              </div>
            )}
            {["home", "campaigns"].includes(screen) && (
              <Bone className="h-11 w-32 rounded-full" />
            )}
          </div>
        )}
        {stats > 0 && (
          <div
            className={`grid gap-3 sm:grid-cols-2 ${stats === 6 ? "xl:grid-cols-3" : "xl:grid-cols-4"}`}
          >
            {Array.from({ length: stats }, (_, index) => (
              <SkeletonStat
                key={index}
                hint={
                  screen === "home"
                    ? index >= 2
                    : screen === "analytics" && (index === 0 || index === 3)
                }
              />
            ))}
          </div>
        )}
        <ScreenBody screen={screen} readOnly={readOnly} funding={funding} />
      </div>
    </section>
  )
}
