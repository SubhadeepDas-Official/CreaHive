/** Decorative skeleton pieces sized to the creator app's shared components. */
import { glassPanel } from "@/components/shared/glass"

export function Bone({ className = "" }: { className?: string }) {
  const rounding = className.includes("rounded-") ? "" : "rounded-lg"
  return (
    <div
      className={`max-w-full ${rounding} motion-safe:animate-pulse ${className}`}
      style={{
        backgroundColor: "var(--creator-skeleton-fill, rgb(255 255 255 / 0.1))",
      }}
    />
  )
}

export function SkeletonPanel({
  children,
  className = "",
  compact = false,
}: {
  children: React.ReactNode
  className?: string
  compact?: boolean
}) {
  return (
    <div
      className={`grid min-w-0 content-start ${compact ? "gap-2 p-3" : "gap-3 p-4"} ${glassPanel} ${className}`}
    >
      {children}
    </div>
  )
}

export function SkeletonHeader({
  subtitle = true,
  multiline = false,
  titleBadge = false,
}: {
  subtitle?: boolean
  multiline?: boolean
  titleBadge?: boolean
}) {
  const title = <Bone className="h-8 w-56" />
  return (
    <div className="grid min-w-0 grid-cols-1 gap-1">
      {titleBadge ? (
        <div className="flex items-center gap-3">
          {title}
          <Bone className="h-6 w-16 shrink-0 rounded-full" />
        </div>
      ) : title}
      {subtitle && (
        <Bone className={`${multiline ? "h-10 sm:h-5" : "h-5"} w-72`} />
      )}
    </div>
  )
}

export function SkeletonTabs({ count = 2 }: { count?: number }) {
  return (
    <div className="flex gap-2 overflow-hidden pb-1">
      {Array.from({ length: count }, (_, i) => (
        <Bone key={i} className="h-[38px] w-28 shrink-0 rounded-full" />
      ))}
    </div>
  )
}

export function SkeletonFilters({
  count = 2,
  checkbox = false,
  labeled = false,
}: {
  count?: number
  checkbox?: boolean
  labeled?: boolean
}) {
  return (
    <div
      className={`grid gap-3 p-3 sm:grid-cols-2 lg:grid-cols-3 ${glassPanel}`}
    >
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="grid gap-1">
          {labeled && <Bone className="h-5 w-28" />}
          <Bone className="h-11 w-full rounded-full" />
        </div>
      ))}
      {checkbox && <Bone className="h-5 w-64 sm:col-span-2" />}
    </div>
  )
}

export function SkeletonStat({ hint = true }: { hint?: boolean }) {
  return (
    <div className={`px-4 py-4 ${glassPanel}`}>
      <Bone className="h-4 w-28" />
      <Bone className="mt-2 h-8 w-24" />
      {hint && <Bone className="mt-1 h-4 w-36" />}
    </div>
  )
}

export function SkeletonPayout({
  description = false,
}: {
  description?: boolean
}) {
  return (
    <SkeletonPanel>
      <Bone className="h-7 w-36" />
      {description && <Bone className="h-5 w-72" />}
      <div className="grid grid-cols-2 gap-2">
        <Bone className="h-11 rounded-full" />
        <Bone className="h-11 rounded-full" />
      </div>
      <Bone className="h-11 rounded-full" />
      <Bone className="h-11 rounded-full" />
    </SkeletonPanel>
  )
}

export function SkeletonCampaignCards() {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {Array.from({ length: 4 }, (_, i) => (
        <SkeletonPanel key={i}>
          <div className="flex items-center gap-3">
            <Bone className="size-11 shrink-0 rounded-2xl" />
            <Bone className="h-5 w-28" />
          </div>
          <Bone className="h-6 w-3/4" />
          <Bone className="h-7 w-40" />
          <Bone className="h-4 w-64" />
          <Bone className="h-5 w-28 rounded-full" />
        </SkeletonPanel>
      ))}
    </div>
  )
}
