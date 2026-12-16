import { unstable_rethrow } from "next/navigation"
import { connection } from "next/server"
import { getChatBootstrap, messagingConfigured } from "@/features/chat/queries"
import { LiveMessages } from "@/features/chat/components/live-messages"
import { glassPanel } from "@/components/shared/glass"

/** Fail visibly rather than treating fictional recipients as real accounts. */
export async function MessagingEntry({ fallback }: { fallback: React.ReactNode }) {
  if (!messagingConfigured()) return <><p className="mb-3 rounded-xl bg-hive-lime/10 p-3 text-sm text-hive-lime">Preview inbox · Live messaging is awaiting database and server-key setup.</p>{fallback}</>
  // The inbox timestamp and the session check both read the clock. Do that per request.
  await connection()
  let initial: Awaited<ReturnType<typeof getChatBootstrap>> | null = null
  try { initial = await getChatBootstrap() } catch (error) { unstable_rethrow(error) }
  if (!initial) {
    return <div role="alert" className={`${glassPanel} grid gap-3 p-6`}><h1 className="text-xl font-semibold">Messages are temporarily unavailable</h1><p className="text-sm text-white/70">Check your connection and reload. If this is the first launch, complete the messaging setup and SQL checks in docs/MESSAGING_SETUP.md.</p><a href="" className="text-hive-lime underline">Reload messages</a></div>
  }
  return <LiveMessages key={initial.viewer.id} initial={initial} now={new Date().toISOString()} />
}
