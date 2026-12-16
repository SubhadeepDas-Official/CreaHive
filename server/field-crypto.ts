import "server-only"

import { createCipheriv, randomBytes } from "crypto"

/** AES-256-GCM. The key is 32 bytes, base64, in FIELD_ENCRYPTION_KEY. */
export function encryptField(plain: string) {
  const raw = process.env.FIELD_ENCRYPTION_KEY
  if (!raw) return null
  const key = Buffer.from(raw, "base64")
  if (key.length !== 32) return null
  const iv = randomBytes(12)
  const cipher = createCipheriv("aes-256-gcm", key, iv)
  const encrypted = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()])
  const tag = cipher.getAuthTag()
  return `v1:${iv.toString("base64")}:${tag.toString("base64")}:${encrypted.toString("base64")}`
}
