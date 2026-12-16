"use client"

/** Three-step campaign editor. The last step saves a draft for the signed-in brand. */
import { CampaignListPicker } from "./campaign-list-picker"
import { applyCreatorList } from "@/features/brand/creator-lists"
import type { BrandCreator } from "@/features/brand/types"
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { OnboardingShell } from "@/components/shared/onboarding-shell"
import { saveCampaignDraft } from "@/features/campaigns/actions"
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
  async function next() {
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
      setErrors(messages)
      setNotice("Check the highlighted fields before continuing.")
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
    const saved = await saveCampaignDraft(result.data, campaign?.id)
    setBusy(false)
    if (!saved.ok || !saved.id) {
      setNotice(saved.ok ? "That draft could not be saved." : saved.message)
      return
    }
    router.push(href(routes.brandCampaign(saved.id)))
  }
  const props = { values, errors, setField }
  return (
    <div className="grid gap-3">
      <Link
        href={href(campaignView?.href ?? routes.brandCampaigns)}
        className="text-sm text-white/70 hover:text-hive-lime"
      >
        ← Back to {campaignView?.label ?? "campaigns"}
      </Link>
      {!campaign && <CampaignListPicker initialListId={initialListId} creators={creators} onApply={(list, count) => {
        setValues((current) => applyCreatorList(current, list, count))
        setErrors({})
        setNotice("List details applied. Review all campaign settings before saving.")
      }} />}
      <OnboardingShell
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
        onNext={next}
        submitLabel="Save as draft"
        className="min-h-[520px] max-w-none lg:max-w-4xl"
      >
        <div className="grid min-h-0 gap-5 overflow-y-auto overscroll-contain py-4 pr-1">
          {step === 0 && <CampaignBasicsStep {...props} />}
          {step === 1 && <CampaignAudienceStep {...props} />}
          {step === 2 && <CampaignTimelineStep {...props} paymentsEnabled={paymentsEnabled} />}
        </div>
      </OnboardingShell>
    </div>
  )
}
