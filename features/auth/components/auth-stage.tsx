/** The left side of the auth page: the large wordmark. */

export function AuthStage() {
  return (
    <div className="hidden min-h-[520px] flex-1 self-stretch lg:flex lg:items-center lg:justify-start">
      <div className="text-left text-white">
        <p className="text-xl font-semibold tracking-[0.42em]">THE</p>
        <p className="text-[clamp(4.5rem,8vw,7.5rem)] leading-none font-extrabold tracking-[-0.06em]">
          Crea<span className="text-hive-lime">Hive</span>
        </p>
        <p className="mt-4 text-xl font-semibold tracking-[0.42em]">PLATFORM</p>
      </div>
    </div>
  )
}
