import Image from "next/image"
import { activeCampaigns, opportunityDays } from "@/features/landing-page/components/opportunities/opportunities-content"
import {
  BellIcon,
  CalendarIcon,
  ChevronIcon,
  CircleButton,
  DocIcon,
  InfoIcon,
  PlaneIcon,
  PlusIcon,
} from "@/features/landing-page/components/opportunities/opportunities-icons"
import { SideStack } from "@/features/landing-page/components/opportunities/opportunities-side"

/** Sixth homepage section: the creator opportunities bento from the design. */

const lime = "#e3fb67"

export function OpportunitiesSection() {
  return (
    <section id="opportunities" className="relative overflow-hidden bg-white px-6 py-14 sm:px-10">
      <NeonPatches />
      <div className="relative mx-auto w-[80vw]">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-[clamp(1.7rem,2.6vw,2.35rem)] leading-none tracking-[-0.03em] text-neutral-950">
            <span className="font-medium">Explore </span>
            <span className="font-extrabold">Creator Opportunities</span>
          </h2>
          <span aria-hidden className="hidden h-10 w-px bg-neutral-900 sm:block" />
          <p className="max-w-[16rem] text-[13px] leading-snug text-neutral-800 sm:text-right">
            Discover brand campaigns, check requirements, and apply to projects that match your style.
          </p>
        </header>

        <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-[1.15fr_0.95fr]">
          <GlowCampaign />
          <DeadlinesCard />
          <ActiveCampaigns />
          <SideStack />
        </div>
      </div>
    </section>
  )
}

function GlowCampaign() {
  return (
    <article
      className="relative overflow-hidden rounded-[28px] p-5 shadow-[0_16px_40px_rgba(20,30,10,0.06)] sm:p-6"
      style={{ background: lime }}
    >
      <div
        aria-hidden
        className="absolute top-0 right-0 h-[4.5rem] w-[7.5rem] rounded-bl-[2.4rem] bg-white"
      />
      <div className="absolute top-3 right-3 z-10 flex gap-2">
        <CircleButton label="Notifications">
          <BellIcon />
        </CircleButton>
        <CircleButton label="Details">
          <InfoIcon />
        </CircleButton>
      </div>

      <div className="flex items-center gap-3">
        <Image
          src="/marketing/opportunities/alesha.png"
          alt="Alesha Hyocinth"
          width={48}
          height={48}
          className="size-12 rounded-full object-cover"
        />
        <div>
          <p className="text-[15px] font-bold text-neutral-950">Alesha Hyocinth</p>
          <p className="text-[12px] text-neutral-700">Content Creator</p>
        </div>
      </div>

      <h3 className="mt-8 text-[clamp(1.6rem,2.2vw,2rem)] leading-tight font-extrabold tracking-[-0.03em] text-neutral-950">
        GlowMart Campaign
      </h3>
      <p className="mt-2 text-[13px] font-semibold text-neutral-900">Brand: GlowMart (Beauty)</p>

      <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/80">
        <div className="h-full w-[34%] rounded-full bg-neutral-950" />
      </div>
      <div className="mt-2 flex items-center justify-between text-[12px] text-neutral-800">
        <span>Application progress</span>
        <span className="font-semibold text-neutral-950">34%</span>
      </div>

      <div className="mt-5 flex items-center justify-between">
        <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-2 text-[13px] font-semibold text-neutral-950">
          <DocIcon />
          View requirements
          <ChevronIcon />
        </span>
        <span className="grid size-11 place-items-center rounded-full bg-neutral-950 text-white">
          <PlaneIcon />
        </span>
      </div>
    </article>
  )
}

function DeadlinesCard() {
  return (
    <article className="rounded-[28px] bg-[#f7f8f4] p-5 shadow-[0_16px_40px_rgba(20,30,10,0.06)] sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-[clamp(1.45rem,2vw,1.85rem)] leading-none font-extrabold tracking-[-0.03em]">
          Application
          <br />
          Deadlines
        </h3>
        <span className="inline-flex items-center gap-1 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-[12px] font-medium">
          September
          <ChevronIcon />
        </span>
      </div>
      <p className="mt-4 flex items-center gap-2 text-[13px] text-neutral-700">
        <CalendarIcon />
        3 campaigns · Thu, 11
      </p>
      <ul className="mt-5 grid grid-cols-6 gap-2">
        {opportunityDays.map((item) => (
          <li key={item.day} className="text-center">
            <span
              className="mx-auto grid size-11 place-items-center rounded-full text-[14px] font-semibold sm:size-12"
              style={{ background: item.active ? lime : "#ffffff" }}
            >
              {item.day}
            </span>
            <span className="mt-1 block text-[11px] text-neutral-600">{item.label}</span>
          </li>
        ))}
      </ul>
      <div className="relative mt-5 h-4">
        <div className="absolute top-1/2 right-2 left-2 h-px -translate-y-1/2 bg-neutral-300" />
        <span className="absolute top-1/2 left-[16%] size-1.5 -translate-y-1/2 rounded-full bg-neutral-400" />
        <span className="absolute top-1/2 left-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-neutral-950" />
        <span className="absolute top-1/2 left-[84%] size-1.5 -translate-y-1/2 rounded-full bg-neutral-400" />
      </div>
    </article>
  )
}

function ActiveCampaigns() {
  return (
    <article className="rounded-[28px] bg-white p-5 shadow-[0_16px_40px_rgba(20,30,10,0.06)] sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-[clamp(1.45rem,2vw,1.85rem)] leading-none font-extrabold tracking-[-0.03em]">
          Active
          <br />
          Campaigns
        </h3>
        <span className="inline-flex items-center gap-1 rounded-full bg-neutral-950 px-3 py-2 text-[12px] font-semibold text-white">
          <PlusIcon />
          Explore More
        </span>
      </div>
      <ul className="mt-5 space-y-3">
        {activeCampaigns.map((item) => (
          <li
            key={item.name}
            className="flex items-center gap-3 rounded-2xl px-2 py-2"
            style={{ background: item.highlighted ? lime : "transparent" }}
          >
            <Image
              src={item.image}
              alt=""
              width={56}
              height={56}
              className="size-12 rounded-xl object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-bold text-neutral-950">{item.name}</p>
              <p className="text-[12px] text-neutral-600">{item.detail}</p>
            </div>
            <span
              className="rounded-full px-3 py-1.5 text-[13px] font-semibold text-neutral-950"
              style={{ background: item.highlighted ? "#ffffff" : "#f3f4f1" }}
            >
              {item.price}
            </span>
          </li>
        ))}
      </ul>
    </article>
  )
}

function NeonPatches() {
  const patches = [
    "top-[4%] left-[6%] h-40 w-56",
    "top-[46%] right-[3%] h-32 w-44",
    "bottom-[6%] left-[34%] h-36 w-52",
  ]

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {patches.map((place) => (
        <span
          key={place}
          className={`absolute ${place}`}
          style={{
            background:
              "radial-gradient(ellipse at center, #e3fb67 0%, rgba(227,251,103,0.45) 38%, rgba(227,251,103,0) 72%)",
          }}
        />
      ))}
    </div>
  )
}
