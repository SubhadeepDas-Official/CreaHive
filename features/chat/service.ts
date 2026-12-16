import "server-only"
import { ChatUserError } from "@/features/chat/errors"
import { randomUUID } from "node:crypto"
import { z } from "zod"
import { campaignStatuses } from "@/features/campaigns/campaign-status"
import { createAdminSupabase } from "@/server/admin-client"
import { requireChatMember, requireChatRequestBudget, type ChatContext } from "@/server/chat-auth"
import { CHAT_BUCKET, CHAT_FILE_MAX, CHAT_MIME, CHAT_PAGE_SIZE } from "@/features/chat/constants"
import { attachmentKind, canonicalFileName, stripImageMetadata, validFileBytes } from "@/features/chat/files"
import { messagePolicyError } from "@/features/chat/contact-filter"
import type { ChatBootstrap, ChatInboxAction, ChatPerson, LiveMessage, MessageFile } from "@/features/chat/types"
import { fileInput, type inlineDraftInput, type sendInput } from "@/features/chat/schemas"

const membershipRow = z.object({ conversation_id: z.uuid(), user_id: z.uuid(), last_read_seq: z.number() })
const conversationRow = z.object({ id: z.uuid(), kind: z.enum(["group","private"]), title: z.string(), campaign_id: z.uuid().nullable(), updated_at: z.string() })
const messageRow = z.object({ id: z.uuid(), conversation_id: z.uuid(), sender_id: z.uuid(), body: z.string(), seq: z.number(), created_at: z.string() })
const uploadRow = z.object({ id: z.uuid(), conversation_id: z.uuid(), uploader_id: z.uuid(), message_id: z.uuid().nullable(), path: z.string(), name: z.string(), mime: z.string(), kind: z.enum(["document","image","audio"]), bytes: z.number(), status: z.string() })
const preferenceRow = z.object({ conversation_id: z.uuid(), starred: z.boolean(), muted: z.boolean(), pinned: z.boolean().optional(), archived: z.boolean().optional(), blocked: z.boolean().optional(), manually_unread: z.boolean().optional(), cleared_through_seq: z.number().optional(), deleted: z.boolean().optional() })
const basePreferenceColumns = "conversation_id,starred,muted"
const inboxPreferenceColumns = `${basePreferenceColumns},pinned,archived,blocked,manually_unread,cleared_through_seq,deleted`
async function inboxPreferences(context: ChatContext, ids: string[]) {
  if (!ids.length) return { data: [], error: null, ready: true }
  const result = await context.db.from("chat_preferences").select(inboxPreferenceColumns).eq("user_id", context.userId).in("conversation_id", ids)
  if (result.error && ["42703", "PGRST204"].includes(result.error.code)) {
    const legacy = await context.db.from("chat_preferences").select(basePreferenceColumns).eq("user_id", context.userId).in("conversation_id", ids)
    return { ...legacy, ready: false }
  }
  return { ...result, ready: !result.error }
}
const reactionRow = z.object({ message_id: z.uuid(), user_id: z.uuid(), emoji: z.string() })
const chatCampaignRow = z.object({ title: z.string(), brief: z.string(), deliverables: z.string(), status: z.enum(campaignStatuses), pay_per_creator_paise: z.number().int(), apply_deadline: z.string() })
const messageColumns = "id,conversation_id,sender_id,body,seq,created_at"
const uploadColumns = "id,conversation_id,uploader_id,message_id,path,name,mime,kind,bytes,status"

// The caller is authenticated; admin reads are narrowed to verified member IDs only.
async function peopleFor(ids: string[]): Promise<ChatPerson[]> {
  if (!ids.length) return []
  const admin = createAdminSupabase()
  const [creators, brands] = await Promise.all([
    admin.from("creator_profiles").select("user_id,display_name,photo_url").in("user_id", ids),
    admin.from("brand_profiles").select("user_id,brand_name,logo_url").in("user_id", ids),
  ])
  if (creators.error || brands.error) throw new ChatUserError("Unable to load members.")
  return [
    ...z.array(z.object({ user_id: z.uuid(), display_name: z.string(), photo_url: z.string() })).parse(creators.data).map(row => ({ id: row.user_id, name: row.display_name, photo: row.photo_url, role: "creator" as const })),
    ...z.array(z.object({ user_id: z.uuid(), brand_name: z.string(), logo_url: z.string().nullable() })).parse(brands.data).map(row => ({ id: row.user_id, name: row.brand_name, photo: row.logo_url ?? undefined, role: "brand" as const })),
  ]
}
export async function loadChatInbox(context: ChatContext): Promise<ChatBootstrap> {
  const { data, error } = await context.db.from("chat_conversations").select("id,kind,title,campaign_id,updated_at").order("updated_at", { ascending: false }).limit(100)
  if (error) throw new ChatUserError("Messaging database is not ready.")
  const threads = z.array(conversationRow).parse(data)
  const ids = threads.map(row => row.id)
  // Batch independent reads so opening the inbox does not wait on one request per section.
  const [membersResult, stats, prefs, directory] = await Promise.all([
    ids.length ? context.db.from("chat_members").select("conversation_id,user_id,last_read_seq").in("conversation_id", ids) : Promise.resolve({ data: [], error: null }),
    ids.length ? context.db.rpc("chat_inbox_stats") : Promise.resolve({ data: [], error: null }),
    inboxPreferences(context, ids),
    context.role === "brand" ? context.db.from("creator_profiles").select("user_id,display_name,photo_url,city").eq("onboarding_completed", true).limit(100) : Promise.resolve({ data: [], error: null }),
  ])
  if (membersResult.error || stats.error || prefs.error || directory.error) throw new ChatUserError("Unable to load the inbox. Please retry.")
  const memberships = z.array(membershipRow).parse(membersResult.data)
  const people = await peopleFor([...new Set([context.userId, ...memberships.map(row => row.user_id)])])
  const viewer = people.find(person => person.id === context.userId)
  if (!viewer) throw new ChatUserError("Complete onboarding to use messages.")
  const statsRows = z.array(z.object({ conversation_id: z.uuid(), unread: z.number(), preview: z.string(), latest_seq: z.number() })).parse(stats.data)
  const preferences = z.array(preferenceRow).parse(prefs.data)
  const contacts = z.array(z.object({ user_id: z.uuid(), display_name: z.string(), photo_url: z.string(), city: z.string() })).parse(directory.data).map(row => ({ id: row.user_id, name: row.display_name, photo: row.photo_url, city: row.city, role: "creator" as const }))
  return { viewer, controlsReady: prefs.ready, people: contacts, conversations: threads.map(thread => {
    const roster = memberships.filter(member => member.conversation_id === thread.id)
    const memberIds = new Set(roster.map(member => member.user_id))
    const members = people.filter(person => memberIds.has(person.id))
    const stat = statsRows.find(row => row.conversation_id === thread.id)
    const preference = preferences.find(row => row.conversation_id === thread.id)
    return { id: thread.id, kind: thread.kind, title: thread.kind === "private" ? members.find(member => member.id !== viewer.id)?.name ?? "Private conversation" : thread.title, campaignId: thread.campaign_id, members, unread: stat?.unread ?? 0, latestSeq: stat?.latest_seq ?? 0, preview: stat?.preview ?? "Start the conversation", lastReadSeq: roster.find(member => member.user_id === viewer.id)?.last_read_seq ?? 0, updatedAt: thread.updated_at, starred: preference?.starred ?? false, muted: preference?.muted ?? false, pinned: preference?.pinned ?? false, archived: preference?.archived ?? false, blocked: preference?.blocked ?? false, manualUnread: preference?.manually_unread ?? false, clearedThrough: preference?.cleared_through_seq ?? 0, deleted: !!preference?.deleted && (stat?.latest_seq ?? 0) <= (preference.cleared_through_seq ?? 0) }
  }) }
}
export async function loadThread(context: ChatContext, conversationId: string, before?: number, messageId?: string): Promise<LiveMessage[]> {
  let query = context.db.from("chat_messages").select(messageColumns).eq("conversation_id", conversationId).order("seq", { ascending: false }).limit(CHAT_PAGE_SIZE)
  if (before) query = query.lt("seq", before)
  if (messageId) query = query.eq("id", messageId)
  const [, , { data, error }] = await Promise.all([
    requireChatRequestBudget(context),
    requireChatMember(context, conversationId),
    query,
  ])
  if (error) throw new ChatUserError("Unable to load messages.")
  return hydrate(context, z.array(messageRow).parse(data).reverse(), { useRoster: !!messageId })
}
async function hydrate(context: ChatContext, rows: z.infer<typeof messageRow>[], options?: { useRoster: boolean }): Promise<LiveMessage[]> {
  if (!rows.length) return []
  // Rows were read through membership RLS. Only attachments of these rows are signed.
  const admin = createAdminSupabase()
  const ids = rows.map(row => row.id)
  const [files, reactions, authors] = await Promise.all([admin.from("chat_uploads").select(uploadColumns).in("message_id", ids).eq("status", "attached"), context.db.from("chat_reactions").select("message_id,user_id,emoji").in("message_id", ids).eq("active", true), options?.useRoster ? [] : peopleFor([...new Set(rows.map(row => row.sender_id))])])
  if (files.error || reactions.error) throw new ChatUserError("Unable to load message details.")
  const uploads = z.array(uploadRow).parse(files.data)
  const reactionRows = z.array(reactionRow).parse(reactions.data)
  const paths = uploads.filter(row => row.kind !== "audio").map(row => row.path)
  const signed = paths.length ? await admin.storage.from(CHAT_BUCKET).createSignedUrls(paths, 900) : { data: [], error: null }
  if (signed.error) throw new ChatUserError("Unable to open attachments.")
  return rows.map(row => ({ id: row.id, conversationId: row.conversation_id, senderId: row.sender_id, sender: authors.find(person => person.id === row.sender_id), body: row.body, seq: row.seq, at: row.created_at, hydrated: true,
    files: uploads.filter(file => file.message_id === row.id).map(file => ({ id: file.id, name: file.name, mime: file.mime, kind: file.kind, bytes: file.bytes, expiresAt: Date.now() + 900_000, url: signed.data?.find(item => item.path === file.path)?.signedUrl ?? undefined })),
    reactions: [...new Set(reactionRows.filter(item => item.message_id === row.id).map(item => item.emoji))].map(emoji => ({ emoji, userIds: reactionRows.filter(item => item.message_id === row.id && item.emoji === emoji).map(item => item.user_id) })),
  }))
}
export async function sendChatMessage(context: ChatContext, input: z.infer<typeof sendInput>) {
  const policy = messagePolicyError(input.body)
  if (policy) throw new ChatUserError(policy)
  // The verified actor is authorized and rate-limited inside chat_send, before any write.
  // Its confirmation below uses the user-scoped RLS client; no duplicate permission/budget roundtrip.
  const admin = createAdminSupabase()
  const { error } = await admin.rpc("chat_send", { actor: context.userId, thread: input.conversationId, client_id: input.id, content: input.body, uploads: input.uploadIds })
  if (error) throw new ChatUserError(error.message === "chat_blocked" ? "This contact is blocked. Messages cannot be sent." : error.message === "chat_rate_limited" ? "You’re sending messages too quickly. Wait a minute and retry." : "Unable to send message. Please retry.")
  const { data, error: readError } = await context.db.from("chat_messages").select(messageColumns).eq("id", input.id).single()
  if (readError) throw new ChatUserError("Unable to confirm message.")
  const saved = messageRow.parse(data)
  // Acknowledge the committed row immediately. Profiles, reactions and signed URLs load separately.
  return { id: saved.id, conversationId: saved.conversation_id, senderId: saved.sender_id, body: saved.body, seq: saved.seq, at: saved.created_at, files: [], reactions: [], hydrated: false } satisfies LiveMessage
}
/** Server-received small files are validated before Storage sees a single byte. */
export async function sendInlineDraft(context: ChatContext, input: z.infer<typeof inlineDraftInput>) {
  const policy = messagePolicyError(input.body)
  if (policy) throw new ChatUserError(policy)
  const admin = createAdminSupabase()
  // Retrying a committed request must not create/upload new attachments or consume upload limits.
  const [, , existing] = await Promise.all([
    requireChatRequestBudget(context),
    requireChatMember(context, input.conversationId),
    context.db.from("chat_messages").select(messageColumns).eq("id", input.id).maybeSingle(),
  ])
  if (existing.error) throw new ChatUserError("Unable to check message. Please retry.")
  if (existing.data) {
    const saved = messageRow.parse(existing.data)
    if (saved.sender_id !== context.userId || saved.conversation_id !== input.conversationId || saved.body !== input.body) throw new ChatUserError("Message does not match the earlier request.")
    return { id: saved.id, conversationId: saved.conversation_id, senderId: saved.sender_id, body: saved.body, seq: saved.seq, at: saved.created_at, files: [], reactions: [], hydrated: false } satisfies LiveMessage
  }
  const files = await Promise.all(input.files.map(async file => {
    const metadata = fileInput.parse({ conversationId: input.conversationId, name: file.name, mime: file.type.split(";")[0], bytes: file.size })
    const name = canonicalFileName(metadata.name, metadata.mime)
    if (messagePolicyError(name)) throw new ChatUserError("Remove contact details from the filename.")
    const bytes = new Uint8Array(await file.arrayBuffer())
    if (!validFileBytes(bytes, metadata.mime)) throw new ChatUserError("File type does not match its content.")
    return { ...metadata, name, bytes: stripImageMetadata(bytes, metadata.mime) }
  }))
  const prepared: { id: string; path: string }[] = []
  let commitStarted = false
  try {
    for (const file of files) {
      const rate = await admin.rpc("chat_check_rate", { actor: context.userId, operation: "upload", maximum: 10, seconds: 600 })
      if (rate.error) throw new ChatUserError("Upload limit reached.")
      const id = randomUUID(), path = `${context.userId}/${id}`
      prepared.push({ id, path })
      // The server already validated the bytes. The ID stays private until both
      // operations succeed, so no message can reference an incomplete upload.
      const [metadata, storage] = await Promise.allSettled([
        admin.from("chat_uploads").insert({
          id, path, name: file.name, conversation_id: input.conversationId, uploader_id: context.userId,
          mime: file.mime, bytes: file.bytes.length, kind: attachmentKind(file.mime), status: "ready",
        }),
        admin.storage.from(CHAT_BUCKET).upload(path, file.bytes, { contentType: file.mime, upsert: false }),
      ])
      if (metadata.status !== "fulfilled" || metadata.value.error) throw new ChatUserError("Unable to prepare upload.")
      if (storage.status !== "fulfilled" || storage.value.error) throw new ChatUserError("Attachment upload failed. Please retry.")
    }
    commitStarted = true
    return await sendChatMessage(context, { id: input.id, conversationId: input.conversationId, body: input.body, uploadIds: prepared.map(file => file.id) })
  } catch (error) {
    for (const file of prepared) {
      const rejected = await admin.from("chat_uploads").update({ status: "rejected" }).eq("id", file.id).eq("status", "ready").is("message_id", null).select("id").maybeSingle()
      // Before commit, an upload may exist even when its metadata write failed.
      // After commit starts, delete only if the database confirms it is unattached.
      if (!commitStarted || rejected.data) await admin.storage.from(CHAT_BUCKET).remove([file.path])
    }
    throw error
  }
}
export async function beginChatUpload(context: ChatContext, input: z.infer<typeof fileInput>) {
  await requireChatMember(context, input.conversationId)
  const admin = createAdminSupabase()
  const rate = await admin.rpc("chat_check_rate", { actor: context.userId, operation: "upload", maximum: 10, seconds: 600 })
  if (rate.error) throw new ChatUserError("Upload limit reached.")
  const id = randomUUID(), path = `${context.userId}/${id}`
  const name = canonicalFileName(input.name, input.mime)
  if (messagePolicyError(name)) throw new ChatUserError("Remove contact details from the filename.")
  const { error } = await admin.from("chat_uploads").insert({ id, path, name, conversation_id: input.conversationId, uploader_id: context.userId, mime: input.mime, bytes: input.bytes, kind: attachmentKind(input.mime) })
  if (error) throw new ChatUserError("Unable to prepare upload.")
  const signed = await admin.storage.from(CHAT_BUCKET).createSignedUploadUrl(path, { upsert: false })
  if (signed.error) throw new ChatUserError("Unable to prepare upload.")
  return { id, path, token: signed.data.token }
}
export async function finishChatUpload(context: ChatContext, uploadId: string): Promise<MessageFile> {
  const admin = createAdminSupabase()
  const { data, error } = await admin.from("chat_uploads").select(uploadColumns).eq("id", uploadId).eq("uploader_id", context.userId).single()
  if (error) throw new ChatUserError("Unable to find upload.")
  const file = uploadRow.parse(data)
  await requireChatMember(context, file.conversation_id)
  if (file.status !== "pending" && file.status !== "ready") throw new ChatUserError("Upload is unavailable.")
  if (file.status === "pending") {
    // Claim validation so concurrent retries cannot reject/delete a file another send attached.
    const claim = await admin.from("chat_uploads").update({ status: "verifying" }).eq("id", file.id).eq("status", "pending").select("id").maybeSingle()
    if (claim.error || !claim.data) throw new ChatUserError("This file is still being prepared. Please retry in a moment.")
    try {
      const downloaded = await admin.storage.from(CHAT_BUCKET).download(file.path)
      if (downloaded.error || downloaded.data.size > CHAT_FILE_MAX || downloaded.data.size !== file.bytes) throw new ChatUserError("Upload is incomplete.")
      const bytes = new Uint8Array(await downloaded.data.arrayBuffer())
      if (!validFileBytes(bytes, file.mime)) throw new ChatUserError("File type does not match its content.")
      if (file.kind === "image") {
        const cleaned = stripImageMetadata(bytes, file.mime)
        const stored = await admin.storage.from(CHAT_BUCKET).upload(file.path, cleaned, { upsert: true, contentType: file.mime })
        if (stored.error) throw new ChatUserError("Unable to prepare image.")
      }
      const saved = await admin.from("chat_uploads").update({ status: "ready" }).eq("id", file.id).eq("status", "verifying").select("id").single()
      if (saved.error) throw new ChatUserError("Unable to finish upload.")
    } catch {
      const rejected = await admin.from("chat_uploads").update({ status: "rejected" }).eq("id", file.id).eq("status", "verifying").select("id").maybeSingle()
      if (rejected.data) await admin.storage.from(CHAT_BUCKET).remove([file.path])
      throw new ChatUserError("This file could not be validated. Choose another file.")
    }
  }
  return { id: file.id, name: file.name, mime: file.mime, kind: file.kind, bytes: file.bytes }
}
export async function chatWrite(context: ChatContext, operation: "read" | "reaction" | "preferences" | "private", input: Record<string, unknown>) {
  const admin = createAdminSupabase()
  if (operation === "read") {
    await requireChatMember(context, String(input.conversationId))
    const result = await admin.rpc("chat_mark_read", { actor: context.userId, thread: input.conversationId, seen_seq: input.seq })
    if (result.error) throw new ChatUserError("Unable to mark read.")
  } else if (operation === "reaction") {
    const result = await admin.rpc("chat_toggle_reaction", { actor: context.userId, message: input.messageId, reaction: input.emoji })
    if (result.error) throw new ChatUserError("Unable to react.")
  } else if (operation === "private") {
    if (context.role !== "brand") throw new ChatUserError("Only brands can start a new private conversation.")
    const result = await admin.rpc("chat_start_private", { actor: context.userId, creator: input.creatorId })
    if (result.error) throw new ChatUserError("Unable to open conversation.")
    const conversationId = z.uuid().parse(result.data)
    // Starting a new chat with the same person reuses its membership. Restore
    // only the initiating user's inbox entry and keep their cleared-history cutoff.
    const reopened = await admin.from("chat_preferences").update({ deleted: false })
      .eq("conversation_id", conversationId).eq("user_id", context.userId).eq("deleted", true)
    if (reopened.error && !["42703", "PGRST204"].includes(reopened.error.code)) {
      throw new ChatUserError("Unable to reopen conversation. Please try again.")
    }
    return conversationId
  } else {
    await requireChatMember(context, String(input.conversationId))
    const result = await admin.from("chat_preferences").upsert({ conversation_id: input.conversationId, user_id: context.userId, starred: input.starred, muted: input.muted }, { onConflict: "conversation_id,user_id" })
    if (result.error) throw new ChatUserError("Unable to update preferences.")
  }
  return null
}
/** Authenticate each playback and fetch with a fresh private Storage URL. */
export async function openChatAudio(context: ChatContext, uploadId: string, range: string | null, signal: AbortSignal) {
  const admin = createAdminSupabase()
  const { data, error } = await admin.from("chat_uploads").select(uploadColumns)
    .eq("id", uploadId).eq("status", "attached").eq("kind", "audio").single()
  if (error) throw new ChatUserError("Voice note is unavailable.")
  const file = uploadRow.parse(data)
  const mime = file.mime.split(";")[0]
  if (!file.message_id || !mime.startsWith("audio/") || !CHAT_MIME.some(type => type === mime)) {
    throw new ChatUserError("Voice note is unavailable.")
  }
  // Membership and the viewer's cleared-history cutoff are enforced by message RLS.
  const visible = await context.db.from("chat_messages").select("id")
    .eq("id", file.message_id).eq("conversation_id", file.conversation_id).maybeSingle()
  if (visible.error || !visible.data) throw new ChatUserError("Voice note is unavailable.")
  const signed = await admin.storage.from(CHAT_BUCKET).createSignedUrl(file.path, 60)
  if (signed.error) throw new ChatUserError("Voice note is unavailable.")
  const headers = range && /^bytes=\d*-\d*$/.test(range) ? { Range: range } : undefined
  const upstream = await fetch(signed.data.signedUrl, { headers, cache: "no-store", signal })
  if (![200, 206, 416].includes(upstream.status)) {
    await upstream.body?.cancel()
    throw new ChatUserError("Voice note is unavailable.")
  }
  return { upstream, mime }
}

export async function downloadChatFile(context: ChatContext, uploadId: string) {
  const admin = createAdminSupabase()
  const result = await admin.from("chat_uploads").select(uploadColumns).eq("id", uploadId).eq("status", "attached").single()
  if (result.error) throw new ChatUserError("Attachment is unavailable.")
  const file = uploadRow.parse(result.data)
  await requireChatMember(context, file.conversation_id)
  const signed = await admin.storage.from(CHAT_BUCKET).createSignedUrl(file.path, 120, { download: file.name })
  if (signed.error) throw new ChatUserError("Unable to download attachment.")
  return signed.data.signedUrl
}

export async function searchChatMessages(context: ChatContext, conversationId: string, query: string) {
  await requireChatMember(context, conversationId)
  const { data, error } = await context.db.rpc("chat_search", { thread: conversationId, term: query })
  if (error) throw new ChatUserError("Search is unavailable.")
  return hydrate(context, z.array(messageRow).parse(data).reverse())
}

export async function loadChatCampaign(context: ChatContext, conversationId: string) {
  await requireChatMember(context, conversationId)
  const thread = await context.db.from("chat_conversations").select("campaign_id").eq("id", conversationId).single()
  const id = z.object({ campaign_id: z.uuid() }).safeParse(thread.data)
  if (thread.error || !id.success) throw new ChatUserError("This conversation has no campaign.")
  const result = await context.db.from("campaigns").select("title,brief,deliverables,status,pay_per_creator_paise,apply_deadline").eq("id", id.data.campaign_id).single()
  if (result.error) throw new ChatUserError("Campaign details are unavailable.")
  return chatCampaignRow.parse(result.data)
}

export async function searchChatInbox(context: ChatContext, query: string) {
  const { data, error } = await context.db.rpc("chat_global_search", { term: query })
  if (error) throw new ChatUserError("Message search is unavailable.")
  return z.array(z.object({ conversation_id: z.uuid(), preview: z.string() })).parse(data)
}

export async function updateChatInbox(context: ChatContext, conversationId: string, action: ChatInboxAction) {
  await requireChatMember(context, conversationId)
  const result = await createAdminSupabase().rpc("chat_update_inbox", { actor: context.userId, thread: conversationId, command: action })
  if (result.error) throw new ChatUserError(["42883", "PGRST202"].includes(result.error.code) ? "These chat controls need the inbox migration applied first." : "Could not update this chat. Please try again.")
  return null
}
