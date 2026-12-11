/** Copy for the Explore Creator Opportunities bento, in the same order as the design. */

export const opportunityDays = [
  { day: "8", label: "Mon", active: false },
  { day: "9", label: "Tue", active: false },
  { day: "10", label: "Wed", active: false },
  { day: "11", label: "Thu", active: true },
  { day: "12", label: "Fri", active: false },
  { day: "13", label: "Sat", active: false },
] as const

export const activeCampaigns = [
  {
    name: "GlowMart",
    detail: "Product Reel · UGC",
    price: "₹75,000",
    image: "/marketing/opportunities/bottles.png",
    highlighted: false,
  },
  {
    name: "BrewLab",
    detail: "Short Video · 2 Posts",
    price: "₹40,000",
    image: "/marketing/opportunities/tumbler.png",
    highlighted: true,
  },
  {
    name: "StrideX",
    detail: "Reel · UGC · Story",
    price: "₹60,000",
    image: "/marketing/opportunities/shoes.png",
    highlighted: false,
  },
] as const
