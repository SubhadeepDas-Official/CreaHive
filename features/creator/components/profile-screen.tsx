/** Public creator profile. Contact fields such as the Instagram handle are not shown. */

import { glassPanel } from "@/components/shared/glass"
import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { PortfolioLinksForm } from "@/features/creator/components/portfolio-links-form"
import type { CreatorProfileView } from "@/features/creator/types"

export function ProfileScreen({
  profile,
  saveLinks,
}: {
  profile: CreatorProfileView
  saveLinks?: (links: string[]) => Promise<{ ok: boolean; message: string }>
}) {
  return (
    <div className="grid gap-4">
      <PageHeader title="Profile" subtitle="This is the public card brands can see." />
      <article className={`grid gap-4 p-5 ${glassPanel}`}>
        <div className="flex items-center gap-4">
          <span className="grid size-16 place-items-center rounded-3xl bg-hive-lime text-xl font-semibold text-zinc-950">
            {profile.initials}
          </span>
          <div>
            <h2 className="text-2xl font-semibold">{profile.name}</h2>
            <p className="text-sm text-white/70">
              {profile.city}, {profile.stateLabel}
            </p>
          </div>
        </div>
        <p className="text-sm leading-6 text-white/85">{profile.bio}</p>
        <ul className="flex flex-wrap gap-2">
          {profile.niches.map((niche) => (
            <li key={niche} className="rounded-full bg-hive-lime px-3 py-1 text-xs font-semibold text-zinc-950">
              {niche}
            </li>
          ))}
        </ul>
      </article>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Followers" value={profile.followersLabel} />
        <StatCard label="Starting price" value={profile.priceLabel} tone="lime" />
        <StatCard label="Turnaround" value={profile.turnaround} />
        <StatCard label="Briefs" value={profile.barterLabel.startsWith("Paid") ? "Paid" : "Barter"} hint={profile.barterLabel} tone="ink" />
      </div>
      <section className={`grid gap-2 p-4 text-sm ${glassPanel}`}>
        <p>
          <span className="text-white/60">Languages · </span>
          {profile.languages.join(", ")}
        </p>
        <p>
          <span className="text-white/60">Formats · </span>
          {profile.formats.join(", ")}
        </p>
        <p className="text-white/60">Samples</p>
        {saveLinks ? (
          <PortfolioLinksForm initialLinks={profile.samples} save={saveLinks} />
        ) : (
          <ul className="grid gap-1">
            {profile.samples.map((sample) => (
              <li key={sample}>
                <a href={sample} className="text-hive-lime" rel="noopener noreferrer" target="_blank">
                  {sample}
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
