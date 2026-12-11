import { AUTH_ATTEMPT_LIMIT, AUTH_ATTEMPT_WINDOW_MS } from "@/features/auth/constants"

/** A simple per-server attempt cap. A shared store replaces this before launch. */

type Bucket = { count: number; resetAt: number }
const buckets = new Map<string, Bucket>()

export function allowAuthAttempt(key: string) {
  const now = Date.now()
  const current = buckets.get(key)
  if (!current || current.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + AUTH_ATTEMPT_WINDOW_MS })
    return true
  }
  if (current.count >= AUTH_ATTEMPT_LIMIT) return false
  current.count += 1
  return true
}
