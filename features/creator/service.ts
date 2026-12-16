import "server-only"

import { createAdminSupabase } from "@/server/admin-client"
import { encryptField } from "@/server/field-crypto"

/** Stores payout details with the service role because the table has no client grants. */
export async function savePayoutDetails(userId: string, method: "upi" | "bank", secret: string, last4: string) {
  const payload = encryptField(secret)
  if (!payload) return "Payout saving is not configured yet."
  // Authorization happened in the action. The table is unreachable through RLS on purpose.
  const { error } = await createAdminSupabase().from("creator_payout_details").upsert({
    user_id: userId,
    method,
    payload_encrypted: payload,
    last4,
  })
  return error ? "Those payout details could not be saved." : null
}

export async function payoutLast4(userId: string) {
  try {
    const { data } = await createAdminSupabase().from("creator_payout_details").select("method, last4").eq("user_id", userId).maybeSingle()
    if (!data || typeof data.last4 !== "string") return null
    return { method: data.method === "bank" ? "bank" as const : "upi" as const, last4: data.last4 }
  } catch {
    return null
  }
}
