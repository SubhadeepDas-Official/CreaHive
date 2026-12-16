/** Every public URL lives here so links are not typed by hand in components. */

function campaignViewQuery(view?: string) {
  return view ? `?view=${encodeURIComponent(view)}` : ""
}

export const routes = {
  chatAudio: (id: string) => `/api/chat/audio/${encodeURIComponent(id)}`,
  chatDraft: "/api/chat/send-draft",
  chatOperation: (operation: string) => `/api/chat/${encodeURIComponent(operation)}`,
  home: "/",
  /** Sends a finished creator or brand on to their home. */
  signedIn: "/home",
  creator: "/creator",
  creatorExplore: "/creator/explore",
  creatorCampaign: (id: string) => `/creator/explore/campaigns/${id}`,
  creatorCampaigns: "/creator/campaigns",
  creatorCampaignView: (view: string) =>
    `/creator/campaigns?tab=${encodeURIComponent(view)}`,
  creatorWorkspace: (id: string) => `/creator/campaigns/${id}`,
  creatorMessages: "/creator/messages",
  creatorEarnings: "/creator/earnings",
  creatorNotifications: "/creator/notifications",
  creatorSettings: "/creator/settings",
  creatorProfile: "/creator/profile",
  brand: "/brand",
  brandCampaigns: "/brand/campaigns",
  brandCampaignView: (view: string) => `/brand/campaigns?tab=${encodeURIComponent(view)}`,
  brandCampaignNew: "/brand/campaigns/new",
  brandCampaignFromList: (id: string) => `/brand/campaigns/new?list=${encodeURIComponent(id)}`,
  brandCampaign: (id: string, view?: string) => `/brand/campaigns/${id}${campaignViewQuery(view)}`,
  brandCampaignEdit: (id: string, view?: string) => `/brand/campaigns/${id}/edit${campaignViewQuery(view)}`,
  brandExplore: "/brand/explore",
  brandExploreView: (tab: "all" | "shortlist", listId?: string) =>
    `/brand/explore?tab=${tab}${listId ? `&list=${encodeURIComponent(listId)}` : ""}`,
  brandMessages: "/brand/messages",
  brandPayments: "/brand/payments",
  brandAnalytics: "/brand/analytics",
  brandNotifications: "/brand/notifications",
  brandSettings: "/brand/settings",
  brandAccountProfile: "/brand/profile",
  brandPreview: "/preview/brand",
  brandProfile: (id: string) => `/brands/${id}`,
  onboarding: "/onboarding",
  forBrands: "/#for-brands",
  forCreators: "/#for-creators",
  howItWorks: "/#how-it-works",
  getStarted: "/get-started",
  faq: "/#faq",
  gallery: "/#gallery",
  findCreators: "/#for-brands",
  joinCreator: "/#for-creators",
} as const
