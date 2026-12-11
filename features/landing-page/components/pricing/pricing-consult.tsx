import Image from "next/image"
import Link from "next/link"

import { routes } from "@/config/routes"

/** Pastel banner under the two packages, copied from the design. */

const banner = [
  "radial-gradient(ellipse at 10% 28%, #fff4a4 0%, transparent 34%)",
  "radial-gradient(ellipse at 22% 78%, #ffd4ea 0%, transparent 42%)",
  "radial-gradient(ellipse at 52% 62%, #f4c4ff 0%, transparent 40%)",
  "radial-gradient(ellipse at 86% 42%, #c5e4ff 0%, transparent 46%)",
  "linear-gradient(100deg, #fff6c8 0%, #ffe4f4 48%, #d7e9ff 100%)",
].join(",")

export function PricingConsult() {
  return (
    <div className="mt-4 rounded-[1.6rem] px-6 py-8 text-center" style={{ background: banner }}>
      <div className="flex items-center justify-center">
        <Image
          src="/marketing/pricing/advisor.png"
          alt=""
          width={44}
          height={44}
          className="size-11 rounded-full object-cover"
        />
        <span className="-ml-1 grid size-7 place-items-center rounded-full bg-white shadow-sm">
          <Phone />
        </span>
      </div>
      <h3 className="mt-3 text-xl font-bold tracking-tight text-[#161616]">Need a custom plan?</h3>
      <p className="mt-1 text-[13px] text-[#6d6d6d]">
        Talk to our team and get a package tailored to your goals.
      </p>
      <Link
        href={routes.getStarted}
        className="mx-auto mt-4 inline-flex h-10 items-center gap-3 rounded-full bg-[#111111] pr-1.5 pl-4 text-[13px] font-medium text-white"
      >
        Book a Free Consultation
        <span className="grid size-7 place-items-center rounded-full bg-white text-[#111111]">
          <Arrow />
        </span>
      </Link>
    </div>
  )
}

function Phone() {
  return (
    <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
      <path
        d="M4.2 2.4h2l.8 2-1.2.8a8 8 0 0 0 3.9 3.9l.8-1.2 2 .8v2c0 .6-.5 1.2-1.2 1.1A11 11 0 0 1 3.1 3.6c-.1-.7.5-1.2 1.1-1.2Z"
        fill="none"
        stroke="#1c1c1c"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Arrow() {
  return (
    <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
      <path
        d="M3 8h10M9 4l4 4-4 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
