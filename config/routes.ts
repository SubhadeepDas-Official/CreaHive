/** Every public URL lives here so links are not typed by hand in components. */

export const routes = {
  home: "/",
  /** Sends a finished creator or brand on to their home. */
  signedIn: "/home",
  creator: "/creator",
  creatorExplore: "/creator/explore",
  creatorCampaign: (id: string) => `/creator/explore/campaigns/${id}`,
  creatorCampaigns: "/creator/campaigns",
  creatorWorkspace: (id: string) => `/creator/campaigns/${id}`,
  creatorMessages: "/creator/messages",
  creatorEarnings: "/creator/earnings",
  creatorNotifications: "/creator/notifications",
  creatorSettings: "/creator/settings",
  creatorProfile: "/creator/profile",
  brand: "/brand",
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
