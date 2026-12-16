/** Immediate, non-interactive placeholder while session-based pages resolve. */
import { glassPanel } from "@/components/shared/glass"

export function AuthPageSkeleton({ form = false }: { form?: boolean }) {
  return (
    <main
      className="grid min-h-dvh place-items-center bg-cover bg-center p-6 text-white"
      style={{ backgroundImage: "url(/marketing/auth-bg.jpg)" }}
      role="status"
      aria-label="Loading page"
    >
      <span className="sr-only">Loading page</span>
      <div aria-hidden="true" className={`grid w-full max-w-md gap-4 p-6 ${glassPanel}`}>
        <div className="h-8 w-3/5 rounded-lg bg-white/20 motion-safe:animate-pulse" />
        <div className="h-5 w-4/5 rounded-lg bg-white/20 motion-safe:animate-pulse" />
        {form && Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="h-11 rounded-full bg-white/20 motion-safe:animate-pulse" />
        ))}
        <div className="mt-2 h-11 rounded-full bg-white/20 motion-safe:animate-pulse" />
      </div>
    </main>
  )
}
