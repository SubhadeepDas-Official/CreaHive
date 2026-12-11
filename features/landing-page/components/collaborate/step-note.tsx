import { cn } from "cn"
import { brandSteps, creatorSteps } from "@/features/landing-page/constants"
import { StepIcon, type StepIconName } from "@/features/landing-page/components/collaborate/step-icons"

/** One tilted note in the collaborate flow. Tape and wash colors come from the design. */

type Step = (typeof brandSteps)[number] | (typeof creatorSteps)[number]

const toneClass = {
  peach: "bg-[#feece0]",
  blue: "bg-[#e6edfd]",
  lilac: "bg-[#f4e6fd]",
  lime: "bg-[#f2fcda]",
} as const

const tapeClass = {
  orange: "bg-[#ff9c48]",
  blue: "bg-[#64b6ff]",
  purple: "bg-[#c38bff]",
  green: "bg-[#c8f41b]",
} as const

export function StepNote({ step }: { step: Step }) {
  return (
    <article
      className={cn(
        "relative z-10 h-full min-h-[190px] rounded-[22px] border border-white px-4 pt-4 pb-4 shadow-[0_12px_28px_rgba(80,60,120,0.08)]",
        toneClass[step.tone],
      )}
      style={{ rotate: step.tilt }}
    >
      <span
        className={cn(
          "absolute -top-2.5 left-1/2 h-4 w-7 -translate-x-1/2 rounded-[3px]",
          tapeClass[step.tape],
        )}
        aria-hidden
      />
      <div className="flex items-start justify-between gap-2">
        <p className="text-[11px] font-semibold tracking-wide text-neutral-500">{step.step}</p>
        <StepIcon name={step.icon as StepIconName} />
      </div>
      <h3 className="mt-2 text-[15px] leading-tight font-bold tracking-[-0.02em] text-neutral-950">
        {step.title}
      </h3>
      <p className="mt-1.5 text-[12px] leading-snug text-neutral-600">{step.body}</p>
    </article>
  )
}
