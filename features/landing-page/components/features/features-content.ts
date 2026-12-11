/** Copy and placement for the Platform Features bubbles, measured against the design. */

export const featureTones = {
  pale: "radial-gradient(circle at 32% 28%, #ffffff 0%, #f4f3ff 46%, #e4e2fb 100%)",
  blue: "radial-gradient(circle at 32% 26%, #e7f6ff 0%, #8eb6ff 34%, #7aa4fc 62%, #8d9dff 100%)",
  violet: "radial-gradient(circle at 32% 26%, #f6ecff 0%, #c9a6ff 36%, #a888fd 68%, #b48bff 100%)",
} as const

export type FeatureTone = keyof typeof featureTones

export const featureBubbles = [
  { number: "01", tone: "pale", x: 150, y: 268, size: 112, z: 4 },
  { number: "02", tone: "blue", x: 268, y: 328, size: 168, z: 5 },
  { number: "03", tone: "pale", x: 458, y: 228, size: 246, z: 2 },
  { number: "04", tone: "violet", x: 598, y: 372, size: 208, z: 6 },
  { number: "05", tone: "blue", x: 778, y: 278, size: 164, z: 5 },
  { number: "06", tone: "pale", x: 900, y: 378, size: 122, z: 4 },
] as const

export const featureNotes = [
  {
    title: "Creator Verification",
    body: "Work with trusted, verified creators.",
    icon: "shield",
    iconX: 24,
    iconY: 48,
    textX: 24,
    textY: 102,
    textW: 140,
  },
  {
    title: "Advanced Filters",
    body: "Find the right creators by niche, audience, location, price and more.",
    icon: "sliders",
    iconX: 600,
    iconY: 12,
    textX: 656,
    textY: 16,
    textW: 210,
  },
  {
    title: "Campaign Management",
    body: "Create, launch and manage campaigns end-to-end.",
    icon: "layers",
    iconX: 980,
    iconY: 64,
    textX: 980,
    textY: 118,
    textW: 132,
  },
  {
    title: "Performance Analytics",
    body: "Track reach, engagement and ROI with real-time insights.",
    icon: "chart",
    iconX: 8,
    iconY: 456,
    textX: 8,
    textY: 510,
    textW: 200,
  },
  {
    title: "Secure Payments",
    body: "Make and receive payments safely with platform protection.",
    icon: "card",
    iconX: 372,
    iconY: 500,
    textX: 372,
    textY: 554,
    textW: 230,
  },
  {
    title: "Content Submissions",
    body: "Review, approve and manage content deliverables in one place.",
    icon: "play",
    iconX: 748,
    iconY: 496,
    textX: 748,
    textY: 550,
    textW: 250,
  },
] as const

/** Each line starts at an icon edge and ends on a bubble rim, outside the words. */
export const featureLinks = [
  [
    [68, 70],
    [188, 70],
    [176, 214],
  ],
  [
    [600, 34],
    [536, 112],
  ],
  [
    [980, 86],
    [837, 221],
  ],
  [
    [30, 456],
    [194, 368],
  ],
  [
    [394, 500],
    [508, 425],
  ],
  [
    [770, 496],
    [854, 418],
  ],
] as const

export const FEATURE_CANVAS = { width: 1120, height: 680 } as const
