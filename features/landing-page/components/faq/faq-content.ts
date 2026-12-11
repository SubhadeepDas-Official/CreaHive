/**
 * Two FAQ lists. Brands keeps the questions from the design.
 * Creators is a separate list about joining, work, and payouts.
 */

const brandFaqs = [
  {
    id: "payments",
    number: "01",
    question: "How do payments work on CreaHive?",
    answer:
      "Payments stay on CreaHive. Brands pay through the platform, and creators are paid after the content is approved.",
  },
  {
    id: "packages",
    number: "02",
    question: "What creator collaboration packages are available?",
    answer:
      "We offer flexible bundles (Starter, Growth and Premium) with different creator counts, content deliverables and campaign goals.",
  },
  {
    id: "fees",
    number: "03",
    question: "Are there any platform fees?",
    answer: "The price shown for a package already includes the platform fee.",
  },
  {
    id: "verification",
    number: "04",
    question: "How does creator verification work?",
    answer: "Creators are reviewed before they appear to brands, so you work with vetted profiles.",
  },
  {
    id: "campaigns",
    number: "05",
    question: "Can I run multiple campaigns at the same time?",
    answer: "Yes. You can run more than one campaign at the same time and manage each one on its own.",
  },
] as const

const creatorFaqs = [
  {
    id: "join",
    number: "01",
    question: "How do I join as a creator?",
    answer:
      "Sign up, add your profile, and upload a few sample videos. CreaHive reviews them before brands can see you.",
  },
  {
    id: "work",
    number: "02",
    question: "How do I find paid work?",
    answer:
      "After approval you can apply to brand briefs, accept a direct invite, or be assigned to a package.",
  },
  {
    id: "payout",
    number: "03",
    question: "When do I get paid?",
    answer:
      "Once the brand approves your delivery, the payout is queued and paid to you through CreaHive.",
  },
  {
    id: "kyc",
    number: "04",
    question: "What do I need before my first payout?",
    answer: "Add your payout details and PAN once. They are used only to pay you.",
  },
  {
    id: "contact",
    number: "05",
    question: "Can a brand contact me outside CreaHive?",
    answer:
      "No. Chat and payment stay on CreaHive. Brands see your public profile, not your phone or social handles.",
  },
] as const

export const faqSets = {
  brands: brandFaqs,
  creators: creatorFaqs,
} as const

export type FaqAudience = keyof typeof faqSets

/** The row that starts open for each pill. Brands matches the design. */
export function defaultFaqId(audience: FaqAudience) {
  return audience === "brands" ? "packages" : "work"
}
