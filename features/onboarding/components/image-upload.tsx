"use client"

import { useState } from "react"
import { RequiredMark } from "@/components/shared/required-mark"
import { uploadOnboardingImage } from "@/features/onboarding/actions"
import { AVATAR_MAX_BYTES, onboardingCopy, type ProfileImageBucket } from "@/features/onboarding/constants"

/** Photo or logo picker. The server stores the file in the bucket named here. */

const allowedTypes = ["image/jpeg", "image/png", "image/webp"]

export function ImageUpload({
  bucket,
  previewUrl,
  placeholder = onboardingCopy.photoPlaceholder,
  showMark = false,
  onUploaded,
  onBusy,
}: {
  bucket: ProfileImageBucket
  previewUrl: string
  placeholder?: string
  /** Shown only after Next, when this photo is still missing. */
  showMark?: boolean
  onUploaded: (url: string) => void
  onBusy: (busy: boolean) => void
}) {
  const [rejected, setRejected] = useState(false)
  const [localPreview, setLocalPreview] = useState("")
  const [pending, setPending] = useState(false)
  const preview = localPreview || previewUrl

  async function choose(file: File | undefined) {
    setRejected(false)
    if (!file) return
    if (!allowedTypes.includes(file.type) || file.size > AVATAR_MAX_BYTES) {
      setRejected(true)
      setLocalPreview("")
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
      setRejected(true)
      return
    }
    onUploaded(result.url)
  }

  return (
    <div className="relative size-20 shrink-0">
      <label className="relative block size-20 cursor-pointer overflow-hidden rounded-2xl border-[2.5px] border-black bg-white shadow-[3px_3px_0_#111]">
        {preview && !rejected ? (
          // The preview is a blob or our own storage URL, chosen by this user just now.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="" className="absolute inset-0 size-full object-cover" />
        ) : (
          <span className="grid size-full place-items-center px-1 text-center text-[11px] leading-tight text-zinc-600">
            {pending ? "..." : placeholder}
          </span>
        )}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          disabled={pending}
          aria-label={`${placeholder}, required`}
          aria-required="true"
          onChange={(event) => {
            const file = event.target.files?.[0]
            event.target.value = ""
            void choose(file)
          }}
        />
      </label>
      {showMark ? <RequiredMark className="absolute top-0 right-1.5 z-10" /> : null}
    </div>
  )
}
