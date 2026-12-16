"use client"

import { useEffect, useState } from "react"
import { CountedField } from "@/components/shared/counted-field"
import { FilterSelect } from "@/components/shared/filter-select"
import { FormField } from "@/components/shared/form-field"
import { ghostButton, glassPanel, limeButton } from "@/components/shared/glass"
import { MultiSelect } from "@/components/shared/multi-select"
import { TextInput } from "@/components/shared/text-input"
import { brandStageOptions, categoryOptions, contentTypeOptions, indianStateOptions, languageOptions } from "@/config/profile-options"
import { brandProfileSchema } from "@/features/onboarding/brand-profile-schema"
import { AVATAR_MAX_BYTES, BRAND_DESCRIPTION_MAX } from "@/features/onboarding/constants"
import type { BrandAccountProfile, BrandAccountResult } from "@/features/brand/types"

export function BrandProfileEditor({ account, save, onSaved, onCancel }: {
  account: BrandAccountProfile
  save: (form: FormData) => Promise<BrandAccountResult>
  onSaved: () => void
  onCancel: () => void
}) {
  const { logoUrl, profile } = account
  const [fields, setFields] = useState({
    ...profile,
    category: String(profile.category),
    state: String(profile.state),
    brand_stage: String(profile.brand_stage),
    content_types: Array.from<string>(profile.content_types),
    preferred_languages: Array.from<string>(profile.preferred_languages),
  })
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState("")
  const [error, setError] = useState("")
  const [photoError, setPhotoError] = useState("")
  const [pending, setPending] = useState(false)

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview)
  }, [preview])

  function set<K extends keyof typeof fields>(key: K, value: (typeof fields)[K]) {
    setFields(current => ({ ...current, [key]: value }))
    setError("")
  }

  async function submit() {
    const result = brandProfileSchema.omit({ logo_url: true }).safeParse(fields)
    if (!result.success) {
      const issue = result.error.issues[0]
      setError(`${String(issue.path[0] ?? "Profile").replaceAll("_", " ")}: ${issue.message}`)
      return
    }
    setPending(true)
    setError("")
    try {
      const form = new FormData()
      form.set("fields", JSON.stringify(result.data))
      if (file) form.set("logo", file)
      const saved = await save(form)
      if (saved.ok) onSaved()
      else setError(saved.message)
    } catch {
      setError("Your profile could not be saved. Please try again.")
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={event => { event.preventDefault(); void submit() }}>
      <fieldset disabled={pending} className="grid min-w-0 gap-4">
        <section className={`grid gap-4 p-5 ${glassPanel}`}>
          <h2 className="text-lg font-semibold">Brand identity</h2>
          <div className="flex flex-wrap items-center gap-4">
            {/* The source is the existing public logo or a local image preview. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={file && preview ? preview : logoUrl} alt="Brand logo preview" className="size-20 rounded-3xl bg-white/10 object-cover" />
            <FormField label="Change profile picture" id="brand-profile-image" hint="JPG, PNG or WebP up to 2 MB." error={photoError}>
              <input id="brand-profile-image" type="file" accept="image/jpeg,image/png,image/webp"
                className="max-w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-hive-lime file:px-3 file:py-2 file:text-zinc-950"
                onChange={event => {
                  const chosen = event.target.files?.[0]
                  if (!chosen) return
                  if (!["image/jpeg", "image/png", "image/webp"].includes(chosen.type) || !chosen.size || chosen.size > AVATAR_MAX_BYTES) {
                    setPhotoError("Choose a JPG, PNG or WebP image up to 2 MB.")
                    event.target.value = ""
                    return
                  }
                  setPhotoError("")
                  setFile(chosen)
                  setPreview(URL.createObjectURL(chosen))
                }}
              />
            </FormField>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput label="Brand name" value={fields.brand_name} maxLength={80} onChange={e => set("brand_name", e.target.value)} />
            <FilterSelect label="Category" value={fields.category} onChange={value => set("category", value)} options={categoryOptions} any={false} />
            <TextInput label="City" value={fields.city} maxLength={80} onChange={e => set("city", e.target.value)} />
            <FilterSelect label="State" value={fields.state} onChange={value => set("state", value)} options={indianStateOptions} any={false} />
            <FilterSelect label="Brand stage" value={fields.brand_stage} onChange={value => set("brand_stage", value)} options={brandStageOptions} any={false} />
            <TextInput label="Founded year" type="number" value={fields.founded_year || ""} onChange={e => set("founded_year", Number(e.target.value))} />
          </div>
          <FormField label="Brand description" id="brand-profile-description">
            <CountedField id="brand-profile-description" value={fields.description} onChange={value => set("description", value)}
              max={BRAND_DESCRIPTION_MAX} multiline placeholder="What does your brand do?" />
          </FormField>
          <TextInput label="Website or Instagram" type="url" autoComplete="url" value={fields.website_or_instagram} onChange={e => set("website_or_instagram", e.target.value)} hint="This link is private to your brand account." />
        </section>
        <section className={`grid gap-4 p-5 ${glassPanel}`}>
          <h2 className="text-lg font-semibold">Collaboration preferences</h2>
          <FormField label="Content formats"><MultiSelect size="md" options={contentTypeOptions} value={fields.content_types} onChange={value => set("content_types", value)} /></FormField>
          <FormField label="Preferred languages"><MultiSelect size="md" options={languageOptions} value={fields.preferred_languages} onChange={value => set("preferred_languages", value)} /></FormField>
          <label className="flex items-center gap-3 text-sm"><input type="checkbox" className="size-4 accent-hive-lime" checked={fields.ships_products} onChange={e => set("ships_products", e.target.checked)} /> We can ship products to creators</label>
        </section>
        {error && <p role="alert" className="text-sm text-white">{error}</p>}
        <div className="flex flex-wrap gap-2">
          <button type="submit" className={limeButton}>{pending ? "Saving…" : "Save profile"}</button>
          <button type="button" className={ghostButton} onClick={onCancel}>Cancel</button>
        </div>
      </fieldset>
    </form>
  )
}
