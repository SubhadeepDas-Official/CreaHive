import { ArrowUpRight } from "lucide-react"
import { Navbar } from "@/features/landing-page/components/navbar"
import { PillLink } from "@/components/shared/pill-link"
import { routes } from "@/config/routes"
import { landingCopy, landingNav } from "@/features/landing-page/constants"
import {
  BrandCampaignCard,
  BrandHandlePill,
  CreatorHandlePill,
  CreatorProfileCard,
  NewCampaignCard,
} from "@/features/landing-page/components/hero/hero-cards"
import { HeroGridPluses, InkSplat, LimeScribble, LimeSpark, PurpleCursor } from "@/features/landing-page/components/hero/hero-marks"

/** Public homepage hero. Layout follows the approved hero design, with no extra sections. */

const headlineClass =
  "font-extrabold tracking-[-0.045em] text-neutral-950 text-[clamp(2.7rem,5.6vw,6.15rem)] leading-[0.92]"

const mutedHeadlineClass =
  "font-extrabold tracking-[-0.045em] text-[#9a9a9a] text-[clamp(2.25rem,4.7vw,5.15rem)] leading-none"

export function HeroSection() {
  return (
    <section className="hero-stage relative flex h-svh flex-col overflow-hidden">
      <div className="hero-backdrop pointer-events-none absolute inset-0" />
      <HeroGridPluses />
      <Navbar
        brand={landingCopy.brand}
        items={landingNav}
        startHref={routes.getStarted}
        startLabel={landingCopy.getStarted}
      />
      <div className="relative flex min-h-0 w-full flex-1 flex-col px-4 pb-[3vh] sm:px-8">
        <div className="relative flex min-h-0 flex-1 flex-col">
          <HeroCopy />
          <DesktopFloaters />
        </div>
        <MobileFloaters />
      </div>
    </section>
  )
}

function HeroCopy() {
  return (
    <div className="relative z-10 mx-auto flex w-full max-w-[1100px] flex-col items-center text-center lg:h-full">
      <LimeSpark className="mt-[1vh] h-[4.5vh] min-h-8 w-[7vh] min-w-12 translate-x-[22%]" />
      <h1 className={headlineClass}>{landingCopy.heroTitle}</h1>
      <p className={`mt-[3.2vh] ${headlineClass}`}>{landingCopy.heroLine}</p>
      <div className="relative mt-[2.4vh] flex flex-col items-center gap-3 sm:flex-row sm:gap-[1.4vw]">
        <span className="relative font-extrabold tracking-[-0.045em] text-[#bbfa05] text-[clamp(2.25rem,4.7vw,5.15rem)] leading-none">
          {landingCopy.heroCreate}
          <LimeScribble className="absolute -bottom-[calc(0.75rem+2vh)] left-0 hidden h-[6vh] min-h-[42px] w-[13.5rem] max-w-none sm:block" />
        </span>
        <NewCampaignCard className="w-[clamp(11rem,13vw,14.5rem)] rotate-[8deg]" />
        <span className={mutedHeadlineClass}>{landingCopy.heroTogether}</span>
      </div>
      <div className="mt-auto flex flex-col items-center pb-[1vh] pt-[3vh]">
        <p className="max-w-[38rem] text-[clamp(0.95rem,1.35vw,1.2rem)] leading-7 text-[#8d8a86]">
          {landingCopy.heroBody}
        </p>
        <div className="mt-[2.4vh] flex flex-col items-center gap-3 sm:flex-row">
          <PillLink href={routes.findCreators} tone="paper" className="h-12 min-w-[11rem] px-7 text-base">
            {landingCopy.findCreators}
          </PillLink>
          <PillLink href={routes.joinCreator} tone="ink" className="h-12 min-w-[12.5rem] px-7 text-base">
            {landingCopy.joinAsCreator}
            <ArrowUpRight className="size-4" aria-hidden />
          </PillLink>
        </div>
      </div>
    </div>
  )
}

function DesktopFloaters() {
  return (
    <div className="pointer-events-none absolute inset-0 z-20 hidden lg:block">
      <CreatorProfileCard className="absolute left-0 top-[2vh] w-[clamp(16rem,20vw,22rem)] -rotate-6" />
      <BrandCampaignCard className="absolute right-0 top-[3vh] w-[clamp(16rem,20vw,22rem)] rotate-6" />
      <div className="absolute bottom-[20%] left-[1%]">
        <CreatorHandlePill />
        <InkSplat className="absolute -right-7 -top-4 h-6 w-8" />
      </div>
      <div className="absolute right-[2%] bottom-[24%]">
        <PurpleCursor className="absolute -left-8 -top-8 size-14 -rotate-12" />
        <BrandHandlePill />
      </div>
    </div>
  )
}

function MobileFloaters() {
  return (
    <div className="mt-10 flex flex-col items-center gap-4 lg:hidden">
      <CreatorProfileCard className="-rotate-3" />
      <BrandCampaignCard className="rotate-3" />
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <CreatorHandlePill />
        <BrandHandlePill />
      </div>
    </div>
  )
}
