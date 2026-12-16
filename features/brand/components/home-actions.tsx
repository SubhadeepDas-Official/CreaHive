"use client"

/** Up to six action cards form two desktop columns and three rows. */
import { dashboardPreview } from "@/config/dashboard-preview"
import { brandDashboardActions } from "@/features/brand/dashboard-actions"
import Link from "next/link"
import { ActionNeededSection } from "@/components/shared/action-needed-section"
import { StatusBadge } from "@/components/shared/status-badge"
import { EmptyState } from "@/components/shared/empty-state"
import { AutoApprovalCountdown } from "@/components/shared/auto-approval-countdown"
import { glassPanel } from "@/components/shared/glass"
import { brandStatusLabel, brandTone } from "@/features/brand/presentation"
import { useBrandUI } from "@/features/brand/components/brand-ui-provider"
import { routes } from "@/config/routes"
import type { BrandData } from "@/features/brand/types"

export function BrandHomeActions({ data }: { data: BrandData }) {
  const { href } = useBrandUI()
  const actions = brandDashboardActions(data)
  return (
    <ActionNeededSection
      boxed
      href={`${href(routes.brandCampaigns)}?tab=attention`}
      empty={
        <EmptyState
          title="All caught up"
          body="New applicants and submissions will appear here."
        />
      }
    >
      {actions.length
        ? actions.slice(0, dashboardPreview.actions).map((action) => (
            <Link
              key={action.id}
              href={href(routes.brandCampaign(action.campaign.id))}
              prefetch={true}
              className={`flex min-w-0 flex-col items-start gap-3 p-4 ${glassPanel}`}
            >
              <StatusBadge
                label={brandStatusLabel(action.status)}
                tone={brandTone(action.status)}
              />
              <span>
                <span className="block text-sm font-semibold">
                  {action.campaign.title}
                </span>
                <span className="mt-1 block text-sm text-white/70">
                  {action.text}
                </span>
              </span>
              {action.deadline && (
                <AutoApprovalCountdown
                  deadline={action.deadline}
                  now={data.now}
                />
              )}
            </Link>
          ))
        : null}
    </ActionNeededSection>
  )
}
