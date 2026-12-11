/** Copy and colors for the creator bundles section, in the same order as the design. */

export const bundles = [
  {
    id: "starter",
    title: ["starter", "bundle"],
    body: ["kickstart your campaign", "with the right creators"],
    background: "linear-gradient(200deg, #c9c6f8 0%, #8eacf8 38%, #4d6cf0 72%, #3647ec 100%)",
    shadow: "0 28px 54px rgba(72, 82, 220, 0.28)",
  },
  {
    id: "growth",
    title: ["growth", "bundle"],
    body: ["scale your reach with", "a wider creator network"],
    background: "linear-gradient(168deg, #2f78fb 0%, #7aabfb 42%, #b7c0fb 74%, #c9b8fc 100%)",
    shadow: "0 28px 54px rgba(150, 160, 245, 0.4)",
  },
  {
    id: "premium",
    title: ["premium", "bundle"],
    body: ["run high-impact campaigns", "with top-tier creators"],
    background: "linear-gradient(180deg, #b7e4ff 0%, #6eb4f4 40%, #2a6fe0 72%, #0c22b8 100%)",
    shadow: "0 28px 58px rgba(20, 70, 210, 0.32)",
  },
] as const
