/** Launched campaigns produce one group; existing creator threads stay private.
 * UI preview only: real group creation and membership updates belong to the future server workflow.
 */
import { campaignSpotStatuses } from "@/features/campaigns/campaign-status"
import { formatKolkataTime } from "@/lib/format"
import type { BrandData, BrandInboxConversation, BrandInboxFilter, BrandInboxSort } from "@/features/brand/types"

export function buildBrandInbox(data: BrandData, campaignId?: string): BrandInboxConversation[] {
  const brand = { id: data.brand.user_id, name: data.brand.brand_name, role: "brand" as const }
  const campaigns = data.campaigns.filter((campaign) => !campaignId || campaign.id === campaignId)
  const groups = campaigns.filter((campaign) => !!campaign.funded_at).map((campaign): BrandInboxConversation => {
    const roster = new Set(data.memberships.filter((member) => member.campaignId === campaign.id && campaignSpotStatuses.some((status) => status === member.status)).map((member) => member.creatorId))
    const creators = data.creators.filter((creator) => roster.has(creator.id))
    const members = [brand, ...creators.map((creator) => ({ id: creator.id, name: creator.display_name, photo: creator.photo, role: "creator" as const }))]
    const fixture = data.groupConversations.find((group) => group.campaignId === campaign.id)
    const messages = (fixture?.messages ?? []).map((message) => {
      const sender = message.from === "brand" ? brand : members.find((member) => member.id === message.creatorId)
      return { ...message, when: formatKolkataTime(message.at), sender: sender ? { name: sender.name, photo: "photo" in sender ? sender.photo : undefined } : { name: "Creator" } }
    })
    return { id: `group-${campaign.id}`, kind: "group", title: campaign.title, campaignId: campaign.id, campaignTitle: campaign.title, members, onlineCount: fixture ? Math.min(fixture.onlineCount, members.length) : null, unread: fixture?.unread ?? 0, updatedAt: fixture?.messages.at(-1)?.at ?? campaign.funded_at ?? campaign.created_at, preview: messages.at(-1)?.body ?? "Your campaign group is ready.", hasAttachments: messages.some((message) => !!message.attachment), messages }
  })
  const privateThreads = data.conversations.flatMap((thread): BrandInboxConversation[] => {
    const campaign = campaigns.find((item) => item.id === thread.campaignId)
    const creator = data.creators.find((item) => item.id === thread.creatorId)
    if (!campaign || !creator) return []
    return [{ id: thread.id, kind: "private", title: creator.display_name, photo: creator.photo, creatorId: creator.id, campaignId: campaign.id, campaignTitle: campaign.title, members: [brand, { id: creator.id, name: creator.display_name, photo: creator.photo, role: "creator" }], onlineCount: null, unread: thread.unread, updatedAt: thread.messages.at(-1)?.at ?? campaign.created_at, preview: thread.messages.at(-1)?.body ?? "Start a private conversation", hasAttachments: false, messages: thread.messages.map((message) => ({ ...message, when: formatKolkataTime(message.at), sender: message.from === "brand" ? { name: brand.name } : { name: creator.display_name, photo: creator.photo } })) }]
  })
  return [...groups, ...privateThreads]
}

export function filterBrandInbox(items: BrandInboxConversation[], query: string, filter: BrandInboxFilter, sort: BrandInboxSort, starred: string[], read: string[]) {
  const search = query.trim().toLocaleLowerCase()
  return items.filter((item) => {
    if (filter === "archived" ? !item.archived : item.archived) return false
    if (filter === "groups" && item.kind !== "group") return false
    if (filter === "private" && item.kind !== "private") return false
    if (filter === "unread" && (!item.unread || read.includes(item.id))) return false
    if (filter === "starred" && !starred.includes(item.id)) return false
    return !search || [item.title, item.campaignTitle, item.preview, ...item.members.map((member) => member.name)].some((value) => value.toLocaleLowerCase().includes(search))
  }).sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || (sort === "oldest" ? Date.parse(a.updatedAt) - Date.parse(b.updatedAt) : Date.parse(b.updatedAt) - Date.parse(a.updatedAt)))
}
