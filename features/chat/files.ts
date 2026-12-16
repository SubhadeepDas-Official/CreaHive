import { CHAT_FILE_MAX, CHAT_INLINE_MAX } from "@/features/chat/constants"

export function attachmentKind(mime: string): "image" | "audio" | "document" {
  return mime.startsWith("image/") ? "image" : mime.startsWith("audio/") ? "audio" : "document"
}
export function attachmentSize(bytes: number) { return bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.ceil(bytes / 1024)} KB` }
export function safeFileName(name: string) { return name.normalize("NFKC").replace(/[\\/<>:"|?*\x00-\x1f\x7f]/g, "_").replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, "").slice(0, 120) || "attachment" }
export function canonicalFileName(name: string, mime: string) {
  const extension: Record<string, string> = { "application/pdf": "pdf", "text/plain": "txt", "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "audio/mpeg": "mp3", "audio/wav": "wav", "audio/ogg": "ogg", "audio/webm": "webm", "audio/mp4": "m4a" }
  const stem = safeFileName(name).replace(/\.[^.]*$/, "").slice(0, 110) || "attachment"
  return `${stem}.${extension[mime] ?? "bin"}`
}
const matches = (bytes: Uint8Array, signature: number[], offset = 0) => signature.every((byte, i) => bytes[i + offset] === byte)
const ascii = (bytes: Uint8Array, start: number, end: number) => String.fromCharCode(...bytes.slice(start, end))

/** Check real bytes, not the user-controlled file extension or Content-Type. */
export function validFileBytes(bytes: Uint8Array, mime: string) {
  if (!bytes.length || bytes.length > CHAT_FILE_MAX) return false
  switch (mime) {
    case "application/pdf": return ascii(bytes, 0, 5) === "%PDF-"
    case "image/jpeg": return matches(bytes, [255, 216, 255])
    case "image/png": return matches(bytes, [137,80,78,71,13,10,26,10])
    case "image/webp": return ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 12) === "WEBP"
    case "audio/wav": return ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 12) === "WAVE"
    case "audio/ogg": return ascii(bytes, 0, 4) === "OggS"
    case "audio/webm": return matches(bytes, [26,69,223,163])
    case "audio/mp4": return ascii(bytes, 4, 8) === "ftyp"
    case "audio/mpeg": return ascii(bytes, 0, 3) === "ID3" || (bytes[0] === 255 && (bytes[1] & 224) === 224)
    case "text/plain":
      try { const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes); return !/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(text) } catch { return false }
    default: return false
  }
}

/** Strip metadata containers before any image is made available to other members. */
export function stripImageMetadata(input: Uint8Array, mime: string): Uint8Array {
  if (mime === "image/png") {
    const chunks = [input.slice(0, 8)]
    let offset = 8, end = false
    while (offset + 12 <= input.length) {
      const length = new DataView(input.buffer, input.byteOffset + offset, 4).getUint32(0)
      const next = offset + length + 12
      if (next > input.length) throw new Error("Invalid image.")
      const type = ascii(input, offset + 4, offset + 8)
      if (["IHDR", "PLTE", "IDAT", "IEND", "tRNS", "sRGB"].includes(type)) chunks.push(input.slice(offset, next))
      offset = next
      if (type === "IEND") { end = true; break }
    }
    if (!end) throw new Error("Invalid image.")
    return join(chunks)
  }
  if (mime === "image/jpeg") {
    const chunks = [input.slice(0, 2)]
    let offset = 2
    while (offset + 4 <= input.length) {
      if (input[offset] !== 255) throw new Error("Invalid image.")
      const marker = input[offset + 1]
      if (marker === 218) { chunks.push(input.slice(offset)); return join(chunks) }
      const length = (input[offset + 2] << 8) | input[offset + 3]
      if (length < 2 || offset + length + 2 > input.length) throw new Error("Invalid image.")
      if (!(marker >= 224 && marker <= 239) && marker !== 254) chunks.push(input.slice(offset, offset + length + 2))
      offset += length + 2
    }
    throw new Error("Invalid image.")
  }
  if (mime === "image/webp") {
    const chunks = [input.slice(0, 12)]
    let offset = 12
    while (offset + 8 <= input.length) {
      const length = new DataView(input.buffer, input.byteOffset + offset + 4, 4).getUint32(0, true)
      const next = offset + 8 + length + (length % 2)
      if (next > input.length) throw new Error("Invalid image.")
      const type = ascii(input, offset, offset + 4)
      if (!["EXIF", "XMP ", "ICCP"].includes(type)) {
        const chunk = input.slice(offset, next)
        if (type === "VP8X" && chunk.length > 8) chunk[8] &= ~44
        chunks.push(chunk)
      }
      offset = next
    }
    const result = join(chunks)
    new DataView(result.buffer).setUint32(4, result.length - 8, true)
    return result
  }
  return input
}
function join(chunks: Uint8Array[]) {
  const result = new Uint8Array(chunks.reduce((sum, chunk) => sum + chunk.length, 0))
  let offset = 0
  for (const chunk of chunks) { result.set(chunk, offset); offset += chunk.length }
  return result
}

/** Keep image orientation/metadata processing on the existing browser/direct-upload path. */
export function canInlineAudio(files: { type: string; size: number }[]) {
  return files.length > 0 && files.every(file => file.type.startsWith("audio/") && file.size > 0) && files.reduce((sum, file) => sum + file.size, 0) <= CHAT_INLINE_MAX
}
