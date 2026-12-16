"use client"
/** Mock-only wrapper; the live inbox uses the same shared presentation. */
import { InboxScreen } from "@/features/chat/components/inbox-screen"
import { useBrandUI } from "@/features/brand/components/brand-ui-provider"
import { buildBrandInbox } from "@/features/brand/inbox"
import { routes } from "@/config/routes"
import type { BrandData } from "@/features/brand/types"

export function BrandMessagesScreen({ data, campaignId }: { data: BrandData; campaignId?: string }) {
  const { href } = useBrandUI()
  return <InboxScreen initial={buildBrandInbox(data, campaignId)} people={data.creators.map(creator => ({ id: creator.id, name: creator.display_name, photo: creator.photo, role: "creator", city: creator.city }))} viewer={{ id: data.brand.user_id, name: data.brand.brand_name, role: "brand" }} now={data.now} homeHref={href(routes.brand)} campaignHref={id => href(routes.brandCampaign(id))} brandData={data} />
}
