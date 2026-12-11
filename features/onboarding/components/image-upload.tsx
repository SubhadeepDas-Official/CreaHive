"use client"

import { useState } from "react"
import { uploadOnboardingImage } from "@/features/onboarding/actions"
import { AVATAR_MAX_BYTES, onboardingCopy, type ProfileImageBucket } from "@/features/onboarding/constants"

/** Photo or logo picker. The server stores the file in the bucket named here. */

const allowedTypes = ["image/jpeg", "image/png", "image/webp"]

export function ImageUpload({
  bucket,
  previewUrl,
  error,
  placeholder = onboardingCopy.photoPlaceholder,
  onUploaded,
  onBusy,
}: {
  bucket: ProfileImageBucket
  previewUrl: string
  error?: string
  placeholder?: string
  onUploaded: (url: string) => void
  onBusy: (busy: boolean) => void
}) {
  const [localError, setLocalError] = useState("")
  const [localPreview, setLocalPreview] = useState("")
  const [pending, setPending] = useState(false)
  const preview = localPreview || previewUrl
  // A saved warning such as "Add a profile photo." must not cover a picture that is already chosen.
  const message = localError || (preview ? "" : error)

  async function choose(file: File | undefined) {
    setLocalError("")
    if (!file) return
    if (!allowedTypes.includes(file.type)) {
      setLocalError(onboardingCopy.photoWrongType)
      return
    }
    if (file.size > AVATAR_MAX_BYTES) {
      setLocalError(onboardingCopy.photoTooBig)
      return
    }
    setLocalPreview(URL.createObjectURL(file))
    setPending(true)
    onBusy(true)
    const formData = new FormData()
    formData.set("bucket", bucket)
    formData.set("image", file)
    const result = await uploadOnboardingImage(formData)
    setPending(false)
    onBusy(false)
    if (!result.ok || !result.url) {
      setLocalPreview("")
      setLocalError(result.ok ? onboardingCopy.photoFailed : result.message)
      return
    }
    onUploaded(result.url)
  }

  const border = message ? "border-red-300" : "border-white/40"

  return (
    <div className="size-20 shrink-0">
      <label className={`relative block size-20 cursor-pointer overflow-hidden rounded-full border bg-white/10 ${border}`}>
        {preview && !localError ? (
          // The preview is a blob or our own storage URL, chosen by this user just now.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="" className="absolute inset-0 size-full object-cover" />
        ) : (
          <span
            className={`grid size-full place-items-center px-1 text-center leading-tight ${message ? "max-w-20 text-[9px] text-red-200" : "text-[11px] text-white/70"}`}
            role={message ? "alert" : undefined}
          >
            {message || (pending ? "..." : placeholder)}
          </span>
        )}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          disabled={pending}
          aria-label={placeholder}
          onChange={(event) => {
            const file = event.target.files?.[0]
            event.target.value = ""
            void choose(file)
          }}
        />
      </label>
    </div>
  )
}
