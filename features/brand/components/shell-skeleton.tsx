"use client"

/** Brand fallback retains seven navigation destinations at desktop and mobile sizes. */
import { usePathname } from "next/navigation"
import { ShellSkeletonFrame } from "@/components/layout/shell-skeleton-frame"
import { BrandPageSkeleton } from "@/features/brand/components/page-skeleton"
import { matchBrandRoute } from "@/features/brand/route-match"

export function BrandShellSkeleton() {
  return (
    <ShellSkeletonFrame role="brand">
      <BrandPageSkeleton />
    </ShellSkeletonFrame>
  )
}
export function BrandRouteSkeleton({ shell = false }: { shell?: boolean }) {
  const path = usePathname()
    .replace(/^\/preview\/brand|^\/brand/, "")
    .split("/")
    .filter(Boolean)
  const content = (
    <BrandPageSkeleton screen={matchBrandRoute(path)?.screen ?? "home"} />
  )
  return shell ? (
    <ShellSkeletonFrame role="brand" campaignExpanded={path[0] === "campaigns"}>
      {content}
    </ShellSkeletonFrame>
  ) : (
    content
  )
}
