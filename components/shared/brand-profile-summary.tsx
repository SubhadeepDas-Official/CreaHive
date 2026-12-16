/** Shared public brand summary used by brand owners and creator discovery. */
import { glassPanel } from "@/components/shared/glass"

export function BrandProfileSummary({ initials, stage, description, shipping }: { initials: string; stage: string; description: string; shipping: string }) {
  return <section className={`grid gap-3 p-5 ${glassPanel}`}>
    <span className="grid size-14 place-items-center rounded-3xl bg-hive-lime text-lg font-semibold text-zinc-950">{initials}</span>
    <p className="text-sm text-hive-lime">{stage}</p><p className="text-sm leading-6">{description}</p><p className="text-sm text-white/70">{shipping}</p>
  </section>
}
