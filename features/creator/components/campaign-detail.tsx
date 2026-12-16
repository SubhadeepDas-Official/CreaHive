/** Full brief plus the apply box. */

import Link from "next/link"
import { routes } from "@/config/routes"
import { glassPanel } from "@/components/shared/glass"
import { PageHeader } from "@/components/shared/page-header"
import { ApplyPanel } from "@/features/creator/components/apply-panel"
import type { CampaignDetail } from "@/features/creator/types"

export function CampaignDetailScreen({ detail }: { detail: CampaignDetail }) {
  return (
    <div className="grid gap-4 lg:grid-cols-[1.4fr_0.8fr]">
      <div className="grid gap-4">
        <PageHeader title={detail.title} subtitle={`${detail.brandName} · ${detail.payLabel}`} />
        <section className={`grid gap-3 p-4 ${glassPanel}`}>
          <h2 className="text-lg font-semibold">Brief</h2>
          <p className="text-sm leading-6 text-white/85">{detail.brief}</p>
          <h2 className="text-lg font-semibold">Deliverables</h2>
          <p className="text-sm leading-6 text-white/85">{detail.deliverables}</p>
          {detail.dos ? (
            <>
              <h2 className="text-lg font-semibold">Do&apos;s and don&apos;ts</h2>
              <p className="text-sm leading-6 text-white/85">{detail.dos}</p>
            </>
          ) : null}
          <p className="text-sm">
            <span className="text-white/60">Usage rights · </span>
            {detail.usageLabel}
          </p>
          <p className="text-sm text-white/80">
            {detail.spotsLabel} · Apply by {detail.deadlineLabel} · {detail.productLabel}
          </p>
        </section>
        <section className={`grid gap-2 p-4 ${glassPanel}`}>
          <h2 className="text-lg font-semibold">Requirements</h2>
          <ul className="grid gap-1 text-sm text-white/85">
            {detail.requirements.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>
      </div>
      <div className="grid content-start gap-4">
        <Link href={detail.brandHref} prefetch={true} className={`grid gap-2 p-4 ${glassPanel}`}>
          <span className="grid size-12 place-items-center rounded-2xl bg-hive-lime text-sm font-semibold text-zinc-950">
            {detail.initials}
          </span>
          <span className="text-lg font-semibold">{detail.brandName}</span>
          <span className="text-sm text-white/70">
            {detail.categoryLabel} · {detail.city} · {detail.stageLabel}
          </span>
          <span className="text-sm text-white/80">{detail.description}</span>
        </Link>
        <ApplyPanel
          campaign={{
            id: detail.id,
            href: routes.creatorWorkspace(detail.id),
            title: detail.title,
            brandName: detail.brandName,
            payLabel: detail.payLabel,
            deadlineLabel: detail.deadlineLabel,
          }}
          apply={detail.apply}
        />
      </div>
    </div>
  )
}
