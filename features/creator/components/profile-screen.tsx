/** Public creator profile. Contact fields such as the Instagram handle are not shown. */

import { glassPanel } from "@/components/shared/glass"
import { PageHeader } from "@/components/shared/page-header"
import { ProfilePhoto } from "@/components/shared/profile-photo"
import { StatCard } from "@/components/shared/stat-card"
import { CreatorProfileAccount } from "@/features/creator/components/profile-account"
import { PortfolioLinksForm } from "@/features/creator/components/portfolio-links-form"
import type { CreatorProfileView } from "@/features/creator/types"

export function ProfileScreen({
  profile,
  saveLinks,
  account,
}: {
  profile: CreatorProfileView
  saveLinks?: (links: string[]) => Promise<{ ok: boolean; message: string }>
  account?: { email: string; emailVerified: boolean }
}) {
  return (
    <div className="grid gap-4">
      <PageHeader title="Profile" subtitle="This is the public card brands can see. Account controls stay on this page only." />
      <article className={`grid gap-4 p-5 ${glassPanel}`}>
        <div className="flex items-center gap-4">
          <ProfilePhoto
            src={profile.photoUrl}
            initials={profile.initials}
            className="size-16 shrink-0 overflow-hidden rounded-full border-[2.5px] border-black bg-white text-xl font-semibold text-zinc-950"
          />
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
      {account ? <CreatorProfileAccount email={account.email} emailVerified={account.emailVerified} /> : null}
    </div>
  )
}
