/** Landing-page words. Change copy here so the hero stays easy to edit. */

export const landingCopy = {
  brand: "CreaHive",
  getStarted: "Get Started",
  heroTitle: "CreaHive",
  heroLine: "Where Brands & Creators",
  heroCreate: "Create",
  heroTogether: "Together",
  heroBody:
    "A UGC collaboration platform that connects brands with shot-ready creators, campaigns, and content that converts.",
  findCreators: "Find Creators",
  joinAsCreator: "Join as Creator",
  creatorCard: {
    title: "UGC Creator",
    handle: "@tashacreates",
    stat: "120K Followers",
    imageAlt: "Portrait of Tasha, a UGC creator",
  },
  brandCard: {
    title: "Brand Campaign",
    name: "Nike",
    meta: "UGC Video · 7 Creators",
  },
  campaign: {
    eyebrow: "New Campaign",
    title: "Product UGC Series",
    tagUgc: "UGC",
    tagPaid: "Paid",
    deadline: "Apply by 12 Oct",
  },
  creatorPill: {
    role: "Creator",
    handle: "@theugcjournal",
    imageAlt: "Portrait of a UGC creator",
  },
  brandPill: {
    role: "Brand",
    handle: "@minimalcare",
  },
} as const

/** Cards in "The Problem We Solve", in the same order as the design. */
export const problemCards = [
  {
    id: "title",
    title: "The\nProblem\nWe Solve",
    wash: "green",
  },
  {
    id: "find-creators",
    eyebrow: "For Brands",
    text: "Finding the right UGC creators is time-consuming.",
    icon: "/marketing/problem/search.png",
    iconAlt: "Illustrated profile card under a magnifying glass",
    glass: true,
  },
  {
    id: "verify",
    text: "It's hard to verify creator quality and authenticity.",
    icon: "/marketing/problem/check.png",
    iconAlt: "Purple verified badge",
  },
  {
    id: "manage",
    text: "Managing multiple creators and deliverables is chaotic.",
    icon: "/marketing/problem/tasks.png",
    iconAlt: "Stacked task cards with check marks",
    glass: true,
  },
  {
    id: "deals",
    text: "Creators struggle to find consistent and relevant brand deals.",
    icon: "/marketing/problem/megaphone.png",
    iconAlt: "Illustrated megaphone",
  },
  {
    id: "pricing",
    text: "Pricing, negotiation, and payment processes are often unclear.",
    icon: "/marketing/problem/payment.png",
    iconAlt: "Illustrated card and rupee coin",
    wash: "purple",
  },
  {
    id: "discover",
    eyebrow: "For Creators",
    text: "It's difficult to get discovered by the right brands.",
    icon: "/marketing/problem/binoculars.png",
    iconAlt: "Illustrated binoculars",
    glass: true,
  },
  {
    id: "recurring",
    text: "Limited access to long-term or recurring collaborations.",
    icon: "/marketing/problem/calendar.png",
    iconAlt: "Illustrated calendar with a refresh mark",
    wash: "neon",
  },
] as const

/** "Two Ways to Collaborate" copy, in the same order as the design. */
export const collaborateCopy = {
  titleLead: "Two Ways to",
  titleMark: "Collaborate",
  subtitle:
    "Whether you're a brand looking for UGC or a creator looking for paid opportunities, CreaHive makes it simple.",
  brands: {
    eyebrow: "For Brands",
    title: ["Run UGC", "Campaigns", "That Work"],
    body: "Find the right creators, start collaborations, and get high-quality UGC for your brand.",
  },
  creators: {
    eyebrow: "For Creators",
    title: ["Turn Your", "Content Skills", "into Income"],
    body: "Find brand opportunities that match your style, create content, and get paid.",
  },
} as const

export const brandSteps = [
  {
    step: "01",
    title: "Discover",
    body: "Explore a curated pool of verified UGC creators that fit your niche, audience and budget.",
    tone: "peach",
    tape: "orange",
    tilt: "-3deg",
    icon: "search",
  },
  {
    step: "02",
    title: "Select",
    body: "Shortlist and choose the right creators based on data, past work and pricing.",
    tone: "blue",
    tape: "blue",
    tilt: "2deg",
    icon: "select",
  },
  {
    step: "03",
    title: "Collaborate",
    body: "Share your campaign brief, set deliverables and align on timelines —all in one place.",
    tone: "lilac",
    tape: "purple",
    tilt: "-2deg",
    icon: "handshake",
  },
  {
    step: "04",
    title: "Receive Content",
    body: "Get high-quality, on-brand UGC content ready to use across your marketing channels.",
    tone: "lime",
    tape: "green",
    tilt: "3deg",
    icon: "play",
  },
] as const

export const creatorSteps = [
  {
    step: "04",
    title: "Earn Money",
    body: "Create and deliver high-quality UGC, get approved, and receive secure payments.",
    tone: "blue",
    tape: "blue",
    tilt: "-2deg",
    icon: "coins",
  },
  {
    step: "03",
    title: "Find Projects",
    body: "Discover brand campaigns that match your interests, apply or get invited directly.",
    tone: "peach",
    tape: "orange",
    tilt: "2deg",
    icon: "megaphone",
  },
  {
    step: "02",
    title: "Build Profile",
    body: "Showcase your content style, niches, metrics and rates to attract the right brands.",
    tone: "lime",
    tape: "green",
    tilt: "-2deg",
    icon: "chart",
  },
  {
    step: "01",
    title: "Join",
    body: "Sign up on CreaHive and become a verified UGC creator in minutes.",
    tone: "lilac",
    tape: "purple",
    tilt: "3deg",
    icon: "join",
  },
] as const

export const landingNav = [
  { label: "For Brands", href: "/#for-brands", showPlus: true },
  { label: "For Creators", href: "/#for-creators", showPlus: true },
  { label: "How It Works", href: "/#how-it-works", showPlus: false },
] as const
