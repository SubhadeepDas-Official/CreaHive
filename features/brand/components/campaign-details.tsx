/** Campaign information is shared by detailed dashboard cards. */
import { requirementLines, usageLabel } from "@/lib/profile-labels"
import type { CampaignRecord } from "@/features/campaigns/types"

export function CampaignDetails({
  campaign,
  showBrief = true,
}: {
  campaign: CampaignRecord
  showBrief?: boolean
}) {
  return (
    <div className="grid gap-3 border-t border-white/15 pt-3 text-sm">
      {showBrief && (
        <div>
          <p className="font-semibold">Brief</p>
          <p className="mt-1 whitespace-pre-line break-words text-white/75">
            {campaign.brief}
          </p>
        </div>
      )}
      <div>
        <p className="font-semibold">Deliverables</p>
        <p className="mt-1 whitespace-pre-line break-words text-white/75">
          {campaign.deliverables}
        </p>
      </div>
      <p className="text-white/75">
        <span className="font-semibold text-white">Usage rights: </span>
        {usageLabel(campaign.usage_rights)}
      </p>
      <ul className="grid gap-1 text-xs text-white/65">
        {requirementLines(campaign).map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </div>
  )
}
