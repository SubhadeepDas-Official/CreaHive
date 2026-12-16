"use client"

/** Campaign workspace. Close, review, and funding call the signed-in brand's account. */
import { useState } from "react"
import { PageHeader } from "@/components/shared/page-header"
import { Tabs } from "@/components/shared/tabs"
import { Dialog } from "@/components/shared/dialog"
import { StatusBadge } from "@/components/shared/status-badge"
import { ghostButton, limeButton } from "@/components/shared/glass"
import { closeCampaign } from "@/features/campaigns/actions"
import { useSavedAction } from "@/features/brand/components/use-saved-action"
import { CampaignOverview } from "@/features/brand/components/campaign-overview"
import { CampaignApplicants } from "@/features/brand/components/campaign-applicants"
import { CampaignSubmissions } from "@/features/brand/components/campaign-submissions"
import { CampaignPayments } from "@/features/brand/components/campaign-payments"
import { brandStatusLabel, brandTone } from "@/features/brand/presentation"
import { workspaceTabs } from "@/features/brand/constants"
import type { BrandData, BrandPageContext } from "@/features/brand/types"
import type { CampaignRecord } from "@/features/campaigns/types"

export function BrandWorkspaceScreen({
  data,
  campaign,
  readOnly = false,
  initialTab = "overview",
  campaignView,
}: {
  data: BrandData
  campaign: CampaignRecord
  readOnly?: boolean
  initialTab?: string
  campaignView?: BrandPageContext["campaignView"]
}) {
  const [tab, setTab] = useState(initialTab),
    [close, setClose] = useState(false)
  const { pending, run } = useSavedAction()
  return (
    <div className="grid gap-4">
      <PageHeader
        title={campaign.title}
        titleBadge={<StatusBadge label={brandStatusLabel(campaign.status)} tone={brandTone(campaign.status)} />}
        subtitle={campaignView ? `${campaignView.label} · Campaign workspace` : "Campaign workspace"}
        action={
          !readOnly && campaign.status === "live" ? (
            <button
              type="button"
              onClick={() => setClose(true)}
              className={ghostButton}
            >
              Close campaign
            </button>
          ) : undefined
        }
      />
      {readOnly && (
        <p className="rounded-2xl bg-white/10 p-4 text-sm text-white/75">
          Editing is available for drafts only. Pay and requirements are locked
          once published. This is a read-only view.
        </p>
      )}
      {!readOnly && (
        <Tabs
          label="Campaign workspace"
          tabs={workspaceTabs}
          value={tab}
          onChange={setTab}
        />
      )}
      {(readOnly || tab === "overview") && (
        <CampaignOverview
          campaign={campaign}
          campaignView={campaignView?.id}
          memberships={data.memberships.filter(
            (item) => item.campaignId === campaign.id
          )}
          readOnly={readOnly}
          paymentsEnabled={data.paymentsEnabled}
        />
      )}
      {!readOnly && tab === "applicants" && (
        <CampaignApplicants data={data} campaign={campaign} />
      )}
      {!readOnly && tab === "submissions" && (
        <CampaignSubmissions data={data} campaign={campaign} />
      )}
      {!readOnly && tab === "payments" && (
        <CampaignPayments data={data} campaignId={campaign.id} />
      )}
      <Dialog
        open={close}
        title="Close this campaign?"
        onClose={() => setClose(false)}
      >
        <div className="grid gap-4">
          <p className="text-sm text-white/75">
            This stops new applications. Creators who are already accepted can
            still submit their videos.
          </p>
          <button
            type="button"
            className={limeButton}
            disabled={pending}
            onClick={() => {
              void run(() => closeCampaign(campaign.id)).then((saved) => {
                if (saved) setClose(false)
              })
            }}
          >
            Confirm close campaign
          </button>
        </div>
      </Dialog>
    </div>
  )
}
