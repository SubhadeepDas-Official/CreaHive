/** The first bytes of a campaign video must match the type the creator declared. */
import { expect, test } from "@playwright/test"
import { isSafeDeliveryName, safeVideoFileName, videoMatchesDeclaredType } from "../features/campaigns/video-bytes"

function withBrand(brand: string) {
  const bytes = new Uint8Array(16)
  bytes.set([0x66, 0x74, 0x79, 0x70], 4)
  const text = brand.padEnd(4, " ").slice(0, 4)
  bytes.set(text.split("").map((char) => char.charCodeAt(0)), 8)
  return bytes
}

test("a renamed text file is not accepted as a video", () => {
  const text = new TextEncoder().encode("this is not a video")
  expect(videoMatchesDeclaredType(text, "video/mp4")).toBe(false)
  expect(videoMatchesDeclaredType(text, "video/quicktime")).toBe(false)
  expect(videoMatchesDeclaredType(text, "video/webm")).toBe(false)
})

test("mp4, mov, and webm match only their own type", () => {
  const mp4 = withBrand("isom")
  const mov = withBrand("qt  ")
  const webm = new Uint8Array(16)
  webm.set([0x1a, 0x45, 0xdf, 0xa3], 0)
  expect(videoMatchesDeclaredType(mp4, "video/mp4")).toBe(true)
  expect(videoMatchesDeclaredType(mp4, "video/quicktime")).toBe(false)
  expect(videoMatchesDeclaredType(mov, "video/quicktime")).toBe(true)
  expect(videoMatchesDeclaredType(mov, "video/mp4")).toBe(false)
  expect(videoMatchesDeclaredType(webm, "video/webm")).toBe(true)
  expect(videoMatchesDeclaredType(webm, "video/mp4")).toBe(false)
})

test("stored names stay as ids and upload names lose path characters", () => {
  expect(isSafeDeliveryName("11111111-1111-4111-8111-111111111111.mp4")).toBe(true)
  expect(isSafeDeliveryName("../secret.mp4")).toBe(false)
  expect(safeVideoFileName("../../my clip.mp4", "video/webm")).toBe("my clip.webm")
})
