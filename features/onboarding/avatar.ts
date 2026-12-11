import { randomUUID } from "node:crypto"
import {
  AVATAR_MAX_BYTES,
  onboardingCopy,
  type ProfileImageBucket,
} from "@/features/onboarding/constants"
import { createServerSupabase } from "@/lib/supabase/server"
import { publicSupabaseEnv } from "@/lib/supabase/env"

/** Checks the real file bytes, then stores the image in the signed-in user's folder. */

type AvatarKind = { ext: "jpg" | "png" | "webp"; contentType: string }

function detectImage(bytes: Uint8Array): AvatarKind | null {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { ext: "jpg", contentType: "image/jpeg" }
  }
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]
  if (png.every((byte, index) => bytes[index] === byte)) {
    return { ext: "png", contentType: "image/png" }
  }
  const riff = bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46
  const webp = bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
  if (riff && webp) return { ext: "webp", contentType: "image/webp" }
  return null
}

export async function storeProfileImage(userId: string, bucket: ProfileImageBucket, file: File) {
  if (file.size <= 0 || file.size > AVATAR_MAX_BYTES) return onboardingCopy.photoTooBig
  const buffer = await file.arrayBuffer()
  const bytes = new Uint8Array(buffer)
  const kind = detectImage(bytes)
  if (!kind) return onboardingCopy.photoWrongType

  const supabase = await createServerSupabase()
  const env = publicSupabaseEnv()
  if (!supabase || !env) return onboardingCopy.photoFailed

  const path = `${userId}/${randomUUID()}.${kind.ext}`
  // A Blob is what Storage expects. A raw buffer is sometimes stored as an empty file.
  const photo = new Blob([buffer], { type: kind.contentType })
  const { error } = await supabase.storage.from(bucket).upload(path, photo, {
    contentType: kind.contentType,
    upsert: false,
  })
  if (error) return onboardingCopy.photoFailed

  const { data } = supabase.storage.from(bucket).getPublicUrl(path)
  return { url: data.publicUrl }
}

/** True when the URL is this user's file in the named public image bucket. */
export function isOwnPublicImageUrl(url: string, userId: string, bucket: ProfileImageBucket) {
  const env = publicSupabaseEnv()
  if (!env) return false
  let parsed: URL
  let expected: URL
  try {
    parsed = new URL(url)
    expected = new URL(env.url)
  } catch {
    return false
  }
  if (parsed.origin !== expected.origin || parsed.protocol !== "https:") return false
  const prefix = `/storage/v1/object/public/${bucket}/${userId}/`
  if (!parsed.pathname.startsWith(prefix)) return false
  return /^[0-9a-f-]{36}\.(jpg|jpeg|png|webp)$/.test(parsed.pathname.slice(prefix.length))
}
