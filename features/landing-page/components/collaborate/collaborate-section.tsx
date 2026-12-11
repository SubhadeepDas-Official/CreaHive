import { LimeScribble } from "@/features/landing-page/components/hero/hero-marks"
import { StepNote } from "@/features/landing-page/components/collaborate/step-note"
import {
  brandSteps,
  collaborateCopy,
  creatorSteps,
} from "@/features/landing-page/constants"

/** Third homepage section: how brands and creators work together. */

export function CollaborateSection() {
  return (
    <section id="how-it-works" className="bg-[#f8f2fc] px-6 py-16 sm:px-10 lg:px-14">
      <div>
        <header className="mx-auto max-w-[40rem] text-center">
          <h2 className="text-[clamp(2.1rem,4.2vw,3.35rem)] leading-none font-extrabold tracking-[-0.045em] text-neutral-950">
            {collaborateCopy.titleLead}{" "}
            <span className="relative inline-block text-[#bbfa05]">
              {collaborateCopy.titleMark}
              <LimeScribble className="absolute -right-2 -bottom-5 h-6 w-42" />
            </span>
          </h2>
          <p className="mt-5 text-[15px] leading-relaxed text-neutral-500">
            {collaborateCopy.subtitle}
          </p>
        </header>

        <div
          id="for-brands"
          className="mt-10 rounded-[32px] border border-white/80 bg-white/25 px-5 py-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_10px_30px_rgba(80,70,120,0.06)] backdrop-blur-[1.08px] sm:px-6 lg:px-8"
        >
          <div className="grid items-center gap-6 lg:grid-cols-5 lg:gap-8">
            <BrandIntro />
            <StepRow steps={brandSteps} />
          </div>
        </div>

        <div
          id="for-creators"
          className="mt-6 rounded-[32px] border border-white/80 bg-white/25 px-5 py-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_10px_30px_rgba(80,70,120,0.06)] backdrop-blur-[1.08px] sm:px-6 lg:px-8"
        >
          <div className="grid items-center gap-6 lg:grid-cols-5 lg:gap-8">
            <StepRow steps={creatorSteps} />
            <CreatorIntro />
          </div>
        </div>
      </div>
    </section>
  )
}

function StepRow({
  steps,
}: {
  steps: typeof brandSteps | typeof creatorSteps
}) {
  return (
    <div className="relative lg:col-span-4">
      <div
        className="pointer-events-none absolute top-1/2 right-2 left-2 hidden border-t-2 border-dashed border-[#d4cedc] lg:block"
        aria-hidden
      />
      <ul className="relative grid grid-cols-2 gap-6 lg:grid-cols-4 lg:gap-8">
        {steps.map((step) => (
          <li key={step.step + step.title}>
            <StepNote step={step} />
          </li>
        ))}
      </ul>
    </div>
  )
}

function BrandIntro() {
  const { eyebrow, title, body } = collaborateCopy.brands

  return (
    <div>
      <p className="inline-flex items-center gap-1.5 rounded-full bg-[#ffdba1] px-3 py-1.5 text-[13px] font-semibold text-neutral-950">
        <BagIcon />
        {eyebrow}
      </p>
      <h3 className="relative mt-4 max-w-[16rem] text-[2rem] leading-[0.95] font-extrabold tracking-[-0.04em] text-neutral-950">
        {title[0]}
        <br />
        {title[1]}
        <br />
        <span className="relative inline-block">
          {title[2]}
          <LimeScribble className="absolute -bottom-2 left-0 h-3.5 w-28" />
        </span>
      </h3>
      <p className="mt-5 max-w-[16rem] text-[14px] leading-snug text-neutral-600">{body}</p>
    </div>
  )
}

function CreatorIntro() {
  const { eyebrow, title, body } = collaborateCopy.creators

  return (
    <div className="lg:text-left">
      <p className="inline-flex items-center gap-1.5 rounded-full bg-[#e4c5fe] px-3 py-1.5 text-[13px] font-semibold text-neutral-950">
        <PeopleIcon />
        {eyebrow}
      </p>
      <h3 className="relative mt-4 max-w-[16rem] text-[2rem] leading-[0.95] font-extrabold tracking-[-0.04em] text-neutral-950">
        {title[0]}
        <br />
        {title[1]}
        <br />
        <span className="relative inline-block">
          {title[2]}
          <LimeScribble className="absolute -bottom-2 left-0 h-3.5 w-32" />
        </span>
      </h3>
      <p className="mt-5 max-w-[16rem] text-[14px] leading-snug text-neutral-600">{body}</p>
    </div>
  )
}

function BagIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
      <path
        d="M3.2 6.2h9.6l-.7 7.2H3.9L3.2 6.2z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path
        d="M5.5 6.2V4.6a2.5 2.5 0 0 1 5 0v1.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
      />
    </svg>
  )
}

function PeopleIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
      <circle cx="6" cy="5" r="1.7" fill="currentColor" />
      <circle cx="10.5" cy="5.4" r="1.4" fill="currentColor" />
      <path fill="currentColor" d="M2.6 12.2c.5-2 2-2.9 3.6-2.9s3 .9 3.4 2.9H2.6z" />
      <path fill="currentColor" d="M8.8 12.2c.3-1.4 1.3-2.1 2.4-2.1 1.1 0 1.9.6 2.2 2.1H8.8z" />
    </svg>
  )
}
