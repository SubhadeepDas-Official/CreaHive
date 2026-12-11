import { galleryFilters } from "@/features/landing-page/components/gallery/gallery-content"
import { GalleryCarousel } from "@/features/landing-page/components/gallery/gallery-carousel"
import { LimeScribble } from "@/features/landing-page/components/hero/hero-marks"

/** Seventh homepage section: the UGC content gallery from the design. */

const ink = "#1c1733"
const muted = "#3d3560"

export function GallerySection() {
  return (
    <section id="gallery" className="overflow-hidden bg-white py-14 sm:py-16">
      <header className="mx-auto max-w-3xl px-6 text-center">
        <p className="text-[12px] font-semibold tracking-[0.28em]" style={{ color: muted }}>
          SHOWCASE
        </p>
        <h2
          className="mt-3 text-[clamp(2rem,4vw,3.15rem)] leading-none font-extrabold tracking-[-0.03em]"
          style={{ color: ink }}
        >
          UGC{" "}
          <span className="relative inline-block text-[1.35em] text-[#bbfa05]">
            Content
            <LimeScribble className="absolute -right-2 -bottom-7 h-9 w-[15.75rem] max-w-none" />
          </span>{" "}
          Gallery
        </h2>
        <p className="mx-auto mt-10 max-w-[22rem] text-[15px] leading-snug" style={{ color: muted }}>
          Explore real UGC from creators across industries, formats and styles.
        </p>
      </header>

      <div className="mx-auto mt-8 flex max-w-5xl flex-wrap items-center justify-center gap-2 px-4">
        {galleryFilters.map((label) => (
          <span
            key={label}
            className="rounded-full px-4 py-2 text-[13px] font-medium"
            style={
              label === "All"
                ? { background: "#12083f", color: "#ffffff" }
                : { background: "#ffffff", color: ink, border: "1px solid #2a2448" }
            }
          >
            {label}
          </span>
        ))}
        <span
          className="ml-1 inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium"
          style={{ color: ink, border: "1px solid #2a2448" }}
        >
          View More
          <Arrow />
        </span>
      </div>

      <GalleryCarousel />
    </section>
  )
}

function Arrow() {
  return (
    <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
      <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  )
}
