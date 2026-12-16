/** Checks that a campaign upload is a real mp4, mov, or webm, and that the stored name is safe. */

const mp4Brand = (brand: string) => brand.length > 0 && brand !== "qt"

/** True when the first bytes match the type the creator declared. */
export function videoMatchesDeclaredType(bytes: Uint8Array, mime: string) {
  if (bytes.length < 12) return false
  if (mime === "video/webm") {
    return bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3
  }
  const marker = String.fromCharCode(bytes[4], bytes[5], bytes[6], bytes[7])
  if (marker !== "ftyp") return false
  const brand = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]).trim().toLowerCase()
  if (mime === "video/quicktime") return brand === "qt"
  if (mime === "video/mp4") return mp4Brand(brand)
  return false
}

/** Drops path characters and forces the extension that matches the declared type. */
export function safeVideoFileName(name: string, mime: string) {
  const extension = mime === "video/quicktime" ? "mov" : mime === "video/webm" ? "webm" : "mp4"
  const stem = name
    .normalize("NFKC")
    .replace(/[\\/<>:"|?*\u0000-\u001f\u007f]/g, "")
    .replace(/^\.+/, "")
    .replace(/\.[^.]+$/, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80)
  return `${stem || "video"}.${extension}`
}

const storedName = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(mp4|mov|webm)$/i

/** The object name is a server-chosen id, never the creator's original file name. */
export function isSafeDeliveryName(name: string) {
  return storedName.test(name)
}

export function mimeForDeliveryName(name: string) {
  if (name.toLowerCase().endsWith(".mov")) return "video/quicktime"
  if (name.toLowerCase().endsWith(".webm")) return "video/webm"
  return "video/mp4"
}
