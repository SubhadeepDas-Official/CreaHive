/** Manual/server job: node --env-file=.env.local scripts/cleanup-chat-uploads.mjs */
import { createClient } from "@supabase/supabase-js"
const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!url || !key) throw new Error("Configure server messaging credentials first.")
const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
const stale = await db.from("chat_uploads").select("id,path").in("status", ["pending", "verifying", "ready", "rejected"]).lt("created_at", cutoff).limit(100)
if (stale.error) throw new Error("Could not read abandoned uploads.")
// Claim rows first. A concurrent send locks/attaches first or sees rejected and fails;
// the cleanup must never remove an object that became part of a message.
const candidates = stale.data ?? []
const claim = candidates.length ? await db.from("chat_uploads").update({ status: "rejected" }).in("id", candidates.map(file => file.id)).in("status", ["pending", "verifying", "ready", "rejected"]).lt("created_at", cutoff).select("id,path") : { data: [], error: null }
if (claim.error) throw new Error("Could not claim abandoned uploads.")
const files = claim.data ?? []
if (files.length) {
  const removed = await db.storage.from("chat-attachments").remove(files.map(file => file.path))
  if (removed.error) throw new Error("Could not remove abandoned objects; records were retained for retry.")
  const result = await db.from("chat_uploads").delete().in("id", files.map(file => file.id)).eq("status", "rejected")
  if (result.error) throw new Error("Could not remove abandoned upload records.")
}
process.stdout.write(`Cleaned ${files.length} abandoned uploads.\n`)
