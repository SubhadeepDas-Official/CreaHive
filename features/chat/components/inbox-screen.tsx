"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { ArrowLeft, ChevronDown, Plus, Search, SlidersHorizontal, UsersRound } from "lucide-react"
import { ChatAvatar } from "@/components/shared/chat-avatar"
import { ChatThread } from "@/components/shared/chat-thread"
import { ConversationMenu } from "@/features/chat/components/conversation-menu"
import { inboxPreferencePatch, presentInboxConversation } from "@/features/chat/inbox-preferences"
import { useChatConnection } from "@/features/chat/use-connection"
import { Dialog } from "@/components/shared/dialog"
import { useDemoToast } from "@/components/shared/demo-toast"
import { InboxConversationRow } from "@/features/brand/components/inbox-conversation-row"
import { filterBrandInbox } from "@/features/brand/inbox"
import { campaignStatusLabels } from "@/features/campaigns/campaign-status"
import { formatKolkataDate } from "@/lib/format"
import { formatPaise } from "@/lib/money"
import { messageSchema } from "@/lib/ui-schemas"
import type { BrandData, BrandInboxConversation, BrandInboxFilter, BrandInboxSort } from "@/features/brand/types"

import type { ChatPerson, InboxRuntime, InboxPreferences, ChatInboxAction } from "@/features/chat/types"

/** One presentation for live brand/creator chat and isolated brand mock previews. */
export function InboxScreen({ initial, people: directory, viewer, now, campaignHref, brandData, runtime }: {
  initial: BrandInboxConversation[]; people: ChatPerson[]; viewer: ChatPerson; now: string;
  homeHref: string; campaignHref: (id: string) => string; brandData?: BrandData; runtime?: InboxRuntime
}) {
  const [draftThreads, setDraftThreads] = useState<BrandInboxConversation[]>([])
  const [preferences, setPreferences] = useState<Record<string, InboxPreferences>>({})
  const [muted, setMuted] = useState<string[]>([])
  const connected = useChatConnection(runtime?.connected)
  const items = (runtime ? initial : [...initial, ...draftThreads]).map(item => presentInboxConversation(item, runtime ? {} : preferences[item.id] ?? {})).filter(item => !item.deleted)
  const [selected, setSelected] = useState<string | null>("")
  const [mobileThread, setMobileThread] = useState(false)
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<BrandInboxFilter>("all")
  const [sort, setSort] = useState<BrandInboxSort>("newest")
  const [starred, setStarred] = useState<string[]>([])
  const [read, setRead] = useState<string[]>([])
  const [dialog, setDialog] = useState<"new" | "members" | "connection" | "campaign" | null>(null)
  const [infoTarget, setInfoTarget] = useState<BrandInboxConversation | null>(null)
  const [confirmation, setConfirmation] = useState<{ item: BrandInboxConversation; action: "clear" | "delete" } | null>(null)
  const [applying, setApplying] = useState(false)
  const [peopleQuery, setPeopleQuery] = useState("")
  const [threadSearch, setThreadSearch] = useState(false)
  const [messageQuery, setMessageQuery] = useState("")
  const panel = useRef<HTMLElement>(null)
  const toast = useDemoToast()
  const activeStars = runtime?.starred ?? starred
  const historyMatches = runtime?.inboxMatches?.query === query.trim() && query.trim() ? runtime.inboxMatches.previews : null
  const localMatches = filterBrandInbox(items, query, "all", sort, activeStars, [])
  const searchedItems = historyMatches ? items.filter(item => item.id in historyMatches || localMatches.some(local => local.id === item.id)).map(item => item.id in historyMatches ? { ...item, preview: historyMatches[item.id] } : item) : items
  const visible = filterBrandInbox(searchedItems, historyMatches ? "" : query, filter, sort, activeStars, runtime ? [] : read)
  const searchInbox = runtime?.searchInbox
  useEffect(() => {
    if (!searchInbox) return
    const timer = window.setTimeout(() => searchInbox(query), 150)
    return () => window.clearTimeout(timer)
  }, [query, searchInbox])
  const current = selected === null ? undefined : items.find((item) => item.id === selected) ?? items.find((item) => !item.archived && !item.deleted && item.kind === "group") ?? items.find(item => !item.archived && !item.deleted)
  const details = infoTarget ?? current
  const activeMuted = runtime?.muted ?? muted
  const membership = current?.kind === "private" && brandData?.memberships.find((item) => item.campaignId === current.campaignId && item.creatorId === current.creatorId)
  const canReply = !current?.blocked && (!membership || !["paid", "declined", "withdrawn", "expired"].includes(membership.status))
  const people = directory.filter(creator => `${creator.name} ${creator.city ?? ""}`.toLowerCase().includes(peopleQuery.toLowerCase()))
  const open = runtime?.open
  useEffect(() => { if (current?.id) open?.(current.id) }, [current?.id, open])
  const search = runtime?.search
  useEffect(() => {
    if (!current?.id || !search) return
    const timer = window.setTimeout(() => search(current.id, messageQuery), 150)
    return () => window.clearTimeout(timer)
  }, [current?.id, messageQuery, search])
  const threadProps = current && runtime?.threadProps(current.id)
  const reportRead = threadProps?.onRead

  function openThread(item: BrandInboxConversation) {
    if (item.manualUnread) void applyAction(item, "mark_read")
    setInfoTarget(null); setSelected(item.id); setMobileThread(true); setRead((previous) => previous.includes(item.id) ? previous : [...previous, item.id]); setMessageQuery(historyMatches && item.id in historyMatches ? query : ""); setThreadSearch(!!historyMatches && item.id in historyMatches)
  }
  async function applyAction(item: BrandInboxConversation, action: ChatInboxAction) {
    if (runtime?.inboxAction) {
      const problem = await runtime.inboxAction(item.id, action)
      if (problem) { toast(problem); return false }
    } else {
      const patch = inboxPreferencePatch(item, action)
      setPreferences(previous => ({ ...previous, [item.id]: { ...previous[item.id], ...patch } }))
      if (action === "mark_unread") setRead(previous => previous.filter(id => id !== item.id))
    }
    if (["mark_unread", "archive", "delete"].includes(action) && current?.id === item.id) { setSelected(null); setMobileThread(false) }
    return true
  }
  function requestAction(item: BrandInboxConversation, action: ChatInboxAction) {
    if (action === "clear" || action === "delete") { setConfirmation({ item, action }); return }
    void applyAction(item, action)
  }
  function toggleMute(item: BrandInboxConversation) {
    if (runtime) runtime.preference(item.id, activeStars.includes(item.id), !activeMuted.includes(item.id))
    else setMuted(previous => previous.includes(item.id) ? previous.filter(id => id !== item.id) : [...previous, item.id])
  }
  function info(item: BrandInboxConversation) { setInfoTarget(item); setDialog("members") }
  function menu(item: BrandInboxConversation, header = false) {
    return <ConversationMenu item={item} muted={activeMuted.includes(item.id)} header={header} onAction={action => requestAction(item, action)} onMute={() => toggleMute(item)} onInfo={() => info(item)} onClose={header ? () => { setSelected(null); setMobileThread(false) } : undefined} />
  }
  function toggleStar(id: string) { if (runtime) { runtime.preference(id, !activeStars.includes(id), runtime.muted.includes(id)); return } setStarred((previous) => previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id]) }
  function demo(feature: string) { toast(`${feature} is available in the live inbox.`) }
  async function startPrivate(creatorId: string) {
    const existing = items.find((item) => item.kind === "private" && item.creatorId === creatorId)
    if (existing) { openThread(existing); setDialog(null); return }
    if (runtime) { const id = await runtime.startPrivate(creatorId); if (id) { setSelected(id); setMobileThread(true); setDialog(null) } return }
    const creator = directory.find((item) => item.id === creatorId)
    if (!creator) return
    const thread: BrandInboxConversation = { id: `private-${creator.id}`, kind: "private", title: creator.name, photo: creator.photo, creatorId, campaignId: null, campaignTitle: "Private conversation", onlineCount: null, members: [{ id: viewer.id, name: viewer.name, role: "brand" }, { id: creator.id, name: creator.name, photo: creator.photo, role: "creator" }], unread: 0, updatedAt: now, preview: "Start a private conversation", hasAttachments: false, messages: [] }
    setDraftThreads((previous) => [...previous, thread]); openThread(thread); setDialog(null)
  }
  return <>
    <div className="messaging-workspace dashboard-overlay">
      <aside className={`inbox-panel ${mobileThread ? "max-md:hidden" : ""}`} aria-label="Conversation list">
        <header className="inbox-heading"><button type="button" className="chat-account-avatar" aria-label={`Your account: ${viewer.name}. ${connected ? "Messaging connected" : "Messaging disconnected"}`} title={connected ? "Connected" : "Disconnected"} onClick={() => setDialog("connection")}><ChatAvatar name={viewer.name} photo={viewer.photo} /><span className={`chat-connection-dot ${connected ? "is-connected" : "is-disconnected"}`} /></button><h1>Messages</h1><button hidden={runtime?.viewerRole === "creator"} type="button" className="chat-icon ml-auto" aria-label="New message" onClick={() => { setPeopleQuery(""); setDialog("new") }}><Plus size={20} /></button></header>
        <div className="inbox-controls"><label className="chat-search"><Search size={17} /><input aria-label="Search messages" placeholder="Search messages" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
          <div className="inbox-filters"><label><UsersRound size={16} /><select aria-label="Filter conversations" value={filter} onChange={(event) => setFilter(event.target.value as BrandInboxFilter)}><option value="all">All {items.length}</option><option value="groups">Groups</option><option value="private">Private</option><option value="unread">Unread</option><option value="starred">Starred</option><option value="archived">Archived</option></select><ChevronDown size={13} /></label><label><SlidersHorizontal size={15} /><select aria-label="Sort conversations" value={sort} onChange={(event) => setSort(event.target.value as BrandInboxSort)}><option value="newest">Newest</option><option value="oldest">Oldest</option></select><ChevronDown size={13} /></label></div>
        </div>
        <ul className="inbox-conversations">{visible.map((item) => <InboxConversationRow key={item.id} item={item} now={now} selected={current?.id === item.id} starred={activeStars.includes(item.id)} unread={item.unread > 0 && (!read.includes(item.id) || !!runtime)} onSelect={() => openThread(item)} onStar={() => toggleStar(item.id)} menu={menu(item)} />)}{!visible.length && <li className="chat-empty"><strong>{query.trim() && runtime?.searchInbox && runtime.inboxMatches?.query !== query.trim() ? "Searching message history…" : items.length ? "No matching conversations" : "No conversations yet"}</strong><p>{items.length ? "Try another search or filter." : "Launched campaigns bring your brand and accepted creators together in a group."}</p></li>}</ul>
      </aside>
      <section ref={panel} className={`conversation-panel ${!mobileThread ? "max-md:hidden" : ""}`} aria-label="Current conversation">
        {current ? <>
          <header className="conversation-heading"><button type="button" className="chat-icon md:hidden" aria-label="Back to messages" onClick={() => setMobileThread(false)}><ArrowLeft size={20} /></button><ChatAvatar name={current.title} group={current.kind === "group"} photo={current.photo} /><button type="button" className="conversation-title" onClick={() => info(current)}><strong>{current.title}</strong><span>{current.kind === "group" ? <>{current.members.length} members <span className="chat-online">{current.onlineCount === null && runtime ? "Checking presence…" : `${current.onlineCount ?? 0} online`}</span></> : runtime ? current.peerOnline === undefined ? "Checking presence…" : current.peerOnline ? "Online" : "Offline" : "Private conversation"}</span></button>
            <button type="button" className="chat-member-stack hidden xl:flex" onClick={() => info(current)} aria-label="View members">{current.members.slice(1, 4).map((member) => <ChatAvatar key={member.id} name={member.name} photo={member.photo} small />)}{current.members.length > 4 && <span>+{current.members.length - 4}</span>}</button>
            <button type="button" className="chat-icon hidden lg:flex" aria-label="Add members" onClick={() => info(current)}><Plus size={20} /></button>
            <div className="chat-header-tools"><button type="button" className="chat-icon" aria-label="Search this conversation" onClick={() => { setThreadSearch(!threadSearch); setMessageQuery("") }}><Search size={20} /></button>{menu(current, true)}</div>
          </header>
          {threadSearch && <label className="chat-search mx-4 mt-3"><Search size={16} /><input autoFocus aria-label="Search in current conversation" placeholder="Search this conversation" value={messageQuery} onChange={(event) => setMessageQuery(event.target.value)} /></label>}
          {current.blocked && <div className="px-4 pt-3 text-sm opacity-75">You blocked this contact. <button type="button" className="underline" onClick={() => void applyAction(current, "unblock")}>Unblock</button></div>}
          <ChatThread key={current.id} variant="inbox" viewer={runtime?.viewerRole ?? "brand"} messages={current.messages} query={messageQuery} canReply={canReply} replyNotice={current.blocked ? "Unblock this contact to send messages." : undefined} onSend={(body) => { const parsed = messageSchema.safeParse({ body }); return parsed.success ? "Send this from your account inbox." : parsed.error.issues[0]?.message ?? "Write a message." }} onFeature={demo} {...threadProps} onRead={seq => { if (panel.current?.getClientRects().length) reportRead?.(seq) }} />
        </> : <div className="chat-empty m-auto"><UsersRound size={40} className="mx-auto mb-3" /><h2>Your conversations start here</h2><p>Launch a campaign to create its group, or start a private message.</p>{runtime?.viewerRole !== "creator" && <button type="button" className="mt-4 underline" onClick={() => setDialog("new")}>New message</button>}</div>}
      </section>
    </div>
    <Dialog open={dialog !== null} title={dialog === "new" ? "New private message" : dialog === "members" ? details?.kind === "group" ? "Group info" : "Contact info" : dialog === "campaign" ? "Campaign details" : "Connection"} onClose={() => setDialog(null)}>
      {dialog === "new" && <><label className="chat-search mb-3"><Search size={18} /><input aria-label="Find a creator" placeholder="Search creators by name or city" value={peopleQuery} onChange={(event) => setPeopleQuery(event.target.value)} /></label><ul className="grid max-h-96 gap-2 overflow-y-auto">{people.map((creator) => <li key={creator.id} className="flex items-center gap-3 rounded-xl border-[2.5px] border-black bg-white p-3 shadow-[3px_3px_0_#111]"><ChatAvatar name={creator.name} photo={creator.photo} /><span className="min-w-0 flex-1"><strong className="block truncate">{creator.name}</strong><small className="block truncate opacity-60">{creator.city}</small></span><button type="button" className="shrink-0 rounded-xl border-[2.5px] border-black bg-[#7fd4ff] px-3 py-2 text-sm font-extrabold text-zinc-950 shadow-[2px_2px_0_#111]" onClick={() => startPrivate(creator.id)}>Send message</button></li>)}{!people.length && <li className="p-4 text-center opacity-60">No creators match your search.</li>}</ul></>}
      {dialog === "members" && <><p className="mb-3 text-sm opacity-60">{details?.kind === "group" ? "Campaign members are added automatically when creators are accepted." : "A private conversation between these members."}</p><ul className="grid gap-3">{details?.members.map((member) => <li key={member.id} className="flex items-center gap-3"><ChatAvatar name={member.name} photo={member.photo} /><span className="flex-1">{member.name}<small className="block opacity-60">{member.role === "brand" ? "Brand" : "Creator"}</small></span>{member.role === "creator" && runtime?.viewerRole !== "creator" && <button type="button" className="text-sm text-hive-lime" onClick={() => startPrivate(member.id)}>Message privately</button>}</li>)}</ul>{details?.campaignId && (runtime?.viewCampaign ? <button type="button" className="mt-4 underline" onClick={() => { runtime.viewCampaign?.(details.id); setDialog("campaign") }}>View campaign</button> : <Link className="mt-4 inline-block underline" href={campaignHref(details.campaignId)}>View campaign</Link>)}</>}
      {dialog === "campaign" && (runtime?.campaignLoading ? <p role="status">Loading campaign…</p> : runtime?.campaignDetails ? <div className="grid gap-3"><h3 className="font-semibold">{runtime.campaignDetails.title}</h3><p className="text-sm opacity-70">{campaignStatusLabels[runtime.campaignDetails.status]} · {formatPaise(runtime.campaignDetails.pay_per_creator_paise)} per creator</p><h4 className="font-semibold">Brief</h4><p className="whitespace-pre-wrap text-sm">{runtime.campaignDetails.brief}</p><h4 className="font-semibold">Deliverables</h4><p className="whitespace-pre-wrap text-sm">{runtime.campaignDetails.deliverables}</p><p className="text-sm opacity-70">Apply by {formatKolkataDate(runtime.campaignDetails.apply_deadline)} IST</p></div> : <p role="alert">Campaign details could not be loaded. Please close this window and try again.</p>)}
      {dialog === "connection" && <div className="grid gap-3"><p>{connected ? "Ready to send and receive messages." : "Messages will reconnect when your connection is available."}</p>{runtime?.error && <p className="text-sm opacity-70">{runtime.error}</p>}{runtime && <button type="button" className="underline" onClick={runtime.refresh}>Retry connection</button>}</div>}

    </Dialog>
    <Dialog open={!!confirmation} title={confirmation?.action === "delete" ? "Delete chat?" : "Clear chat?"} onClose={() => { if (!applying) setConfirmation(null) }}>
      <p>{confirmation?.action === "delete" ? `Remove “${confirmation.item.title}” and its existing messages from your inbox? A new message can bring this chat back.` : `Clear the existing messages in “${confirmation?.item.title ?? "this chat"}” from your view?`}</p><p className="mt-3 text-sm opacity-65">The other participants keep their messages. Campaign membership and files retained by the platform stay unchanged.</p>
      <div className="mt-5 flex justify-end gap-3"><button type="button" disabled={applying} className="rounded-full border border-current/25 px-5 py-3" onClick={() => setConfirmation(null)}>Cancel</button><button type="button" disabled={applying} className="rounded-full bg-hive-lime px-5 py-3 font-semibold text-zinc-950" onClick={async () => { if (!confirmation || applying) return; setApplying(true); try { if (await applyAction(confirmation.item, confirmation.action)) setConfirmation(null) } finally { setApplying(false) } }}>{applying ? "Updating…" : confirmation?.action === "delete" ? "Delete chat" : "Clear chat"}</button></div>
    </Dialog>
  </>
}
