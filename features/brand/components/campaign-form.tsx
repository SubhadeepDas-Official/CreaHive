"use client"

/** Three-step campaign editor. The last step saves a draft for the signed-in brand. */
import { CampaignListPicker } from "./campaign-list-picker"
import { applyCreatorList } from "@/features/brand/creator-lists"
import type { BrandCreator } from "@/features/brand/types"
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { OnboardingShell } from "@/components/shared/onboarding-shell"
import { inviteCreator, publishCampaign, saveCampaignDraft } from "@/features/campaigns/actions"
import { campaignFormValues } from "@/features/brand/campaign-form-values"
import {
  campaignBasicsSchema,
  campaignAudienceSchema,
  campaignTimelineSchema,
  campaignFormSchema,
} from "@/features/brand/schemas"
import { CampaignBasicsStep } from "@/features/brand/components/campaign-basics-step"
import { CampaignAudienceStep } from "@/features/brand/components/campaign-audience-step"
import { CampaignTimelineStep } from "@/features/brand/components/campaign-timeline-step"
import { useBrandUI } from "@/features/brand/components/brand-ui-provider"
import { fromKolkataInput } from "@/lib/format"
import { routes } from "@/config/routes"
import type { CampaignRecord } from "@/features/campaigns/types"
import type { CreateCampaignInput } from "@/features/campaigns/campaign-schema"

const stepTitles = ["Campaign basics", "Who you need", "Timeline and rules"]
const stepForField: Record<string, number> = {
  title: 0,
  brief: 0,
  deliverables: 0,
  dos_and_donts: 0,
  usage_rights: 0,
  product_provided: 0,
  spots_total: 1,
  pay_per_creator_rupees: 1,
  min_followers: 1,
  required_niches: 1,
  required_languages: 1,
  apply_deadline: 2,
  content_due_days: 2,
  revision_rounds: 2,
  review_window_days: 2,
}
const stepTones = ["#c6f135", "#ff9ec8", "#2ed3c7"]
const stepCards = ["campaign-basics-card", "campaign-audience-card", "campaign-timeline-card"]
const stepSchemas = [
  campaignBasicsSchema,
  campaignAudienceSchema,
  campaignTimelineSchema,
]

export function CampaignForm({
  now,
  campaign,
  creators = [],
  initialListId,
  campaignView,
  accountBacked = true,
  paymentsEnabled = false,
}: {
  now: string
  creators?: BrandCreator[]
  initialListId?: string
  campaign?: CampaignRecord
  campaignView?: { label: string; href: string }
  accountBacked?: boolean
  paymentsEnabled?: boolean
}) {
  const [values, setValues] = useState(() => campaignFormValues(now, campaign))
  const [step, setStep] = useState(0),
    [errors, setErrors] = useState<Record<string, string>>({})
  const [notice, setNotice] = useState("")
  const [busy, setBusy] = useState(false)
  const [draftId, setDraftId] = useState(campaign?.id)
  const [inviteIds, setInviteIds] = useState<string[]>([])
  const router = useRouter()
  const { href } = useBrandUI()
  function setField<K extends keyof CreateCampaignInput>(
    key: K,
    value: CreateCampaignInput[K]
  ) {
    setValues((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: "" }))
    setNotice("")
  }
  function cancel() {
    router.push(href(routes.brandCampaigns))
  }
  async function finish(launch: boolean) {
    const candidate = {
      ...values,
      apply_deadline: fromKolkataInput(values.apply_deadline),
    }
    const result = (
      step === 2 ? campaignFormSchema : stepSchemas[step]
    ).safeParse(candidate)
    if (!result.success) {
      const messages: Record<string, string> = {}
      for (const issue of result.error.issues)
        messages[String(issue.path[0] ?? "form")] = issue.message
      const first = String(result.error.issues[0]?.path[0] ?? "")
      if (first in stepForField) setStep(stepForField[first])
      setErrors(messages)
      setNotice("A required field is still empty. It is marked with a star.")
      return
    }
    setErrors({})
    setNotice("")
    if (step < 2) {
      setStep(step + 1)
      return
    }
    if (!accountBacked) {
      setNotice("This preview does not save to your account.")
      return
    }
    setBusy(true)
    try {
      const saved = await saveCampaignDraft(result.data, draftId)
      if (!saved.ok || !saved.id) {
        setNotice(saved.ok ? "That draft could not be saved." : saved.message)
        return
      }
      const campaignId = saved.id
      setDraftId(campaignId)
      if (launch) {
        const published = await publishCampaign(campaignId)
        if (!published.ok) {
          setNotice(published.message)
          return
        }
        if (!paymentsEnabled && inviteIds.length) {
          await Promise.all(inviteIds.map((creatorId) => inviteCreator(campaignId, creatorId)))
        }
      }
      router.push(href(routes.brandCampaign(campaignId)))
    } catch {
      setNotice("That could not be saved. Refresh the page and try again.")
    } finally {
      setBusy(false)
    }
  }
  const props = { values, errors, setField }
  return (
    <div className="flex h-[calc(100dvh-12rem)] min-h-0 flex-col gap-3 pr-1.5 pb-1.5 lg:h-[calc(100dvh-9rem)]">
      {campaign ? (
        <Link
          href={href(campaignView?.href ?? routes.brandCampaigns)}
          className="shrink-0 text-sm text-white/70 hover:text-hive-lime"
        >
          ← Back to {campaignView?.label ?? "campaigns"}
        </Link>
      ) : (
        <CampaignListPicker initialListId={initialListId} creators={creators} onApply={(list, count) => {
          setValues((current) => applyCreatorList(current, list, count))
          setInviteIds(list.creatorIds)
          setErrors({})
          setNotice(list.details.trim() ? "List details applied. Review all campaign settings before saving." : "List name and spots applied. Write a brief if this list has no notes.")
        }} />
      )}
      <OnboardingShell
        fill
        className={stepCards[step]}
        tone={stepTones[step]}
        step={step}
        total={3}
        title={`${campaign ? "Edit draft" : "New campaign"} · ${stepTitles[step]}`}
        description="Set a fixed creator pay and clear deliverables. All dates are in IST."
        busy={busy}
        notice={notice}
        onBack={() => {
          setStep(Math.max(0, step - 1))
          setNotice("")
          setErrors({})
        }}
        onCancel={cancel}
        onLaunch={() => void finish(true)}
        onNext={() => void finish(false)}
        submitLabel="Save as draft"
      >
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden py-2">
          {step === 0 && <CampaignBasicsStep {...props} />}
          {step === 1 && <CampaignAudienceStep {...props} />}
          {step === 2 && <CampaignTimelineStep {...props} paymentsEnabled={paymentsEnabled} />}
        </div>
      </OnboardingShell>
    </div>
  )
}
