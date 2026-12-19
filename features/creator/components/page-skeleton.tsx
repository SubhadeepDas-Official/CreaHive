/** Route skeletons mirror the loaded screen's section order and responsive grids. */
import { MessagesSkeleton as LiveMessagesSkeleton } from "@/features/brand/components/messages-skeleton"
import { glassPanel } from "@/components/shared/glass"
import { HomeSkeleton } from "@/features/creator/components/home-skeleton"
import { exploreGrid } from "@/features/creator/constants"
import { Bone, SkeletonCampaignCards, SkeletonFilters, SkeletonHeader, SkeletonPanel, SkeletonPayout, SkeletonStat, SkeletonTabs } from "@/components/shared/skeleton-parts"

export type SkeletonScreen = "home" | "explore" | "campaigns" | "messages" | "earnings" | "profile" | "notifications" | "settings" | "detail" | "workspace" | "brand"

function MessagesSkeleton() {
  return <div className="grid gap-3 lg:grid-cols-[260px_1fr]">
    <div className={`grid gap-2 p-2 ${glassPanel}`}>{Array.from({ length: 5 }, (_, i) => <div key={i} className="grid rounded-2xl px-3 py-2"><Bone className="h-5 w-32" /><Bone className="h-4 w-48" /></div>)}</div>
    <div className={`hidden place-items-center p-6 lg:grid ${glassPanel}`}><Bone className="h-5 w-40" /></div>
  </div>
}

function ProfileSkeleton() {
  return <>
    <div className={`grid gap-4 p-5 ${glassPanel}`}><div className="flex items-center gap-4"><Bone className="size-16 shrink-0 rounded-full" /><div className="grid gap-1"><Bone className="h-8 w-40" /><Bone className="h-5 w-32" /></div></div><Bone className="h-12 w-full sm:h-6" /><Bone className="h-6 w-40 rounded-full" /></div>
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{Array.from({ length: 4 }, (_, i) => <SkeletonStat key={i} hint={i === 3} />)}</div>
    <div className={`grid gap-2 p-4 ${glassPanel}`}><Bone className="h-5 w-48" /><Bone className="h-5 w-64" /><Bone className="h-5 w-20" /><Bone className="h-5 w-56" /><Bone className="h-5 w-56" /></div>
    <SkeletonPanel><Bone className="h-7 w-40" /><Bone className="h-5 w-48" /><Bone className="h-4 w-28" /><Bone className="h-11 w-40 rounded-full" /></SkeletonPanel>
    <SkeletonPanel><Bone className="h-7 w-48" /><Bone className="h-11 rounded-full" /><Bone className="h-11 rounded-full" /></SkeletonPanel>
    <SkeletonPanel><Bone className="h-7 w-36" /><Bone className="h-5 w-72" /><Bone className="h-11 rounded-full" /><Bone className="h-11 w-36 rounded-full" /></SkeletonPanel>
  </>
}

function EarningsSkeleton() {
  return <>
    <div className="grid gap-3 sm:grid-cols-3"><SkeletonStat /><SkeletonStat hint={false} /><SkeletonStat /></div>
    <SkeletonFilters />
    <div className={`overflow-x-auto ${glassPanel}`}><div className="min-w-[640px]">
      <div className="grid grid-cols-[2fr_repeat(5,1fr)] gap-4 px-4 py-3">{Array.from({ length: 6 }, (_, i) => <Bone key={i} className="h-4 w-full" />)}</div>
      {Array.from({ length: 4 }, (_, i) => <div key={i} className="grid grid-cols-[2fr_repeat(5,1fr)] gap-4 border-t border-white/15 px-4 py-3">{Array.from({ length: 6 }, (_, j) => <Bone key={j} className="h-6 w-full" />)}</div>)}
    </div></div>
    <SkeletonPayout description />
  </>
}

function SettingsSkeleton() {
  return <>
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
}

function RequirementsSkeleton({ workspace = false }: { workspace?: boolean }) {
  return <div className="grid gap-1">{Array.from({ length: 7 }, (_, i) => <Bone key={i} className={`${workspace ? "h-6" : "h-5"} ${i % 2 ? "w-48" : "w-72"}`} />)}</div>
}

function BriefSkeleton({ workspace }: { workspace: boolean }) {
  if (workspace) return <div className={`grid gap-2 p-4 ${glassPanel}`}>
    <Bone className="h-7 w-24" />
    {Array.from({ length: 3 }, (_, i) => <Bone key={i} className="h-12 w-full lg:h-6" />)}
    <Bone className="h-6 w-64" /><RequirementsSkeleton workspace />
  </div>
  return <SkeletonPanel>
    {Array.from({ length: 3 }, (_, i) => <div key={i} className="grid gap-3"><Bone className="h-7 w-36" /><Bone className="h-12 w-full lg:h-6" /></div>)}
    <Bone className="h-5 w-full" /><Bone className="h-10 w-full sm:h-5" />
  </SkeletonPanel>
}

function DetailSkeleton({ workspace }: { workspace: boolean }) {
  return <div className={`grid gap-4 ${workspace ? "lg:grid-cols-[1.3fr_0.9fr]" : "lg:grid-cols-[1.4fr_0.8fr]"}`}>
    <div className="grid min-w-0 content-start gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3"><div className={workspace ? "w-56" : ""}><SkeletonHeader /></div>{workspace && <Bone className="h-6 w-20 shrink-0 rounded-full" />}</div>
      {workspace && <div className="flex gap-2 overflow-hidden pb-1">{Array.from({ length: 5 }, (_, i) => <Bone key={i} className="h-[34px] w-20 shrink-0 rounded-2xl" />)}</div>}
      <BriefSkeleton workspace={workspace} />
      {workspace ? <>
        <div className={`grid justify-items-center gap-1 px-4 py-8 ${glassPanel}`}><Bone className="h-5 w-36" /><Bone className="h-8 w-full sm:h-4" /></div>
        <div className={`grid gap-1 p-4 ${glassPanel}`}><Bone className="h-7 w-32" /><Bone className="h-5 w-56" /></div>
      </> : <div className={`grid gap-2 p-4 ${glassPanel}`}><Bone className="h-7 w-36" /><RequirementsSkeleton /></div>}
    </div>
    <div className={`grid min-w-0 gap-4 ${workspace ? "" : "content-start"}`}>
      {workspace ? <SkeletonPanel className="h-full"><Bone className="h-7 w-20" /><Bone className="h-12 w-full" /><Bone className="h-16 w-3/4" /><Bone className="ml-auto h-16 w-3/4" /><Bone className="h-24 w-full rounded-3xl" /><Bone className="h-11 rounded-full" /></SkeletonPanel> : <><SkeletonPanel><Bone className="size-12 rounded-2xl" /><Bone className="h-7 w-36" /><Bone className="h-5 w-full" /><Bone className="h-10 w-full" /></SkeletonPanel><SkeletonPanel><Bone className="h-7 w-32" /><div className="grid gap-2"><Bone className="h-4 w-24" /><Bone className="h-28 w-full rounded-3xl" /><Bone className="ml-auto h-4 w-10" /><Bone className="h-11 rounded-full" /></div></SkeletonPanel></>}
    </div>
  </div>
}

function ListSections({ screen }: { screen: SkeletonScreen }) {
  if (screen === "messages") return <MessagesSkeleton />
  if (screen === "profile") return <ProfileSkeleton />
  if (screen === "earnings") return <EarningsSkeleton />
  if (screen === "settings") return <SettingsSkeleton />
  if (screen === "explore") return <><div className="flex justify-end gap-2"><Bone className="h-11 w-28 rounded-full" /><Bone className="h-11 w-24 rounded-full" /></div><SkeletonTabs /><Bone className="h-4 w-28" /><Bone className="h-3 w-36" /><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{Array.from({ length: 8 }, (_, i) => <SkeletonPanel key={i}><div className="flex items-center gap-2"><Bone className="size-10 shrink-0 rounded-xl" /><div className="grid gap-1"><Bone className="h-4 w-28" /><Bone className="h-3 w-20" /></div></div><Bone className="h-3 w-24" /><Bone className="h-3 w-full" /><Bone className="h-11 rounded-full" /></SkeletonPanel>)}</div></>
  if (screen === "campaigns") return <div className={exploreGrid}>{Array.from({ length: 8 }, (_, i) => <SkeletonPanel key={i}><div className="flex justify-between gap-2"><Bone className="h-4 w-24" /><Bone className="h-5 w-14 rounded-full" /></div><Bone className="h-3 w-20" /><Bone className="h-3 w-16" /><Bone className="h-9 rounded-full" /></SkeletonPanel>)}</div>
  if (screen === "brand") return <><div className={`grid gap-3 p-5 ${glassPanel}`}><Bone className="size-14 rounded-3xl" /><Bone className="h-5 w-24" /><Bone className="h-12 w-full" /><Bone className="h-5 w-44" /></div><Bone className="h-7 w-32" /><SkeletonCampaignCards /></>
  return <div className="grid gap-2">{Array.from({ length: 5 }, (_, i) => <div key={i} className={`flex gap-3 px-4 py-3 ${glassPanel}`}><Bone className="mt-1 size-2.5 shrink-0 rounded-full" /><div className="grid min-w-0 flex-1 gap-1"><Bone className="h-5 w-48" /><Bone className="h-5 w-72" /><Bone className="h-4 w-24" /></div></div>)}</div>
}

/** One accessible announcement; all animated shapes are decorative and respect reduced motion. */
export function CreatorPageSkeleton({ screen = "home" }: { screen?: SkeletonScreen }) {
  if (screen === "messages" && process.env.MESSAGING_ENABLED === "true") return <LiveMessagesSkeleton role="creator" />
  const detail = screen === "detail" || screen === "workspace"
  return <div role="status" aria-label={`Loading ${screen}`} className="grid gap-4">
    <span className="sr-only">Loading, please wait.</span>
    <div aria-hidden="true" className="grid gap-4">
      {!detail && <SkeletonHeader subtitle={screen !== "home"} multiline={screen === "earnings" || screen === "settings"} />}
      {detail ? <DetailSkeleton workspace={screen === "workspace"} /> : screen === "home" ? <HomeSkeleton /> : <ListSections screen={screen} />}
    </div>
  </div>
}
