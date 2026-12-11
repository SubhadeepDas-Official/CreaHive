import { ProblemCard } from "@/features/landing-page/components/problem/problem-card"
import { problemCards } from "@/features/landing-page/constants"

/** Second homepage section. Hovering a card tilts it toward the cursor. */

export function ProblemSection() {
  return (
    <section
      id="problem"
      className="bg-[radial-gradient(ellipse_at_88%_78%,rgba(198,241,53,0.28),transparent_46%),linear-gradient(180deg,#f3effb_0%,#f7f5fb_100%)] px-6 py-14 sm:px-10 sm:py-16 lg:px-14"
    >
      <ul className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {problemCards.map((card) => (
          <li key={card.id}>
            <ProblemCard card={card} />
          </li>
        ))}
      </ul>
    </section>
  )
}
