import "server-only"

import { randomUUID } from "crypto"
import { createAdminSupabase } from "@/server/admin-client"
import { MAX_UPLOAD_BYTES } from "@/features/creator/constants"
import { isSafeDeliveryName, mimeForDeliveryName, videoMatchesDeclaredType } from "@/features/campaigns/video-bytes"

const bucket = "deliverables"
const extensions = {
  "video/mp4": "mp4",
  "video/quicktime": "mov",
  "video/webm": "webm",
} as const

/** Service role only to mint a one-video upload URL. The action already checked membership. */
export async function prepareDelivery(userId: string, campaignId: string, mime: string, bytes: number) {
  const extension = extensions[mime as keyof typeof extensions]
  if (!extension) throw new Error("type")
  if (bytes < 1 || bytes > MAX_UPLOAD_BYTES) throw new Error("size")
  const path = `${userId}/${campaignId}/${randomUUID()}.${extension}`
  // The bucket is private. This URL expires and can only write this path.
  const signed = await createAdminSupabase().storage.from(bucket).createSignedUploadUrl(path)
  if (signed.error || !signed.data) throw new Error("upload unavailable")
  return { path, token: signed.data.token }
}

/** Confirms the object exists, is within 100 MB, and the first bytes match its type. */
export async function storedDelivery(path: string) {
  const folder = path.split("/").slice(0, 2).join("/")
  const name = path.split("/")[2] ?? ""
  if (!isSafeDeliveryName(name)) throw new Error("invalid name")
  const admin = createAdminSupabase()
  const listed = await admin.storage.from(bucket).list(folder, { search: name, limit: 5 })
  const file = listed.data?.find((item) => item.name === name)
  if (listed.error || !file) throw new Error("missing video")
  const signed = await admin.storage.from(bucket).createSignedUrl(path, 60)
  if (signed.error || !signed.data) throw new Error("missing video")
  const response = await fetch(signed.data.signedUrl, { headers: { Range: "bytes=0-31" } })
  if (!response.ok && response.status !== 206) throw new Error("missing video")
  const size = byteSize(file.metadata, response.headers.get("content-range"))
  if (size < 1) throw new Error("missing video")
  if (size > MAX_UPLOAD_BYTES) throw new Error("too large")
  const bytes = await firstBytes(response)
  if (!videoMatchesDeclaredType(bytes, mimeForDeliveryName(name))) throw new Error("not a video")
}

function byteSize(metadata: { size?: unknown } | null | undefined, contentRange: string | null) {
  const listed = metadata?.size
  if (typeof listed === "number" && listed > 0) return listed
  if (typeof listed === "string" && /^\d+$/.test(listed)) return Number(listed)
  const match = contentRange?.match(/\/(\d+)$/)
  return match ? Number(match[1]) : 0
}

async function firstBytes(response: Response) {
  const reader = response.body?.getReader()
  if (!reader) return new Uint8Array(await response.arrayBuffer()).slice(0, 32)
  const chunks: Uint8Array[] = []
  let got = 0
  while (got < 32) {
    const step = await reader.read()
    if (step.done || !step.value) break
    chunks.push(step.value)
    got += step.value.length
  }
  await reader.cancel()
  const bytes = new Uint8Array(32)
  let offset = 0
  for (const chunk of chunks) {
    const take = Math.min(chunk.length, 32 - offset)
    bytes.set(chunk.slice(0, take), offset)
    offset += take
    if (offset >= 32) break
  }
  return bytes.slice(0, offset)
}

/** Short-lived watch link. Call only after the user-scoped query proved they can see the row. */
export async function signDelivery(path: string) {
  const signed = await createAdminSupabase().storage.from(bucket).createSignedUrl(path, 120)
  if (signed.error || !signed.data) throw new Error("watch unavailable")
  return signed.data.signedUrl
}
