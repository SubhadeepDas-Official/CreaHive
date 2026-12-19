/** The left side of the auth page: the large wordmark. */

import Image from "next/image"

export function AuthStage() {
  return (
    <div className="hidden min-h-[520px] flex-1 self-stretch lg:flex lg:items-center lg:justify-start">
      <div className="text-left text-zinc-950">
        <p className="text-xl font-semibold tracking-[0.42em]">THE</p>
        <p className="text-[clamp(4.5rem,8vw,7.5rem)] leading-none font-extrabold tracking-[-0.06em]">
          Crea
          <span className="relative inline-block text-[#c6f135]">
            HIVE
            <Image
              src="/marketing/neon-line.png"
              alt=""
              width={1024}
              height={341}
              className="pointer-events-none absolute top-full left-[-6%] h-20 w-[118%] max-w-none object-contain"
            />
          </span>
        </p>
        <p className="mt-8 text-xl font-bold tracking-[0.42em] text-[#4c1d95]">PLATFORM</p>
      </div>
    </div>
  )
}
