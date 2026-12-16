"use client"

import Link from "next/link"
import { useState } from "react"
import { Building2, Settings2, Wallet } from "lucide-react"
import { PageHeader } from "@/components/shared/page-header"
import { EmptyState } from "@/components/shared/empty-state"
import { ghostButton, glassPanel, limeButton } from "@/components/shared/glass"
import { BrandProfileEditor } from "@/features/brand/components/profile-editor"
import { ProfileSecurity } from "@/features/brand/components/profile-security"
import { useBrandUI } from "@/features/brand/components/brand-ui-provider"
import { routes } from "@/config/routes"
import { categoryLabel, formatLabel, initials, languageLabels, stageLabel, stateLabel } from "@/lib/profile-labels"
import type { BrandAccountProfile, BrandAccountResult, BrandData } from "@/features/brand/types"

export function BrandProfileScreen({ data, account, saveProfile, changePassword, resendPasswordCode }: {
  data?: BrandData
  account?: BrandAccountProfile | null
  saveProfile?: (form: FormData) => Promise<BrandAccountResult>
  changePassword?: (input: unknown) => Promise<BrandAccountResult>
  resendPasswordCode?: () => Promise<BrandAccountResult>
}) {
  const brand = account?.profile ?? data?.brand
  const { href } = useBrandUI()
  const [editing, setEditing] = useState(false)
  const [saved, setSaved] = useState(false)

  if (!brand) return <div className="grid gap-4">
    <PageHeader title="Brand profile" />
    <EmptyState title="Your profile couldn’t load" body="Refresh the page to try again." />
  </div>

  const location = `${brand.city}, ${stateLabel(brand.state)}`
  return (
    <div className="grid gap-4">
      <PageHeader title="Brand profile" subtitle="Manage your brand details and account security." />
      <section className={`flex flex-wrap items-center gap-4 p-5 ${glassPanel}`}>
        {account?.logoUrl ? (
          // The account logo comes from this brand's public Storage bucket.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={account.logoUrl} alt={`${brand.brand_name} logo`} className="size-20 shrink-0 rounded-3xl bg-white/10 object-cover" />
        ) : (
          <span className="grid size-20 shrink-0 place-items-center rounded-3xl bg-hive-lime text-2xl font-semibold text-zinc-950">{initials(brand.brand_name)}</span>
        )}
        <div className="min-w-0 flex-1">
          <h2 className="break-words text-xl font-semibold">{brand.brand_name}</h2>
          <p className="mt-1 text-sm text-white/75">{categoryLabel(brand.category)} · {location}</p>
        </div>
        {account && saveProfile && !editing && (
          <button type="button" className={limeButton} onClick={() => { setSaved(false); setEditing(true) }}>Edit profile</button>
        )}
      </section>
      {saved && <p role="status" className="text-sm">Profile updated.</p>}
      <div className="grid min-w-0 items-start gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        {editing && account && saveProfile ? (
          <BrandProfileEditor account={account} save={saveProfile} onCancel={() => setEditing(false)}
            onSaved={() => { setEditing(false); setSaved(true) }} />
        ) : (
          <div className="grid gap-4">
            <section className={`grid gap-4 p-5 ${glassPanel}`}>
              <div className="flex items-center gap-2"><Building2 size={18} aria-hidden /><h2 className="text-lg font-semibold">About the brand</h2></div>
              <p className="break-words text-sm leading-6">{brand.description}</p>
              <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                <Detail label="Category" value={categoryLabel(brand.category)} />
                <Detail label="Brand stage" value={stageLabel(brand.brand_stage)} />
                <Detail label="Founded" value={String(brand.founded_year)} />
                <Detail label="Location" value={location} />
                {account && <Detail label="Website or Instagram · private" value={account.profile.website_or_instagram || "Not provided"} />}
              </dl>
            </section>
            <section className={`grid gap-4 p-5 ${glassPanel}`}>
              <h2 className="text-lg font-semibold">Collaboration preferences</h2>
              <dl className="grid gap-4 sm:grid-cols-2">
                {account && <Detail label="Content formats" value={account.profile.content_types.map(formatLabel).join(", ") || "Not specified"} />}
                <Detail label="Preferred languages" value={languageLabels(brand.preferred_languages).join(", ") || "No preference"} />
                <Detail label="Product shipping" value={brand.ships_products ? "Can ship products to creators" : "Does not ship products"} />
              </dl>
            </section>
          </div>
        )}
        <aside className="grid gap-4">
          {account && changePassword && resendPasswordCode && <ProfileSecurity account={account} changePassword={changePassword} resendCode={resendPasswordCode} />}
          <section className={`grid gap-3 p-5 ${glassPanel}`}>
            <h2 className="text-lg font-semibold">Manage your account</h2>
            <Link className={`${ghostButton} justify-start gap-2`} href={href(routes.brandSettings)}><Settings2 size={17} aria-hidden /> Settings</Link>
            <Link className={`${ghostButton} justify-start gap-2`} href={href(routes.brandPayments)}><Wallet size={17} aria-hidden /> Payments and billing</Link>
          </section>
        </aside>
      </div>
    </div>
  )
}

function Detail({ label, value }: { label: string; value: string }) {
  return <div className="grid min-w-0 gap-1"><dt className="text-xs text-white/65">{label}</dt><dd className="break-words text-sm font-medium">{value}</dd></div>
}
